import "server-only";
import { sql } from "./db";
import { wajibMasuk } from "./sesi";
import { geserBulan, hariIni, tambahHari, type Kas, type Sewa } from "./umum";

// Denda tidak mengurangi tagihan sewa, jadi hanya kategori "Sewa" yang dihitung sebagai pembayaran.
const PILIH_SEWA = `
  SELECT s.*, COALESCE((SELECT sum(k.nominal) FROM kas k
    WHERE k.sewa_id = s.id AND k.jenis = 'masuk' AND k.kategori = 'Sewa'), 0) AS dibayar
  FROM sewa s`;
const PILIH_KAS = `SELECT k.id, k.tanggal, k.jenis, k.kategori, k.nominal, k.metode, k.catatan, k.sewa_id, s.nama
  FROM kas k LEFT JOIN sewa s ON s.id = k.sewa_id`;

const rentang = (bulan: string) => [`${bulan}-01`, `${geserBulan(bulan, 1)}-01`];

export async function ambilRingkasan(bulan: string) {
  await wajibMasuk();
  const [dari, sampai] = rentang(bulan);
  const awalGrafik = geserBulan(bulan, -5);
  const [perBulan, [sewaBulan], [sekarang], urus, terakhir] = await Promise.all([
    sql<{ bulan: string; masuk: number; keluar: number }>(
      `SELECT to_char(tanggal, 'YYYY-MM') AS bulan,
         COALESCE(sum(nominal) FILTER (WHERE jenis = 'masuk'), 0) AS masuk,
         COALESCE(sum(nominal) FILTER (WHERE jenis = 'keluar'), 0) AS keluar
       FROM kas WHERE tanggal >= $1 AND tanggal < $2 GROUP BY 1`, [`${awalGrafik}-01`, sampai]),
    sql<{ penyewa: number; unit: number }>(
      `SELECT count(*) AS penyewa, COALESCE(sum(jumlah), 0) AS unit FROM sewa
       WHERE tanggal_ambil >= $1 AND tanggal_ambil < $2 AND status IN ('dibooking', 'disewa', 'selesai')`, [dari, sampai]),
    sql<{ unit_keluar: number; piutang: number; jumlah_piutang: number }>(
      `SELECT COALESCE(sum(jumlah) FILTER (WHERE status = 'disewa'), 0) AS unit_keluar,
         COALESCE(sum(total - dibayar) FILTER (WHERE total > dibayar AND status IN ('dibooking', 'disewa', 'selesai')), 0) AS piutang,
         count(*) FILTER (WHERE total > dibayar AND status IN ('dibooking', 'disewa', 'selesai')) AS jumlah_piutang
       FROM (${PILIH_SEWA}) x`),
    sql<Sewa>(
      `SELECT * FROM (${PILIH_SEWA}) x
       WHERE status = 'baru'
          OR (status = 'dibooking' AND tanggal_ambil <= $1)
          OR (status = 'disewa' AND tanggal_kembali <= $1)
          OR (status = 'selesai' AND dibayar < total)
       ORDER BY CASE WHEN status = 'disewa' THEN 0 WHEN status = 'dibooking' THEN 1 WHEN status = 'baru' THEN 2 ELSE 3 END,
         tanggal_kembali LIMIT 50`, [tambahHari(hariIni(), 1)]),
    sql<Kas>(`${PILIH_KAS} ORDER BY k.tanggal DESC, k.dibuat DESC LIMIT 5`),
  ]);
  const grafik = Array.from({ length: 6 }, (_, i) => {
    const b = geserBulan(awalGrafik, i);
    return perBulan.find((p) => p.bulan === b) ?? { bulan: b, masuk: 0, keluar: 0 };
  });
  return { grafik, ...sewaBulan, ...sekarang, urus, terakhir };
}

export const SARING_SEWA = {
  semua: ["Semua", "true"],
  baru: ["Perlu dicek", "status = 'baru'"],
  dibooking: ["Dibooking", "status = 'dibooking'"],
  disewa: ["Sedang disewa", "status = 'disewa'"],
  belumlunas: ["Belum lunas", "total > dibayar AND status IN ('dibooking', 'disewa', 'selesai')"],
  selesai: ["Selesai", "status = 'selesai'"],
  batal: ["Batal", "status = 'batal'"],
} as const;
export type Saring = keyof typeof SARING_SEWA;

export const PER_HALAMAN = 30;

export async function ambilDaftarSewa(saring: Saring, cari: string, halaman: number) {
  await wajibMasuk();
  const pola = `%${cari.slice(0, 80).replace(/[\\%_]/g, "\\$&")}%`;
  const [daftar, [hitung]] = await Promise.all([
    sql<Sewa>(
      `SELECT * FROM (${PILIH_SEWA}) x
       WHERE (${SARING_SEWA[saring][1]}) AND (nama ILIKE $1 OR no_hp ILIKE $1 OR instansi ILIKE $1)
       ORDER BY tanggal_ambil DESC, dibuat DESC LIMIT ${PER_HALAMAN + 1} OFFSET $2`, [pola, (halaman - 1) * PER_HALAMAN]),
    sql<Record<Saring, number>>(
      `SELECT ${Object.entries(SARING_SEWA).map(([k, [, syarat]]) => `count(*) FILTER (WHERE ${syarat}) AS ${k}`).join(", ")}
       FROM (${PILIH_SEWA}) x`),
  ]);
  return { daftar: daftar.slice(0, PER_HALAMAN), adaLagi: daftar.length > PER_HALAMAN, hitung };
}

export async function ambilSewa(id: string) {
  await wajibMasuk();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [[sewa], kas] = await Promise.all([
    sql<Sewa>(`${PILIH_SEWA} WHERE s.id = $1`, [id]),
    sql<Kas>(`${PILIH_KAS} WHERE k.sewa_id = $1 ORDER BY k.tanggal, k.dibuat`, [id]),
  ]);
  return sewa ? { sewa, kas } : null;
}

export async function ambilKas(bulan: string) {
  await wajibMasuk();
  return sql<Kas>(`${PILIH_KAS} WHERE k.tanggal >= $1 AND k.tanggal < $2 ORDER BY k.tanggal DESC, k.dibuat DESC`, rentang(bulan));
}

export async function ambilSewaBulan(bulan: string) {
  await wajibMasuk();
  return sql<Sewa>(`${PILIH_SEWA} WHERE s.tanggal_ambil >= $1 AND s.tanggal_ambil < $2 ORDER BY s.tanggal_ambil, s.dibuat`, rentang(bulan));
}

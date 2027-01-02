import type { NextRequest } from "next/server";
import { ambilKas, ambilSewaBulan } from "@/lib/admin/data";
import { STATUS, hariIni, isBulan, namaBulan, sisaBayar } from "@/lib/admin/umum";
import { KATEGORI_INFO, type Kategori } from "@/lib/pricing";

// Nama dan alamat diisi orang luar. Tanda kutip di depan mencegah Excel menjalankannya sebagai rumus.
const sel = (v: string | number) => {
  if (typeof v === "number") return String(v);
  const aman = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${aman.replace(/"/g, '""')}"`;
};
// Nol di depan nomor HP dipertahankan.
const hp = (v: string) => (/^\d+$/.test(v) ? `="${v}"` : sel(v));

export async function GET(req: NextRequest) {
  const pilih = req.nextUrl.searchParams.get("bulan");
  const bulan = isBulan(pilih) ? pilih : hariIni().slice(0, 7);
  const [sewa, kas] = await Promise.all([ambilSewaBulan(bulan), ambilKas(bulan)]);
  const jumlah = (jenis: string) => kas.filter((k) => k.jenis === jenis).reduce((n, k) => n + k.nominal, 0);
  const baris = [
    [sel(`Rekap Teman Laptop ${namaBulan(bulan)}`)],
    [sel("Uang masuk"), sel(jumlah("masuk"))],
    [sel("Uang keluar"), sel(jumlah("keluar"))],
    [sel("Uang bersih"), sel(jumlah("masuk") - jumlah("keluar"))],
    [],
    [sel("DATA SEWA (berdasarkan tanggal ambil)")],
    ["Nama", "No HP", "Instansi", "Jenis laptop", "Jumlah", "Lama (hari)", "Tanggal ambil", "Tanggal kembali", "Total", "Dibayar", "Sisa", "Status", "Catatan"].map(sel),
    ...sewa.map((s) => [sel(s.nama), hp(s.no_hp), sel(s.instansi), sel(KATEGORI_INFO[s.kategori as Kategori]?.label ?? s.kategori), sel(s.jumlah), sel(s.durasi_hari),
      sel(s.tanggal_ambil), sel(s.tanggal_kembali), sel(s.total), sel(s.dibayar), sel(sisaBayar(s)), sel(STATUS[s.status]), sel(s.catatan)]),
    [],
    [sel("UANG MASUK DAN KELUAR")],
    ["Tanggal", "Jenis", "Untuk", "Penyewa", "Lewat", "Nominal", "Catatan"].map(sel),
    ...kas.map((k) => [sel(k.tanggal), sel(k.jenis === "masuk" ? "Masuk" : "Keluar"), sel(k.kategori), sel(k.nama ?? ""), sel(k.metode), sel(k.nominal), sel(k.catatan)]),
  ];
  // BOM dan titik koma: dibuka langsung rapi di Excel berbahasa Indonesia.
  return new Response("\uFEFF" + baris.map((b) => b.join(";")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rekap-teman-laptop-${bulan}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

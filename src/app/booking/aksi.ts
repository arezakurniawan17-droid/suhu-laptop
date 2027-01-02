"use server";

import { DURASI_OPTIONS, JAM_OPTIONS, JUMLAH_MAKS, KATEGORI_INFO, KATEGORI_LIST, hitungHarga } from "@/lib/pricing";
import { DB_AKTIF, sql } from "@/lib/admin/db";
import { hariIni, isTanggal, tambahHari } from "@/lib/admin/umum";

export interface BookingMasuk {
  id: string;
  nama: string;
  noHp: string;
  usernameIg: string;
  instansi: string;
  alamat: string;
  noHpDarurat: string;
  kategori: string;
  jumlah: number;
  durasi: number;
  tanggalAmbil: string;
  jamAmbil: string;
  rencanaBayar: "lunas" | "booking";
  lanjutWA: boolean;
}

const MAKS_PER_JAM = 60;

// Bisa dipanggil siapa saja, jadi semua isian diperiksa ulang dan totalnya dihitung di server.
// Dipanggil dua kali: setelah tanda tangan, lalu saat penyewa menekan tombol WhatsApp (hanya menandai lanjut_wa).
// Masuk dashboard sebagai "Perlu dicek": belum dihitung sebagai uang sampai admin mencatat pembayarannya.
export async function simpanBooking(b: BookingMasuk): Promise<"tersimpan" | "gagal" | "nonaktif"> {
  if (!DB_AKTIF) return "nonaktif";
  try {
    const kategori = KATEGORI_LIST.find((k) => k === b.kategori);
    const teks = (v: unknown, maks = 200) => String(v ?? "").trim().slice(0, maks);
    const sah =
      /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(teks(b.id)) &&
      teks(b.nama) && teks(b.noHp) &&
      kategori && KATEGORI_INFO[kategori].tersedia &&
      Number.isInteger(b.jumlah) && b.jumlah >= 1 && b.jumlah <= JUMLAH_MAKS &&
      DURASI_OPTIONS.includes(b.durasi) && JAM_OPTIONS.includes(b.jamAmbil) &&
      isTanggal(teks(b.tanggalAmbil)) && b.tanggalAmbil >= hariIni() && b.tanggalAmbil <= tambahHari(hariIni(), 366);
    if (!sah) return "gagal";
    const [{ n }] = await sql<{ n: number }>(
      "SELECT count(*) AS n FROM sewa WHERE sumber = 'web' AND dibuat > now() - interval '1 hour' AND id <> $1", [b.id]);
    if (n >= MAKS_PER_JAM) return "gagal";
    await sql(
      `INSERT INTO sewa (id, sumber, status, nama, no_hp, username_ig, instansi, alamat, no_hp_darurat, kategori, jumlah,
         durasi_hari, tanggal_ambil, jam_ambil, tanggal_kembali, total, rencana_bayar, lanjut_wa)
       VALUES ($1,'web','baru',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       ON CONFLICT (id) DO UPDATE SET lanjut_wa = true WHERE sewa.sumber = 'web' AND EXCLUDED.lanjut_wa`,
      [b.id, teks(b.nama, 120), teks(b.noHp, 30), teks(b.usernameIg, 60), teks(b.instansi), teks(b.alamat, 500),
        teks(b.noHpDarurat, 30), kategori, b.jumlah, b.durasi, b.tanggalAmbil, b.jamAmbil, tambahHari(b.tanggalAmbil, b.durasi),
        hitungHarga(kategori, b.durasi) * b.jumlah, b.rencanaBayar === "booking" ? "booking" : "lunas", b.lanjutWA === true]);
    return "tersimpan";
  } catch (e) {
    console.error("Booking gagal disimpan:", e);
    return "gagal";
  }
}

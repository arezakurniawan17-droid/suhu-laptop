"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { KATEGORI_LIST } from "@/lib/pricing";
import { sql, transaksi } from "@/lib/admin/db";
import { cobaMasuk, keluar, wajibMasuk } from "@/lib/admin/sesi";
import {
  KATEGORI_KELUAR, KATEGORI_MASUK, METODE, STATUS, hariIni, isTanggal, tambahHari, type Hasil, type Status,
} from "@/lib/admin/umum";

const teks = (f: FormData, k: string, maks = 200) => String(f.get(k) ?? "").trim().slice(0, maks);
const angka = (f: FormData, k: string) => {
  const s = teks(f, k).replace(/\D/g, "");
  return s ? Number(s) : 0;
};
const BATAS = 1_000_000_000;

class Salah extends Error {}

/** Cek login, jalankan, lalu segarkan halaman. Pesan Salah ditampilkan, error lain disamarkan. */
async function jalankan(kerja: () => Promise<unknown>): Promise<Hasil> {
  await wajibMasuk();
  try {
    await kerja();
  } catch (e) {
    if (e instanceof Salah) return { error: e.message };
    console.error("Aksi dashboard gagal:", e);
    return { error: "Gagal menyimpan. Coba lagi sebentar." };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function masuk(_: Hasil, f: FormData): Promise<Hasil> {
  let hasil;
  try {
    hasil = await cobaMasuk(teks(f, "username"), String(f.get("password") ?? "").slice(0, 200));
  } catch (e) {
    console.error("Login gagal diproses:", e);
    return { error: "Database tidak bisa dihubungi. Coba lagi sebentar." };
  }
  if (hasil === "salah") return { error: "Username atau password salah." };
  if (hasil === "dikunci") return { error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." };
  redirect("/admin");
}

export async function keluarAkun() {
  await keluar();
  redirect("/admin/masuk");
}

function bacaBayar(f: FormData) {
  const nominal = angka(f, "nominal");
  const tanggal = teks(f, "tanggal");
  const metode = teks(f, "metode");
  if (nominal < 1 || nominal > BATAS) throw new Salah("Isi nominalnya dulu.");
  if (!isTanggal(tanggal)) throw new Salah("Tanggalnya belum benar.");
  if (tanggal > hariIni()) throw new Salah("Tanggal uang tidak boleh lewat dari hari ini.");
  return { nominal, tanggal, metode: METODE.includes(metode) ? metode : "" };
}

export async function simpanSewa(_: Hasil, f: FormData): Promise<Hasil> {
  return jalankan(async () => {
    const id = teks(f, "id");
    const status = teks(f, "status") as Status;
    const jumlah = angka(f, "jumlah");
    const durasi = angka(f, "durasi");
    const ambil = teks(f, "tanggal_ambil");
    const total = angka(f, "total");
    const kategori = teks(f, "kategori");
    const nama = teks(f, "nama", 120);
    if (!nama) throw new Salah("Isi nama penyewanya dulu.");
    if (jumlah < 1 || jumlah > 500) throw new Salah("Jumlah laptop belum benar.");
    if (durasi < 1 || durasi > 365) throw new Salah("Lama sewa belum benar.");
    if (!isTanggal(ambil)) throw new Salah("Tanggal ambil belum benar.");
    if (total < 1 || total > BATAS) throw new Salah("Isi total sewanya dulu.");
    if (!(status in STATUS)) throw new Salah("Pilih statusnya dulu.");
    if (!(KATEGORI_LIST as string[]).includes(kategori)) throw new Salah("Pilih jenis laptopnya dulu.");
    const nilai = [
      nama, teks(f, "no_hp", 30), teks(f, "instansi"), teks(f, "alamat", 500), kategori, jumlah, durasi,
      ambil, teks(f, "jam_ambil", 5), tambahHari(ambil, durasi), total, status, teks(f, "catatan", 1000),
    ];
    if (id) {
      await sql(
        `UPDATE sewa SET nama=$1, no_hp=$2, instansi=$3, alamat=$4, kategori=$5, jumlah=$6, durasi_hari=$7,
           tanggal_ambil=$8, jam_ambil=$9, tanggal_kembali=$10, total=$11, status=$12, catatan=$13 WHERE id=$14`,
        [...nilai, id]);
      return;
    }
    const bayar = angka(f, "nominal") > 0 ? bacaBayar(f) : null;
    if (bayar && bayar.nominal > total) throw new Salah("Uang yang diterima lebih besar dari total sewa.");
    await transaksi(async (q) => {
      const [baru] = await q<{ id: string }>(
        `INSERT INTO sewa (nama, no_hp, instansi, alamat, kategori, jumlah, durasi_hari, tanggal_ambil, jam_ambil,
           tanggal_kembali, total, status, catatan, sumber)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'manual') RETURNING id`, nilai);
      if (bayar)
        await q("INSERT INTO kas (tanggal, jenis, kategori, nominal, metode, sewa_id) VALUES ($1,'masuk','Sewa',$2,$3,$4)",
          [bayar.tanggal, bayar.nominal, bayar.metode, baru.id]);
    });
  });
}

export async function catatBayar(_: Hasil, f: FormData): Promise<Hasil> {
  return jalankan(async () => {
    const id = teks(f, "sewa_id");
    const denda = teks(f, "jenis") === "Denda";
    const b = bacaBayar(f);
    await transaksi(async (q) => {
      // Baris sewa dikunci supaya tombol yang tertekan dua kali tidak mencatat kelebihan bayar.
      const [s] = await q<{ total: number; status: Status }>("SELECT total, status FROM sewa WHERE id = $1 FOR UPDATE", [id]);
      if (!s) throw new Salah("Data sewa tidak ditemukan.");
      if (!denda) {
        const [{ dibayar }] = await q<{ dibayar: number }>(
          "SELECT COALESCE(sum(nominal), 0) AS dibayar FROM kas WHERE sewa_id = $1 AND jenis = 'masuk' AND kategori = 'Sewa'", [id]);
        if (dibayar + b.nominal > s.total) throw new Salah("Nominalnya lebih besar dari sisa yang harus dibayar.");
      }
      await q("INSERT INTO kas (tanggal, jenis, kategori, nominal, metode, sewa_id) VALUES ($1,'masuk',$2,$3,$4,$5)",
        [b.tanggal, denda ? "Denda" : "Sewa", b.nominal, b.metode, id]);
      if (s.status === "baru") await q("UPDATE sewa SET status = 'dibooking' WHERE id = $1", [id]);
    });
  });
}

export async function catatKas(_: Hasil, f: FormData): Promise<Hasil> {
  return jalankan(async () => {
    const jenis = teks(f, "jenis") === "masuk" ? "masuk" : "keluar";
    const b = bacaBayar(f);
    const kategori = teks(f, "kategori");
    if (!(jenis === "masuk" ? KATEGORI_MASUK : KATEGORI_KELUAR).includes(kategori)) throw new Salah("Pilih jenisnya dulu.");
    await sql("INSERT INTO kas (tanggal, jenis, kategori, nominal, metode, catatan) VALUES ($1,$2,$3,$4,$5,$6)",
      [b.tanggal, jenis, kategori, b.nominal, b.metode, teks(f, "catatan", 300)]);
  });
}

export async function ubahStatus(id: string, status: Status): Promise<Hasil> {
  return jalankan(async () => {
    if (!(String(status) in STATUS)) throw new Salah("Status tidak dikenal.");
    await sql("UPDATE sewa SET status = $2 WHERE id = $1", [String(id), status]);
  });
}

export async function hapusKas(id: string): Promise<Hasil> {
  return jalankan(() => sql("DELETE FROM kas WHERE id = $1", [String(id)]));
}

export async function hapusSewa(id: string): Promise<Hasil> {
  const hasil = await jalankan(async () => {
    const [ada] = await sql("SELECT 1 FROM kas WHERE sewa_id = $1 LIMIT 1", [String(id)]);
    if (ada) throw new Salah("Sewa ini sudah ada uang masuknya. Ubah statusnya jadi Batal, atau hapus dulu pembayarannya.");
    await sql("DELETE FROM sewa WHERE id = $1", [String(id)]);
  });
  if (hasil?.ok) redirect("/admin/sewa");
  return hasil;
}

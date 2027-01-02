// Tipe dan alat bantu yang dipakai server maupun browser.
export const STATUS = {
  baru: "Perlu dicek",
  dibooking: "Dibooking",
  disewa: "Sedang disewa",
  selesai: "Selesai",
  batal: "Batal",
} as const;
export type Status = keyof typeof STATUS;

export const METODE = ["QRIS", "Tunai", "Transfer"];
export const KATEGORI_KELUAR = ["Servis laptop", "Beli laptop", "Aksesori", "Iklan", "Operasional", "Uang dikembalikan", "Lainnya"];
export const KATEGORI_MASUK = ["Sewa", "Denda", "Lainnya"];

export interface Sewa {
  id: string;
  sumber: "web" | "manual";
  nama: string;
  no_hp: string;
  username_ig: string;
  instansi: string;
  alamat: string;
  no_hp_darurat: string;
  kategori: string;
  jumlah: number;
  durasi_hari: number;
  tanggal_ambil: string;
  jam_ambil: string;
  tanggal_kembali: string;
  total: number;
  rencana_bayar: "lunas" | "booking";
  status: Status;
  /** false: sudah tanda tangan di website, tapi belum menekan tombol WhatsApp. */
  lanjut_wa: boolean;
  catatan: string;
  dibayar: number;
}

export interface Kas {
  id: string;
  tanggal: string;
  jenis: "masuk" | "keluar";
  kategori: string;
  nominal: number;
  metode: string;
  catatan: string;
  sewa_id: string | null;
  nama: string | null;
}

export type Hasil = { ok?: true; error?: string } | null;

/** Tanggal hari ini di Lampung (WIB), "YYYY-MM-DD". */
export const hariIni = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const tengahHari = (iso: string) => new Date(iso + "T12:00:00Z");

export const isTanggal = (s: string) =>
  /^20\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(+tengahHari(s)) && tengahHari(s).toISOString().startsWith(s);

export const tambahHari = (iso: string, n: number) => {
  const d = tengahHari(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const selisihHari = (a: string, b: string) => Math.round((+tengahHari(a) - +tengahHari(b)) / 86400000);

export const geserBulan = (bulan: string, n: number) => {
  const [t, b] = bulan.split("-").map(Number);
  return new Date(Date.UTC(t, b - 1 + n, 1)).toISOString().slice(0, 7);
};

export const isBulan = (s: unknown): s is string => typeof s === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(s);

const format = (iso: string, opsi: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", { ...opsi, timeZone: "UTC" }).format(tengahHari(iso));
export const tglPendek = (iso: string) => format(iso, { day: "numeric", month: "short" });
export const tglLengkap = (iso: string) => format(iso, { day: "numeric", month: "short", year: "numeric" });
export const namaBulan = (bulan: string) => format(bulan + "-01", { month: "long", year: "numeric" });
export const bulanPendek = (bulan: string) => format(bulan + "-01", { month: "short" });

/** 1250000 menjadi "1,25 jt", untuk sumbu grafik. */
export const ringkas = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n);

export const sisaBayar = (s: Pick<Sewa, "total" | "dibayar" | "status">) =>
  s.status === "batal" ? 0 : Math.max(0, s.total - s.dibayar);

/** Nomor lokal (08…) menjadi alamat chat WhatsApp. Kosong kalau nomornya tidak masuk akal. */
export const linkWA = (noHp: string, pesan = "") => {
  const angka = noHp.replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");
  return /^62\d{8,13}$/.test(angka) ? `https://wa.me/${angka}${pesan ? `?text=${encodeURIComponent(pesan)}` : ""}` : "";
};

export type Kategori = "starter" | "pro" | "macbook";

interface KategoriInfo {
  label: string;
  tagline: string;
  spek: string;
  cocokUntuk: string[];
  badge: string | null;
  // false = tampil sebagai "Full Rent" dan tidak bisa dibooking
  tersedia: boolean;
  // null = harga belum ditentukan. Wajib diisi sebelum tersedia: true
  hargaPerHari: number | null;
  hargaPromo3Hari: number | null;
}

export const KATEGORI_INFO: Record<Kategori, KategoriInfo> = {
  starter: {
    label: "Laptop Standar",
    tagline: "Untuk siswa, mahasiswa & karyawan",
    spek: "Intel i3 / i5, RAM 4–8GB, SSD",
    cocokUntuk: ["Tugas sekolah, kuliah & skripsi", "Kerja kantor: Word, Excel, PPT", "Browsing, Zoom & presentasi"],
    badge: "Ready",
    tersedia: true,
    hargaPerHari: 149000,
    hargaPromo3Hari: 319000,
  },
  pro: {
    label: "Laptop Gaming",
    tagline: "Untuk gaming, desain & kerja berat",
    spek: "Intel i7 / laptop gaming",
    cocokUntuk: ["Gaming", "Edit video & rendering", "Desain 3D & software teknik"],
    badge: null,
    tersedia: false,
    hargaPerHari: null,
    hargaPromo3Hari: null,
  },
  macbook: {
    label: "MacBook",
    tagline: "Untuk kreator & pengguna Apple",
    spek: "Apple MacBook, macOS",
    cocokUntuk: ["Desain & konten kreatif", "Aplikasi khusus macOS", "Kuliah, kerja & presentasi"],
    badge: null,
    tersedia: false,
    hargaPerHari: 179000,
    hargaPromo3Hari: 379000,
  },
};

export const KATEGORI_LIST = Object.keys(KATEGORI_INFO) as Kategori[];

// Order lama tersimpan sebagai "i3" / "i5"; sekarang keduanya masuk Laptop Standar (starter).
export const KATEGORI_LAMA_STARTER = ["i3", "i5"];

export function normalisasiKategori(kategori: string): Kategori {
  return KATEGORI_LAMA_STARTER.includes(kategori) ? "starter" : (kategori as Kategori);
}

export function hitungHarga(kategori: Kategori, durasi: number): number {
  const { hargaPerHari, hargaPromo3Hari } = KATEGORI_INFO[kategori];
  if (hargaPerHari === null) throw new Error(`Harga ${kategori} belum ditentukan`);
  if (durasi === 3 && hargaPromo3Hari !== null) return hargaPromo3Hari;
  return hargaPerHari * durasi;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export const DURASI_OPTIONS = [1, 2, 3, 4, 5, 7];

export const JAM_OPTIONS = [
  "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00",
];

export function hitungTanggalKembali(
  tanggalAmbil: Date,
  jamAmbil: string,
  durasi: number
): { tanggal: Date; jam: string } {
  const result = new Date(tanggalAmbil);
  result.setDate(result.getDate() + durasi);
  return { tanggal: result, jam: jamAmbil };
}

// "YYYY-MM-DD" menurut jam setempat. Jangan pakai toISOString(): di WIB hasilnya mundur sehari.
export function tanggalISO(date: Date): string {
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${String(date.getFullYear()).padStart(4, "0")}-${dua(date.getMonth() + 1)}-${dua(date.getDate())}`;
}

export function formatTanggal(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatTanggalShort(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

// Uang booking per laptop, memotong total sewa. Sisanya lunas saat ambil.
export const UANG_BOOKING = 50000;

// Paling banyak laptop per booking di web. Lebih dari ini diarahkan chat admin.
export const JUMLAH_MAKS = 4;

// Pilihan profesi di form booking. `tanya` jadi label kolom di bawahnya.
export const PROFESI = [
  { nama: "Pelajar", tanya: "Nama sekolah", contoh: "Misal: SMA Negeri 1 Bandar Lampung" },
  { nama: "Mahasiswa", tanya: "Nama kampus", contoh: "Misal: Universitas Lampung" },
  { nama: "Karyawan", tanya: "Nama tempat kerja", contoh: "Misal: PT ABC" },
  { nama: "Guru / Dosen", tanya: "Nama sekolah atau kampus", contoh: "Misal: SMP Negeri 2 Bandar Lampung" },
  { nama: "Wirausaha / Freelancer", tanya: "Nama atau bidang usaha", contoh: "Misal: Desain grafis" },
  { nama: "Lainnya", tanya: "Laptopnya buat keperluan apa?", contoh: "Misal: Tes kerja, acara keluarga" },
];

export const JAMINAN_OPTIONS = [
  { id: "ktp", label: "KTP" },
  { id: "sim_a", label: "SIM A" },
  { id: "sim_c", label: "SIM C" },
  { id: "stnk", label: "STNK" },
  { id: "passport", label: "Passport" },
] as const;

export const WA_NUMBER = "6282182702569";

export const OUTLET_AREA = "Susunan Baru, Kota Bandar Lampung";
// Titik outlet di Google Maps (plus code)
const OUTLET_TITIK = encodeURIComponent("H6VJ+PGF Susunan Baru, Kota Bandar Lampung, Lampung");
export const OUTLET_MAPS = `https://www.google.com/maps/search/?api=1&query=${OUTLET_TITIK}`;
export const OUTLET_MAPS_EMBED = `https://www.google.com/maps?q=${OUTLET_TITIK}&z=16&hl=id&output=embed`;

export function buatPesanWA(data: {
  nama: string;
  kategori: string;
  jumlah: number;
  durasi: number;
  tanggalAmbil: string;
  jamAmbil: string;
  total: number;
  metodeBayar?: "full" | "dp";
  dpBayar?: number;
  tersimpan?: boolean;
  detail?: {
    noHp: string;
    noHpDarurat: string;
    usernameIg: string;
    profesi: string;
    namaInstansi: string;
    alamat: string;
    jaminan: string[];
    kembali: string;
  };
}): string {
  const isDP = data.metodeBayar === "dp" && data.dpBayar !== undefined;
  const bayarLine = isDP
    ? `Total      : ${formatRupiah(data.total)}\nBooking    : ${formatRupiah(data.dpBayar!)} (sudah dibayar)\nSisa       : ${formatRupiah(data.total - data.dpBayar!)} (lunas saat ambil)`
    : `Total      : ${formatRupiah(data.total)}`;

  const d = data.detail;
  const kembaliLine = d ? `\nKembali   : ${d.kembali}` : "";
  const dataPenyewa = d
    ? `

*Data penyewa*
No. HP    : ${d.noHp}
HP darurat: ${d.noHpDarurat}
Instagram : @${d.usernameIg.replace(/^@/, "")}
Profesi   : ${d.profesi}, ${d.namaInstansi}
Alamat    : ${d.alamat}
Jaminan   : ${d.jaminan.map((j) => JAMINAN_OPTIONS.find((o) => o.id === j)?.label ?? j).join(", ")}`
    : "";

  const msg = `Halo Admin Teman Laptop, saya sudah melakukan ${isDP ? "pembayaran uang booking" : "pembayaran"} sewa laptop.

Nama      : ${data.nama}
Kategori  : ${data.kategori}
Jumlah    : ${data.jumlah} laptop
Durasi    : ${data.durasi} hari
Tgl ambil : ${data.tanggalAmbil} pukul ${data.jamAmbil} WIB${kembaliLine}
${bayarLine}${dataPenyewa}

(Lampirkan screenshot bukti transfer${isDP ? " uang booking" : ""} dan PDF surat perjanjian)${
    data.tersimpan === false ? "\n\nCatatan: order ini belum masuk sistem, mohon dicatat manual." : ""
  }`;
  return encodeURIComponent(msg);
}

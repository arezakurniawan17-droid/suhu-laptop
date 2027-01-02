// Foto penyewa di public/testimoni. Sebelum menambah foto: buramkan KTP/SIM, surat perjanjian, nomor HP, dan alamat.
export interface Testimoni {
  src: string;
  alt: string;
  judul: string; // keperluan atau manfaatnya, bukan nama
  cerita: string; // siapa dan berapa lama
  posisi: string; // bagian foto yang harus tetap terlihat saat dipotong
}

// Lima yang pertama juga tampil di header.
export const TESTIMONI: Testimoni[] = [
  {
    src: "/testimoni/siti.jpg",
    alt: "Mba Siti duduk memangku laptop sewaan, dengan laptop lain di sampingnya",
    judul: "7 laptop untuk ujian TKA",
    cerita: "Mba Siti, sewa 2 hari",
    posisi: "0% 50%",
  },
  {
    src: "/testimoni/acara.jpg",
    alt: "Dua orang tersenyum, salah satunya memegang dua tas laptop sewaan",
    judul: "Dua laptop sekaligus",
    cerita: "Diserahkan lengkap dengan tasnya",
    posisi: "35% 50%",
  },
  {
    src: "/testimoni/smk-yapisda.jpg",
    alt: "Siswa SMK Yapisda memakai laptop sewaan di kelas",
    judul: "Dipakai belajar di kelas",
    cerita: "Siswa SMK Yapisda",
    posisi: "92% 50%",
  },
  {
    src: "/testimoni/vidya.jpg",
    alt: "Kak Vidya tersenyum saat mengambil laptop sewaan",
    judul: "Kerja di luar kota",
    cerita: "Kak Vidya, sewa 2 hari",
    posisi: "45% 50%",
  },
  {
    src: "/testimoni/swiss-belhotel.jpg",
    alt: "Dua laptop sewaan dicek di ruang acara Swiss-Belhotel Lampung",
    judul: "Siap sebelum acara mulai",
    cerita: "Pengecekan unit di Swiss-Belhotel Lampung",
    posisi: "50% 80%",
  },
  {
    src: "/testimoni/meja.jpg",
    alt: "Penyewa memegang surat perjanjian di depan laptop sewaan",
    judul: "Tanda tangan, langsung bawa",
    cerita: "Laptop siap dipakai hari itu juga",
    posisi: "50% 50%",
  },
  {
    src: "/testimoni/ayu.jpg",
    alt: "Ms. Ayu memegang surat perjanjian, dengan tas laptop sewaan di pangkuan",
    judul: "Sewa sehari juga bisa",
    cerita: "Ms. Ayu, HP 430 G3",
    posisi: "50% 50%",
  },
  {
    src: "/testimoni/riska.jpg",
    alt: "Kak Riska memegang laptop sewaan di tempat biliar",
    judul: "Nobar di tempat biliar",
    cerita: "Kak Riska, Triple Eight Billiard",
    posisi: "30% 18%",
  },
  {
    src: "/testimoni/surat.jpg",
    alt: "Penyewa memegang surat perjanjian di samping tas laptop",
    judul: "Ada surat perjanjiannya",
    cerita: "Jelas buat penyewa, jelas buat kami",
    posisi: "22% 50%",
  },
  {
    src: "/testimoni/lengkap.jpg",
    alt: "Penyewa memegang surat perjanjian, dengan laptop, charger, dan tas di meja",
    judul: "Laptop, charger, dan tas",
    cerita: "Satu paket, tinggal pakai",
    posisi: "50% 0%",
  },
  {
    src: "/testimoni/beringin.jpg",
    alt: "Penyewa mencoba keyboard laptop di atas meja",
    judul: "Dicoba dulu",
    cerita: "Keyboard dan layar dicek saat serah terima",
    posisi: "50% 60%",
  },
  {
    src: "/testimoni/cek-unit.jpg",
    alt: "Penyewa mencoba laptop sewaan di meja",
    judul: "Cek dulu sampai yakin",
    cerita: "Unit wajib dicek saat serah terima",
    posisi: "100% 50%",
  },
  {
    src: "/testimoni/tas-hitam.jpg",
    alt: "Penyewa mengangkat tas laptop sewaan dan surat perjanjian",
    judul: "Dapat tasnya juga",
    cerita: "Laptop lebih aman waktu dibawa",
    posisi: "50% 50%",
  },
  {
    src: "/testimoni/kaliawi.jpg",
    alt: "Penyewa memeriksa kondisi laptop sebelum disewa",
    judul: "Cek kondisi bareng",
    cerita: "Pastikan unitnya pas sebelum mulai sewa",
    posisi: "70% 50%",
  },
  {
    src: "/testimoni/malam.jpg",
    alt: "Penyewa memegang surat perjanjian dan tas laptop",
    judul: "Isi surat, lalu bawa",
    cerita: "Perjanjian diisi sebelum laptop dibawa",
    posisi: "50% 5%",
  },
];

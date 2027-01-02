// Foto penyewa di public/testimoni. Sebelum menambah foto: buramkan KTP/SIM, nomor HP, dan alamat.
export interface Testimoni {
  src: string;
  alt: string;
  judul: string;
  cerita: string;
  posisi: string; // bagian foto yang harus tetap terlihat saat dipotong
}

// Empat yang pertama juga tampil di header.
export const TESTIMONI: Testimoni[] = [
  {
    src: "/testimoni/siti.jpg",
    alt: "Mba Siti duduk memangku laptop sewaan, dengan laptop lain di sampingnya",
    judul: "Mba Siti",
    cerita: "Sewa 7 laptop selama 2 hari untuk ujian TKA",
    posisi: "0% 50%",
  },
  {
    src: "/testimoni/smk-yapisda.jpg",
    alt: "Siswa SMK Yapisda memakai laptop sewaan di kelas",
    judul: "SMK Yapisda",
    cerita: "Laptop sewaan dipakai siswa di kelas",
    posisi: "92% 50%",
  },
  {
    src: "/testimoni/vidya.jpg",
    alt: "Kak Vidya tersenyum saat mengambil laptop sewaan",
    judul: "Kak Vidya",
    cerita: "Sewa 2 hari untuk kerja di luar kota",
    posisi: "45% 50%",
  },
  {
    src: "/testimoni/swiss-belhotel.jpg",
    alt: "Dua laptop sewaan dicek di ruang acara Swiss-Belhotel Lampung",
    judul: "Swiss-Belhotel Lampung",
    cerita: "Unit dicek satu per satu sebelum dipakai",
    posisi: "50% 80%",
  },
  {
    src: "/testimoni/riska.jpg",
    alt: "Kak Riska memegang laptop sewaan di tempat biliar",
    judul: "Kak Riska",
    cerita: "Sewa laptop untuk nobar di Triple Eight Billiard",
    posisi: "30% 18%",
  },
  {
    src: "/testimoni/beringin.jpg",
    alt: "Penyewa mencoba keyboard laptop di atas meja",
    judul: "Dicoba dulu",
    cerita: "Keyboard dan layar dicek saat serah terima",
    posisi: "50% 60%",
  },
  {
    src: "/testimoni/tas.jpg",
    alt: "Penyewa memeriksa laptop di dalam tas",
    judul: "Lengkap dengan tas",
    cerita: "Laptop, charger, dan tas dalam satu paket",
    posisi: "50% 50%",
  },
  {
    src: "/testimoni/kaliawi.jpg",
    alt: "Penyewa memeriksa kondisi laptop sebelum disewa",
    judul: "Cek kondisi bareng",
    cerita: "Pastikan unitnya pas sebelum mulai sewa",
    posisi: "70% 50%",
  },
];

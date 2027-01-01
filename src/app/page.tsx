import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import GaleriTestimoni from "@/components/home/GaleriTestimoni";
import HargaCepat from "@/components/home/HargaCepat";
import PilihanPaket from "@/components/home/PilihanPaket";
import { OUTLET_AREA, OUTLET_MAPS, OUTLET_MAPS_EMBED, WA_NUMBER } from "@/lib/pricing";

const INSTAGRAM = "https://www.instagram.com/suhulaptop.lpg/";
const WA_INSTANSI = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo Admin Teman Laptop, saya ingin tanya tentang sewa laptop untuk instansi")}`;

const FAQS = [
  {
    q: "Apakah laptop bisa diantar?",
    a: `Belum bisa. Laptop diambil dan dikembalikan sendiri di lokasi kami, di rumah, daerah ${OUTLET_AREA}. Titiknya ada di Google Maps di halaman ini.`,
  },
  {
    q: "Laptop apa saja yang tersedia?",
    a: "Saat ini tersedia Laptop Standar (Intel i3 / i5) untuk siswa, mahasiswa, dan karyawan. Unit i3 atau i5 serta merk menyesuaikan ketersediaan. Laptop Gaming (i7) dan MacBook sedang full rent.",
  },
  {
    q: "Apa saja yang sudah termasuk dalam paket sewa?",
    a: "Setiap unit sudah termasuk: Laptop + Charger + Tas laptop. Tidak ada biaya tambahan untuk bundling ini.",
  },
  {
    q: "Dokumen jaminan apa yang diperlukan?",
    a: "Minimal 2 dokumen dari pilihan: KTP, SIM A, SIM C, STNK, atau Passport. Semua dokumen harus atas nama satu orang. Dokumen asli diserahkan saat pengambilan laptop di lokasi kami.",
  },
  {
    q: "Bagaimana cara membayar?",
    a: "Pembayaran via QRIS (scan di halaman invoice). Setelah transfer, kirim bukti bayar ke WhatsApp admin. Laptop baru bisa diambil setelah pembayaran dikonfirmasi.",
  },
  {
    q: "Berapa denda jika terlambat mengembalikan?",
    a: "Denda keterlambatan Rp10.000 per jam. Jika tidak dapat dihubungi lebih dari 24 jam setelah waktu kembali, Teman Laptop berhak melaporkan ke pihak kepolisian.",
  },
  {
    q: "Apakah ada promo atau diskon?",
    a: "Ada! Promo 3 hari: Laptop Standar hanya Rp319.000 (hemat Rp128.000) dari harga normal per hari.",
  },
  {
    q: "Bisakah sewa untuk instansi atau acara?",
    a: "Bisa! Kami melayani sewa untuk instansi, sekolah, perusahaan dengan jumlah 5–100 unit. Hubungi admin via WhatsApp untuk penawaran khusus.",
  },
];

const CARA_SEWA = [
  { label: "Pilih laptop", desc: "Pilih paket yang sesuai dengan kebutuhanmu." },
  { label: "Atur jadwal", desc: "Tentukan tanggal, jam ambil, dan durasi sewa 1–7 hari." },
  { label: "Isi data", desc: "Lengkapi data diri dan pilih minimal 2 dokumen jaminan." },
  { label: "Bayar QRIS", desc: "Tanda tangan digital, lalu bayar lunas atau DP 50%." },
  { label: "Ambil laptop", desc: `Ambil sendiri di lokasi kami, ${OUTLET_AREA}. Bawa dokumen jaminan asli.` },
];

// Dibaca saat build: cukup taruh gambar di public/testimoni, lalu deploy.
function ambilTestimoni(): string[] {
  const folder = path.join(process.cwd(), "public", "testimoni");
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, "id", { numeric: true }))
    .map((f) => `/testimoni/${encodeURIComponent(f)}`);
}

export default function Home() {
  const testimoni = ambilTestimoni();

  return (
    <>
      <Navbar />
      <main className="text-purple-950">
        {/* HERO */}
        <section className="relative isolate overflow-hidden bg-purple-600 text-white">
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-[52%] lg:block">
            <Image src="/foto/hero.jpg" alt="" fill preload sizes="52vw" className="object-cover [clip-path:polygon(22%_0,100%_0,100%_100%,0_100%)]" />
          </div>
          <div className="mx-auto grid max-w-[75rem] gap-10 px-4 pb-12 pt-28 sm:px-6 lg:min-h-[min(100svh,860px)] lg:grid-cols-2 lg:items-center lg:pb-16">
            <div>
              <h1 className="font-heading text-[clamp(3rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight">
                Butuh laptop? Sewa aja.
              </h1>
              <p className="mt-6 max-w-md text-lg text-white/90">
                Buat tugas, skripsi, atau kerja. Mulai Rp149.000 per hari, sudah dengan charger dan tas. Ambil sendiri di {OUTLET_AREA}.
              </p>
              <div className="mt-8 max-w-md">
                <HargaCepat />
              </div>
            </div>
            <div className="relative -mx-4 -mb-12 aspect-[4/3] sm:-mx-6 lg:hidden">
              <Image src="/foto/hero.jpg" alt="Belajar di meja dengan laptop dan buku" fill sizes="100vw" className="object-cover" />
            </div>
          </div>
        </section>

        {/* PAKET */}
        <section id="paket" className="scroll-mt-16 bg-purple-50 px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Laptopnya mau dipakai buat apa?</h2>
            <PilihanPaket />
          </div>
        </section>

        {/* CARA SEWA */}
        <section id="cara-sewa" className="scroll-mt-16 bg-white px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[2fr_3fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Booking dari HP, tinggal ambil</h2>
              <p className="mt-4 text-purple-900/80">Semua prosesnya online sampai invoice jadi.</p>
              <Link href="/booking" className="mt-8 inline-flex h-13 items-center gap-2 rounded-xl bg-purple-600 px-6 font-semibold text-white transition-colors hover:bg-purple-700">
                Mulai booking <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ol>
              {CARA_SEWA.map((s, i) => (
                <li key={s.label} className="grid grid-cols-[3.5rem_1fr] border-t border-purple-200 py-6 last:border-b sm:grid-cols-[5rem_1fr]">
                  <span className="font-heading text-4xl font-bold leading-none text-purple-600">{i + 1}</span>
                  <div>
                    <h3 className="font-heading text-2xl font-bold leading-none">{s.label}</h3>
                    <p className="mt-2 text-purple-900/80">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* TESTIMONI */}
        <section id="testimoni" className="scroll-mt-16 bg-purple-950 py-20 text-white lg:py-28">
          <div className="mx-auto flex max-w-[75rem] flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Kata yang sudah sewa</h2>
              <p className="mt-4 text-purple-200">
                {testimoni.length > 0 ? "Ketuk untuk memperbesar." : "Cerita penyewa kami kumpulkan di highlight Instagram."}
              </p>
            </div>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center justify-center gap-2 self-start rounded-xl bg-white px-6 font-semibold text-purple-950 transition-colors hover:bg-yellow-300 md:self-auto">
              Lihat di Instagram <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          {testimoni.length > 0 && <GaleriTestimoni gambar={testimoni} />}
        </section>

        {/* INSTANSI */}
        <section className="grid bg-yellow-300 lg:grid-cols-2">
          <div className="relative min-h-72 lg:min-h-[30rem]">
            <Image src="/foto/instansi.jpg" alt="Dua orang bekerja di depan komputer kantor" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center px-4 py-16 sm:px-6 lg:max-w-xl lg:px-16">
            <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Butuh 5–100 unit sekaligus?</h2>
            <p className="mt-4 text-lg">Untuk sekolah, kantor, seminar, atau acara di Bandar Lampung. Chat admin untuk penawaran khusus.</p>
            <a href={WA_INSTANSI} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex h-13 items-center gap-2 self-start rounded-xl bg-purple-950 px-6 font-semibold text-white transition-colors hover:bg-purple-800">
              <MessageCircle className="h-5 w-5" /> Chat untuk instansi
            </a>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 bg-white px-4 py-20 sm:px-6 lg:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[2fr_3fr]">
            <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Yang sering ditanya</h2>
            <div>
              {FAQS.map((f) => (
                <details key={f.q} name="faq" className="group border-t border-purple-200 last:border-b">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus className="h-5 w-5 shrink-0 text-purple-600 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-prose pb-6 text-purple-900/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* LOKASI */}
        <section id="lokasi" className="grid scroll-mt-16 bg-purple-50 lg:grid-cols-[2fr_3fr]">
          <div className="flex flex-col justify-center px-4 py-16 sm:px-6 lg:py-24 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))] lg:pr-12">
            <h2 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">Ambil di sini</h2>
            <p className="mt-4 text-lg">{OUTLET_AREA}</p>
            <p className="mt-2 text-purple-900/80">Laptop diambil dan dikembalikan sendiri di sini. Kami tidak melayani antar.</p>
            <p className="mt-2 text-purple-900/80">Senin–Jumat, 08.00–16.00 WIB</p>
            <a href={OUTLET_MAPS} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex h-13 items-center gap-2 self-start rounded-xl bg-purple-600 px-6 font-semibold text-white transition-colors hover:bg-purple-700">
              <MapPin className="h-5 w-5" /> Buka di Google Maps
            </a>
          </div>
          <iframe
            src={OUTLET_MAPS_EMBED}
            title="Peta lokasi Teman Laptop"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-96 w-full border-0 bg-purple-100 lg:h-full lg:min-h-[30rem]"
          />
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-purple-950 px-4 pb-28 pt-16 text-purple-200 sm:px-6 md:pb-12">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Image src="/logo-teman.jpg" alt="" width={44} height={44} className="rounded-xl" />
              <span className="font-heading text-2xl font-bold text-white">Teman Laptop</span>
            </div>
            <p className="mt-4 max-w-xs">Sewa laptop harian di Bandar Lampung. Booking online, ambil sendiri di lokasi.</p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-white">Lokasi ambil</p>
            <p>{OUTLET_AREA}</p>
            <p>
              <a href={OUTLET_MAPS} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline underline-offset-4 hover:text-yellow-300">
                Buka di Google Maps
              </a>
            </p>
            <p>Senin–Jumat, 08.00–16.00 WIB</p>
          </div>
          <div className="flex flex-col items-start gap-2 [&_a:hover]:text-white">
            <p className="font-semibold text-white">Kontak</p>
            <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer">WhatsApp 082182702569</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram @suhulaptop.lpg</a>
            <Link href="/ketentuan">Ketentuan sewa</Link>
          </div>
        </div>
        <p className="mx-auto mt-12 max-w-6xl border-t border-purple-800 pt-6 text-sm">© {new Date().getFullYear()} Teman Laptop Lampung</p>
      </footer>

      {/* Tombol tetap di HP */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-purple-200 bg-white p-3 md:hidden">
        <Link href="/booking" className="flex h-12 flex-1 items-center justify-center rounded-xl bg-purple-600 font-semibold text-white">Sewa sekarang</Link>
        <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" aria-label="Chat admin di WhatsApp" className="grid h-12 w-12 place-items-center rounded-xl border border-purple-300 text-purple-950">
          <MessageCircle className="h-5 w-5" />
        </a>
      </div>
    </>
  );
}

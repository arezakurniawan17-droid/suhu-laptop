import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatRupiah } from "@/lib/pricing";
import { STATUS, geserBulan, hariIni, namaBulan, selisihHari, sisaBayar, tglLengkap, type Kas, type Sewa, type Status } from "@/lib/admin/umum";

const WARNA: Record<Status | "telat", string> = {
  baru: "bg-amber-100 text-amber-900",
  dibooking: "bg-sky-100 text-sky-900",
  disewa: "bg-purple-100 text-purple-800",
  selesai: "bg-emerald-100 text-emerald-900",
  batal: "bg-gray-100 text-gray-700",
  telat: "bg-red-100 text-red-800",
};

export const telat = (s: Sewa) => (s.status === "disewa" ? Math.max(0, selisihHari(hariIni(), s.tanggal_kembali)) : 0);

export function Label({ sewa }: { sewa: Sewa }) {
  const t = telat(sewa);
  return <span className={`inline-block whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold ${WARNA[t ? "telat" : sewa.status]}`}>{t ? `Telat ${t} hari` : STATUS[sewa.status]}</span>;
}

/** Alasan sebuah sewa muncul di daftar "Perlu diurus". */
export function alasan(s: Sewa): string {
  const ambil = selisihHari(s.tanggal_ambil, hariIni());
  const kembali = selisihHari(s.tanggal_kembali, hariIni());
  const kapan = (n: number) => (n === 0 ? "hari ini" : n === 1 ? "besok" : `${-n} hari lalu`);
  if (s.status === "baru") return s.lanjut_wa ? "Booking baru, cek pembayarannya" : "Sudah tanda tangan, belum lanjut ke WhatsApp";
  if (s.status === "dibooking") return ambil < 0 ? `Jadwal ambil ${kapan(ambil)}, belum diambil` : `Laptop diambil ${kapan(ambil)}`;
  if (s.status === "disewa") return kembali < 0 ? `Harusnya kembali ${kapan(kembali)}` : `Laptop kembali ${kapan(kembali)}`;
  return `Belum lunas, sisa ${formatRupiah(sisaBayar(s))}`;
}

export function PilihBulan({ bulan, alamat }: { bulan: string; alamat: string }) {
  const akhir = hariIni().slice(0, 7);
  const gaya = "grid h-11 w-11 place-items-center rounded-xl text-purple-800 hover:bg-purple-50";
  return (
    <div className="flex items-center rounded-xl border border-purple-200 bg-white">
      <Link href={`${alamat}?bulan=${geserBulan(bulan, -1)}`} aria-label="Bulan sebelumnya" className={gaya}><ChevronLeft className="h-5 w-5" /></Link>
      <span className="min-w-32 text-center text-sm font-semibold">{namaBulan(bulan)}</span>
      {bulan < akhir
        ? <Link href={`${alamat}?bulan=${geserBulan(bulan, 1)}`} aria-label="Bulan berikutnya" className={gaya}><ChevronRight className="h-5 w-5" /></Link>
        : <span className={`${gaya} pointer-events-none opacity-25`} aria-hidden><ChevronRight className="h-5 w-5" /></span>}
    </div>
  );
}

export function Nominal({ kas }: { kas: Kas }) {
  return <span className={`whitespace-nowrap font-semibold tabular-nums ${kas.jenis === "masuk" ? "text-emerald-800" : "text-purple-950"}`}>{kas.jenis === "masuk" ? "+" : "−"}{formatRupiah(kas.nominal)}</span>;
}

export function KeteranganKas({ kas, tanpaNama }: { kas: Kas; tanpaNama?: boolean }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="truncate font-semibold">
        {kas.sewa_id && !tanpaNama ? <Link href={`/admin/sewa/${kas.sewa_id}`} className="hover:underline">{kas.kategori} · {kas.nama}</Link> : kas.kategori}
      </p>
      <p className="break-words text-sm text-purple-950/60">{[tglLengkap(kas.tanggal), kas.metode, kas.catatan].filter(Boolean).join(" · ")}</p>
    </div>
  );
}

export const kartu = "rounded-2xl border border-purple-100 bg-white";

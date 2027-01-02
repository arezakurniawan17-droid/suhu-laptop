import Link from "next/link";
import { Search } from "lucide-react";
import { Label, kartu } from "@/components/admin/Bagian";
import { TombolSewa } from "@/components/admin/Formulir";
import { gayaInput, tombolKedua } from "@/components/admin/gaya";
import { SARING_SEWA, ambilDaftarSewa, type Saring } from "@/lib/admin/data";
import { sisaBayar, tglLengkap, tglPendek } from "@/lib/admin/umum";
import { KATEGORI_INFO, formatRupiah, type Kategori } from "@/lib/pricing";

export default async function DaftarSewa({ searchParams }: PageProps<"/admin/sewa">) {
  const p = await searchParams;
  const saring = (typeof p.status === "string" && p.status in SARING_SEWA ? p.status : "semua") as Saring;
  const cari = typeof p.cari === "string" ? p.cari : "";
  const halaman = Math.min(9999, Math.max(1, Math.trunc(Number(p.hal)) || 1));
  const { daftar, adaLagi, hitung } = await ambilDaftarSewa(saring, cari, halaman);
  const alamat = (ubah: Record<string, string | number>) => {
    const q = new URLSearchParams(Object.entries({ status: saring, cari, ...ubah }).filter(([, v]) => v && v !== "semua").map(([k, v]) => [k, String(v)]));
    return `/admin/sewa${q.size ? `?${q}` : ""}`;
  };
  return (
    <>
      <div className="flex items-center justify-between gap-3"><h1 className="font-heading text-3xl font-bold">Sewa</h1><TombolSewa /></div>
      <form action="/admin/sewa" role="search" className="relative mt-6">
        {saring !== "semua" && <input type="hidden" name="status" value={saring} />}
        <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-purple-950/50" />
        <input type="search" name="cari" key={cari} defaultValue={cari} aria-label="Cari penyewa" placeholder="Cari nama, nomor HP, atau instansi" className={`${gayaInput} pl-11`} />
      </form>
      <nav aria-label="Saring status" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {(Object.keys(SARING_SEWA) as Saring[]).map((k) => (
          <Link key={k} href={alamat({ status: k })} aria-current={k === saring ? "true" : undefined} className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 text-sm font-semibold text-purple-900 hover:bg-purple-50 aria-[current=true]:border-purple-950 aria-[current=true]:bg-purple-950 aria-[current=true]:text-white">
            {SARING_SEWA[k][0]} <span className="font-normal opacity-70">{hitung[k]}</span>
          </Link>
        ))}
      </nav>

      {daftar.length === 0 ? (
        <div className={`${kartu} mt-4 px-6 py-14 text-center`}>
          <p className="font-heading text-lg font-bold">{cari || saring !== "semua" ? "Tidak ada yang cocok" : "Belum ada data sewa"}</p>
          <p className="mx-auto mt-1 max-w-sm text-purple-950/65">{cari || saring !== "semua" ? "Coba kata lain atau pilih Semua." : "Booking dari website masuk otomatis ke sini. Yang lewat WhatsApp bisa dicatat sendiri."}</p>
        </div>
      ) : (
        <div className={`${kartu} mt-4 overflow-hidden`}>
          <div aria-hidden className="hidden grid-cols-[1.5fr_1.1fr_1.2fr_1fr_8.5rem] gap-4 border-b border-purple-100 px-5 py-3 text-sm text-purple-950/60 md:grid"><span>Penyewa</span><span>Laptop</span><span>Jadwal</span><span className="text-right">Total</span><span>Status</span></div>
          <ul className="divide-y divide-purple-100">
            {daftar.map((s) => {
              const sisa = sisaBayar(s);
              return (
                <li key={s.id}>
                  <Link href={`/admin/sewa/${s.id}`} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 px-5 py-4 hover:bg-purple-50/60 md:grid-cols-[1.5fr_1.1fr_1.2fr_1fr_8.5rem] md:items-center">
                    <div className="min-w-0"><p className="truncate font-semibold">{s.nama}</p><p className="truncate text-sm text-purple-950/60">{s.instansi || s.no_hp || "Tanpa nomor"}</p></div>
                    <div className="hidden md:block"><p className="font-semibold">{s.jumlah} laptop</p><p className="text-sm text-purple-950/60">{KATEGORI_INFO[s.kategori as Kategori]?.label ?? s.kategori}</p></div>
                    <div className="order-3 text-sm md:order-none md:text-base"><p className="font-semibold md:hidden">{s.jumlah} laptop</p><p className="whitespace-nowrap">{tglPendek(s.tanggal_ambil)} – {tglLengkap(s.tanggal_kembali)}</p><p className="hidden text-sm text-purple-950/60 md:block">{s.durasi_hari} hari</p></div>
                    <div className="order-4 text-right text-sm md:order-none md:text-base"><p className="font-semibold tabular-nums">{formatRupiah(s.total)}</p><p className="text-sm text-purple-950/65">{s.status === "batal" ? `Diterima ${formatRupiah(s.dibayar)}` : sisa ? `Kurang ${formatRupiah(sisa)}` : "Lunas"}</p></div>
                    <div className="order-1 text-right md:order-none md:text-left"><Label sewa={s} /></div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {(halaman > 1 || adaLagi) && (
        <div className="mt-4 flex items-center justify-between">
          {halaman > 1 ? <Link href={alamat({ hal: halaman - 1 })} className={tombolKedua}>Sebelumnya</Link> : <span />}
          {adaLagi && <Link href={alamat({ hal: halaman + 1 })} className={tombolKedua}>Berikutnya</Link>}
        </div>
      )}
    </>
  );
}

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Grafik from "@/components/admin/Grafik";
import { KeteranganKas, Label, Nominal, PilihBulan, alasan, kartu } from "@/components/admin/Bagian";
import { TombolSewa } from "@/components/admin/Formulir";
import { ambilRingkasan } from "@/lib/admin/data";
import { hariIni, isBulan, namaBulan } from "@/lib/admin/umum";
import { formatRupiah } from "@/lib/pricing";

export default async function Ringkasan({ searchParams }: PageProps<"/admin">) {
  const { bulan: pilih } = await searchParams;
  const bulan = isBulan(pilih) ? pilih : hariIni().slice(0, 7);
  const d = await ambilRingkasan(bulan);
  const ini = d.grafik[5];
  const bersih = ini.masuk - ini.keluar;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl font-bold">Ringkasan</h1>
        <div className="flex flex-wrap gap-2"><PilihBulan bulan={bulan} alamat="/admin" /><TombolSewa gaya="inline-flex h-[46px] cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-4 text-sm font-semibold text-white hover:bg-purple-700" /></div>
      </div>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-between gap-8 rounded-2xl bg-purple-950 p-6 text-white">
          <div>
            <p className="text-purple-200">Uang bersih {namaBulan(bulan)}</p>
            <p className="mt-1 text-[clamp(2.25rem,10vw,3.25rem)] font-semibold leading-tight tracking-tight">{bersih < 0 && "−"}{formatRupiah(Math.abs(bersih))}</p>
          </div>
          <dl className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
            <div><dt className="text-sm text-purple-200">Uang masuk</dt><dd className="mt-0.5 text-lg font-semibold">{formatRupiah(ini.masuk)}</dd></div>
            <div><dt className="text-sm text-purple-200">Uang keluar</dt><dd className="mt-0.5 text-lg font-semibold">{formatRupiah(ini.keluar)}</dd></div>
          </dl>
        </div>
        <dl className={`${kartu} divide-y divide-purple-100 px-5`}>
          {([
            ["Penyewa bulan ini", `${d.penyewa} orang`, `${d.unit} laptop`, "/admin/sewa"],
            ["Laptop sedang keluar", `${d.unit_keluar} unit`, "sekarang", "/admin/sewa?status=disewa"],
            ["Belum dibayar penyewa", formatRupiah(d.piutang), `${d.jumlah_piutang} sewa`, "/admin/sewa?status=belumlunas"],
          ] as const).map(([l, n, k, href]) => (
            <Link key={l} href={href} className="group flex items-center justify-between gap-3 py-4">
              <div className="min-w-0"><dt className="text-sm text-purple-950/65">{l}</dt><dd className="mt-0.5 text-xl font-semibold">{n} <span className="text-sm font-normal text-purple-950/60">{k}</span></dd></div>
              <ChevronRight className="h-5 w-5 shrink-0 text-purple-300 group-hover:text-purple-600" />
            </Link>
          ))}
        </dl>
      </section>

      <section className={`${kartu} mt-4`}>
        <h2 className="px-5 pb-1 pt-5 font-heading text-lg font-bold">Perlu diurus{d.urus.length > 0 && ` (${d.urus.length})`}</h2>
        {d.urus.length === 0 ? <p className="px-5 pb-5 pt-1 text-purple-950/65">Tidak ada yang perlu diurus sekarang.</p> : (
          <ul className="divide-y divide-purple-100 px-5">
            {d.urus.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/sewa/${s.id}`} className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{s.nama} <span className="font-normal text-purple-950/60">· {s.jumlah} laptop</span></p><p className="text-sm text-purple-950/70">{alasan(s)}</p></div>
                  <Label sewa={s} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className={`${kartu} p-5`}><Grafik data={d.grafik} /></section>
        <section className={`${kartu} px-5 pb-2 pt-5`}>
          <div className="flex items-baseline justify-between"><h2 className="font-heading text-lg font-bold">Uang terakhir</h2><Link href="/admin/kas" className="py-1 text-sm font-semibold text-purple-700 hover:underline">Lihat semua</Link></div>
          {d.terakhir.length === 0 ? <p className="pb-4 pt-2 text-purple-950/65">Belum ada catatan uang.</p> : (
            <ul className="mt-1 divide-y divide-purple-100">{d.terakhir.map((k) => <li key={k.id} className="flex items-center gap-3 py-3"><KeteranganKas kas={k} /><Nominal kas={k} /></li>)}</ul>
          )}
        </section>
      </div>
    </>
  );
}

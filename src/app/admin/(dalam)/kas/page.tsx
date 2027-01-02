import { Download } from "lucide-react";
import { KeteranganKas, Nominal, PilihBulan, kartu } from "@/components/admin/Bagian";
import { TombolHapus, TombolKas } from "@/components/admin/Formulir";
import { tombolKedua } from "@/components/admin/gaya";
import { ambilKas } from "@/lib/admin/data";
import { hariIni, isBulan, namaBulan } from "@/lib/admin/umum";
import { formatRupiah } from "@/lib/pricing";

export default async function Keuangan({ searchParams }: PageProps<"/admin/kas">) {
  const { bulan: pilih } = await searchParams;
  const bulan = isBulan(pilih) ? pilih : hariIni().slice(0, 7);
  const kas = await ambilKas(bulan);
  const kelompok = (["masuk", "keluar"] as const).map((jenis) => {
    const per = new Map<string, number>();
    for (const k of kas) if (k.jenis === jenis) per.set(k.kategori, (per.get(k.kategori) ?? 0) + k.nominal);
    const baris = [...per].sort((a, b) => b[1] - a[1]);
    return { jenis, baris, total: baris.reduce((n, [, v]) => n + v, 0) };
  });
  const bersih = kelompok[0].total - kelompok[1].total;
  return (
    <>
      <div className="flex items-center justify-between gap-3"><h1 className="font-heading text-3xl font-bold">Keuangan</h1><TombolKas /></div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <PilihBulan bulan={bulan} alamat="/admin/kas" />
        <a href={`/admin/unduh?bulan=${bulan}`} className={`${tombolKedua} h-[46px]! px-4! text-sm`}><Download className="h-4 w-4" /> Unduh rekap Excel</a>
      </div>
      <section className={`${kartu} mt-4 grid md:grid-cols-2 md:divide-x md:divide-purple-100`}>
        {kelompok.map(({ jenis, baris, total }) => (
          <div key={jenis} className="p-5 not-last:border-b not-last:border-purple-100 md:not-last:border-b-0">
            <p className="text-sm text-purple-950/65">Uang {jenis}</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight">{formatRupiah(total)}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {baris.map(([k, n]) => (
                <li key={k} className="text-sm">
                  <div className="flex justify-between gap-3"><span>{k}</span><span className="font-semibold tabular-nums">{formatRupiah(n)}</span></div>
                  <div className={`mt-1.5 h-1.5 rounded-full ${jenis === "masuk" ? "bg-purple-600" : "bg-[#e0662a]"}`} style={{ width: `${(n / baris[0][1]) * 100}%` }} />
                </li>
              ))}
              {baris.length === 0 && <li className="text-purple-950/65">Belum ada catatan.</li>}
            </ul>
          </div>
        ))}
        <p className="flex justify-between gap-3 border-t border-purple-100 px-5 py-4 font-semibold md:col-span-2"><span>Uang bersih</span><span className="tabular-nums">{bersih < 0 && "−"}{formatRupiah(Math.abs(bersih))}</span></p>
      </section>
      <section className={`${kartu} mt-4 px-5 pb-2 pt-5`}>
        <h2 className="font-heading text-lg font-bold">Catatan {namaBulan(bulan)}</h2>
        {kas.length === 0 ? <p className="pb-4 pt-1 text-purple-950/65">Belum ada uang masuk atau keluar di bulan ini.</p> : (
          <ul className="divide-y divide-purple-100">{kas.map((k) => <li key={k.id} className="flex items-center gap-2 py-2.5"><KeteranganKas kas={k} /><Nominal kas={k} /><TombolHapus id={k.id} jenis="kas" nama={`${k.kategori} ${formatRupiah(k.nominal)}`} /></li>)}</ul>
        )}
      </section>
    </>
  );
}

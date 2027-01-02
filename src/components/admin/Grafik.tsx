"use client";

import { useState } from "react";
import { bulanPendek, namaBulan, ringkas } from "@/lib/admin/umum";
import { formatRupiah } from "@/lib/pricing";

interface Titik { bulan: string; masuk: number; keluar: number }

const skalaAtas = (maks: number) => {
  if (maks <= 0) return 1_000_000;
  const dasar = 10 ** Math.floor(Math.log10(maks));
  return [1, 2, 3, 4, 6, 8, 10].map((n) => n * dasar).find((n) => n >= maks)!;
};

export default function Grafik({ data }: { data: Titik[] }) {
  const [aktif, setAktif] = useState<number | null>(null);
  const atas = skalaAtas(Math.max(...data.map((d) => Math.max(d.masuk, d.keluar))));
  const batang = (n: number, warna: string) => (
    <span className={`w-full max-w-5 rounded-t-[4px] ${warna}`} style={{ height: n ? `max(3px, ${(n / atas) * 100}%)` : 0 }} />
  );
  return (
    <figure>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="font-heading text-lg font-bold">Uang 6 bulan terakhir</h2>
        <span className="flex gap-4 text-sm text-purple-950/70">
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] bg-purple-600" />Masuk</span>
          <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-[3px] bg-[#e0662a]" />Keluar</span>
        </span>
      </figcaption>
      <div className="mt-6 flex gap-2">
        <div className="relative h-48 w-12 shrink-0 text-right text-xs tabular-nums text-purple-950/60" aria-hidden>
          {[atas, atas / 2, 0].map((n, i) => <span key={n} className="absolute right-1 -translate-y-1/2" style={{ top: `${i * 50}%` }}>{ringkas(n)}</span>)}
        </div>
        <div className="relative flex h-48 min-w-0 flex-1" onPointerLeave={() => setAktif(null)}>
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden>
            <i className="h-px bg-purple-100" /><i className="h-px bg-purple-100" /><i className="h-px bg-purple-200" />
          </div>
          {data.map((d, i) => (
            <button
              key={d.bulan} type="button"
              aria-label={`${namaBulan(d.bulan)}: masuk ${formatRupiah(d.masuk)}, keluar ${formatRupiah(d.keluar)}`}
              onPointerEnter={() => setAktif(i)} onFocus={() => setAktif(i)} onBlur={() => setAktif(null)}
              className={`relative flex h-full min-w-0 flex-1 items-end justify-center gap-0.5 rounded-t-lg px-1 focus-visible:outline-2 focus-visible:outline-purple-600 sm:px-3 ${aktif === i ? "bg-purple-600/5" : ""}`}
            >
              {batang(d.masuk, "bg-purple-600")}
              {batang(d.keluar, "bg-[#e0662a]")}
              <span aria-hidden className={`absolute top-full mt-2 text-xs ${i === data.length - 1 ? "font-bold text-purple-950" : "text-purple-950/60"}`}>{bulanPendek(d.bulan)}</span>
            </button>
          ))}
          {aktif !== null && (
            <div
              className="pointer-events-none absolute -top-2 z-10 w-44 rounded-xl border border-purple-100 bg-white p-3 text-sm shadow-lg"
              style={aktif < 3 ? { left: `${((aktif + 1) / 6) * 100}%` } : { right: `${((6 - aktif) / 6) * 100}%` }}
            >
              <p className="text-xs text-purple-950/60">{namaBulan(data[aktif].bulan)}</p>
              {([["Masuk", data[aktif].masuk, "bg-purple-600"], ["Keluar", data[aktif].keluar, "bg-[#e0662a]"]] as const).map(([l, n, w]) => (
                <p key={l} className="mt-1 flex items-center gap-2"><i className={`h-0.5 w-3 ${w}`} /><b className="tabular-nums">{formatRupiah(n)}</b><span className="text-xs text-purple-950/60">{l}</span></p>
              ))}
            </div>
          )}
        </div>
      </div>
      <details className="mt-10 text-sm">
        <summary className="cursor-pointer font-semibold text-purple-700">Lihat angkanya</summary>
        <table className="mt-2 w-full text-right tabular-nums">
          <thead className="text-xs text-purple-950/60"><tr><th className="py-1.5 text-left font-medium">Bulan</th><th className="font-medium">Masuk</th><th className="font-medium">Keluar</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.bulan} className="border-t border-purple-100"><td className="py-2 text-left">{namaBulan(d.bulan)}</td><td>{formatRupiah(d.masuk)}</td><td>{formatRupiah(d.keluar)}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}

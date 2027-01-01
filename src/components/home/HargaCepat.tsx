"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { DURASI_OPTIONS, KATEGORI_INFO, formatRupiah, hitungHarga } from "@/lib/pricing";

export default function HargaCepat() {
  const [durasi, setDurasi] = useState(3);
  const total = hitungHarga("starter", durasi);
  const hemat = (KATEGORI_INFO.starter.hargaPerHari ?? 0) * durasi - total;

  return (
    <div className="rounded-2xl bg-white p-5 text-purple-950 shadow-2xl shadow-purple-950/30 sm:p-6">
      <p className="font-semibold" id="label-durasi">Mau sewa berapa hari?</p>
      <div role="group" aria-labelledby="label-durasi" className="mt-3 grid grid-cols-6 gap-1.5">
        {DURASI_OPTIONS.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={durasi === d}
            aria-label={`${d} hari`}
            onClick={() => setDurasi(d)}
            className={`h-12 cursor-pointer rounded-xl text-lg font-semibold transition-colors ${
              durasi === d ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-900 hover:bg-purple-100"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-end justify-between gap-3" aria-live="polite">
        <div>
          <p className="text-sm text-purple-900/70">{KATEGORI_INFO.starter.label}, {durasi} hari</p>
          <p key={total} className="harga-masuk font-heading text-4xl font-bold tabular-nums">{formatRupiah(total)}</p>
        </div>
        {hemat > 0 && (
          <p className="mb-1 rounded-lg bg-yellow-300 px-2.5 py-1 text-sm font-semibold text-purple-950">
            Hemat {formatRupiah(hemat)}
          </p>
        )}
      </div>
      <Link
        href={`/booking?paket=starter&durasi=${durasi}`}
        className="mt-5 flex h-13 items-center justify-center gap-2 rounded-xl bg-purple-950 font-semibold text-white transition-colors hover:bg-purple-800"
      >
        Booking {durasi} hari <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

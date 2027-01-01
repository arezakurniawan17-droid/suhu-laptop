"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export default function GaleriTestimoni({ gambar }: { gambar: string[] }) {
  const baris = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [aktif, setAktif] = useState(0);

  const geser = (arah: number) => baris.current?.scrollBy({ left: arah * 480, behavior: "smooth" });
  const pindah = (arah: number) => setAktif((a) => (a + arah + gambar.length) % gambar.length);
  const tombol =
    "grid h-12 w-12 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-purple-950 transition-colors hover:bg-yellow-300";

  return (
    <>
      <div
        ref={baris}
        className="mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:px-[max(1.5rem,calc((100vw-72rem)/2))]"
      >
        {gambar.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Buka testimoni ${i + 1}`}
            onClick={() => {
              setAktif(i);
              dialog.current?.showModal();
            }}
            className="relative aspect-[9/16] w-56 shrink-0 cursor-pointer snap-center overflow-hidden rounded-2xl bg-purple-900 sm:w-64"
          >
            <Image
              src={src}
              alt={`Testimoni penyewa Teman Laptop ${i + 1}`}
              fill
              sizes="256px"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </button>
        ))}
      </div>
      <div className="mx-auto mt-4 hidden max-w-[75rem] gap-3 px-6 md:flex">
        <button type="button" aria-label="Geser ke kiri" onClick={() => geser(-1)} className={tombol}><ChevronLeft /></button>
        <button type="button" aria-label="Geser ke kanan" onClick={() => geser(1)} className={tombol}><ChevronRight /></button>
      </div>

      <dialog
        ref={dialog}
        aria-label="Testimoni"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") pindah(-1);
          if (e.key === "ArrowRight") pindah(1);
        }}
        className="m-auto bg-transparent backdrop:bg-purple-950/90"
      >
        <div className="relative aspect-[9/16] h-[min(78dvh,160vw)] overflow-hidden rounded-2xl bg-purple-950">
          <Image src={gambar[aktif]} alt={`Testimoni penyewa Teman Laptop ${aktif + 1}`} fill sizes="90vw" className="object-contain" />
        </div>
        <div className="mt-3 flex justify-center gap-3">
          <button type="button" aria-label="Sebelumnya" onClick={() => pindah(-1)} className={tombol}><ChevronLeft /></button>
          <button type="button" aria-label="Tutup" onClick={() => dialog.current?.close()} className={tombol}><X /></button>
          <button type="button" aria-label="Berikutnya" onClick={() => pindah(1)} className={tombol}><ChevronRight /></button>
        </div>
      </dialog>
    </>
  );
}

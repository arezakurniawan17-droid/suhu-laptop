"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { TESTIMONI } from "@/lib/testimoni";

const TOMBOL =
  "grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-white text-purple-950 transition-colors hover:bg-yellow-300";

export default function SlideTestimoni() {
  const baris = useRef<HTMLUListElement>(null);
  const disentuh = useRef(false);
  const [jeda, setJeda] = useState(false);

  const geser = useCallback((arah: 1 | -1) => {
    const el = baris.current;
    const kartu = el?.firstElementChild;
    if (!el || !kartu) return;
    const langkah = kartu.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    const ujung = el.scrollWidth - el.clientWidth;
    const tujuan =
      arah === 1 && el.scrollLeft >= ujung - 8 ? 0 : arah === -1 && el.scrollLeft <= 8 ? ujung : el.scrollLeft + arah * langkah;
    const halus = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: tujuan, behavior: halus ? "smooth" : "auto" });
  }, []);

  useEffect(() => {
    const el = baris.current;
    if (!el || jeda || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let terlihat = false;
    const pengamat = new IntersectionObserver(([e]) => (terlihat = e.isIntersecting), { threshold: 0.4 });
    pengamat.observe(el);
    const timer = setInterval(() => {
      if (terlihat && !disentuh.current && !document.hidden) geser(1);
    }, 4000);
    return () => {
      clearInterval(timer);
      pengamat.disconnect();
    };
  }, [jeda, geser]);

  const tahan = () => (disentuh.current = true);
  const lepas = () => (disentuh.current = false);

  return (
    <>
      <ul
        ref={baris}
        tabIndex={0}
        aria-label="Foto penyewa, geser untuk melihat lainnya"
        onMouseEnter={tahan}
        onMouseLeave={lepas}
        onFocus={tahan}
        onBlur={lepas}
        onTouchStart={tahan}
        onTouchEnd={lepas}
        onTouchCancel={lepas}
        className="mt-12 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 [scrollbar-width:none] sm:scroll-px-[max(1.5rem,calc((100vw-72rem)/2))] sm:px-[max(1.5rem,calc((100vw-72rem)/2))]"
      >
        {TESTIMONI.map((t) => (
          <li key={t.src} className="w-[80vw] max-w-[25rem] shrink-0 snap-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-purple-900">
              <Image src={t.src} alt={t.alt} fill sizes="(min-width: 500px) 25rem, 80vw" className="object-cover" style={{ objectPosition: t.posisi }} />
            </div>
            <p className="mt-5 font-heading text-2xl font-bold">{t.judul}</p>
            <p className="mt-1 text-lg text-purple-200">{t.cerita}</p>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-8 flex max-w-[75rem] gap-3 px-4 sm:px-6">
        <button type="button" aria-label="Testimoni sebelumnya" onClick={() => geser(-1)} className={TOMBOL}><ChevronLeft /></button>
        <button type="button" aria-label="Testimoni berikutnya" onClick={() => geser(1)} className={TOMBOL}><ChevronRight /></button>
        <button type="button" aria-label={jeda ? "Jalankan geser otomatis" : "Jeda geser otomatis"} onClick={() => setJeda(!jeda)} className={`${TOMBOL} motion-reduce:hidden`}>
          {jeda ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
        </button>
      </div>
    </>
  );
}

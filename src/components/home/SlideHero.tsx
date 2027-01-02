"use client";

import Image from "next/image";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { TESTIMONI } from "@/lib/testimoni";

const SLIDE = TESTIMONI.slice(0, 5);

export default function SlideHero() {
  const [aktif, setAktif] = useState(0);
  const [jeda, setJeda] = useState(false);

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label="Foto penyewa Teman Laptop"
      className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-purple-800 lg:aspect-auto lg:h-[min(76svh,660px)]"
    >
      {SLIDE.map((t, i) => (
        <figure
          key={t.src}
          aria-hidden={i !== aktif}
          className={`absolute inset-0 transition-opacity duration-700 ${i === aktif ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={t.src}
            alt={t.alt}
            fill
            preload={i === 0}
            loading={i === 0 ? undefined : "lazy"}
            sizes="(min-width: 1024px) 40rem, 100vw"
            className="object-cover"
            style={{ objectPosition: t.posisi }}
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-purple-950 py-4 pl-5 pr-20">
            <p className="font-heading text-xl font-bold">{t.judul}</p>
            <p className="text-white/90">{t.cerita}</p>
          </figcaption>
        </figure>
      ))}

      <div className="absolute left-4 right-28 top-1 flex gap-1.5">
        {SLIDE.map((t, i) => (
          <button
            key={t.src}
            type="button"
            aria-label={`Lihat ${t.judul}`}
            aria-current={i === aktif}
            onClick={() => setAktif(i)}
            className="h-8 flex-1 cursor-pointer"
          >
            <span className="block h-1.5 overflow-hidden rounded-full bg-purple-950/60">
              {i < aktif && <span className="block h-full bg-white" />}
              {i === aktif && (
                <span
                  className="slide-jalan block h-full origin-left bg-white"
                  style={{ animationPlayState: jeda ? "paused" : "running" }}
                  onAnimationEnd={() => setAktif((aktif + 1) % SLIDE.length)}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        aria-label={jeda ? "Jalankan slide" : "Jeda slide"}
        onClick={() => setJeda(!jeda)}
        className="absolute bottom-4 right-4 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-purple-950 transition-colors hover:bg-yellow-300 motion-reduce:hidden"
      >
        {jeda ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
      </button>
    </div>
  );
}

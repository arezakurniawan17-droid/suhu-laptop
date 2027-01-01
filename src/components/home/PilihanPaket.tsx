"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { KATEGORI_INFO, KATEGORI_LIST, WA_NUMBER, formatRupiah } from "@/lib/pricing";
import type { Kategori } from "@/lib/pricing";

const KEBUTUHAN: { label: string; paket: Kategori }[] = [
  { label: "Tugas & skripsi", paket: "starter" },
  { label: "Kerja kantor", paket: "starter" },
  { label: "Zoom & presentasi", paket: "starter" },
  { label: "Gaming", paket: "pro" },
  { label: "Edit video & 3D", paket: "pro" },
  { label: "Aplikasi macOS", paket: "macbook" },
];

const FOTO: Record<Kategori, { src: string; alt: string }> = {
  starter: { src: "/foto/laptop-windows.jpg", alt: "Laptop Windows di atas meja kayu" },
  pro: { src: "/foto/laptop-gaming.jpg", alt: "Laptop gaming Lenovo Legion dengan keyboard menyala" },
  macbook: { src: "/foto/laptop-macbook.jpg", alt: "MacBook dengan logo Apple" },
};

export default function PilihanPaket() {
  const [kebutuhan, setKebutuhan] = useState<string | null>(null);
  const cocok = KEBUTUHAN.find((k) => k.label === kebutuhan)?.paket;

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Pilih kebutuhan">
        {KEBUTUHAN.map((k) => (
          <button
            key={k.label}
            type="button"
            aria-pressed={kebutuhan === k.label}
            onClick={() => setKebutuhan(kebutuhan === k.label ? null : k.label)}
            className={`h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${
              kebutuhan === k.label
                ? "border-purple-600 bg-purple-600 text-white"
                : "border-purple-200 bg-white text-purple-950 hover:border-purple-600"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>
      <p className="mt-4 min-h-6 text-purple-900/80" aria-live="polite">
        {cocok && (
          <>
            Cocoknya <strong>{KATEGORI_INFO[cocok].label}</strong>
            {KATEGORI_INFO[cocok].tersedia ? ", dan unitnya siap disewa." : ", tapi sekarang sedang full rent."}
          </>
        )}
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {KATEGORI_LIST.map((id) => {
          const info = KATEGORI_INFO[id];
          return (
            <article
              key={id}
              className={`group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 transition-all duration-300 ${
                cocok === id ? "ring-4 ring-purple-600" : "ring-purple-200"
              } ${cocok && cocok !== id ? "opacity-50" : ""}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={FOTO[id].src}
                  alt={FOTO[id].alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className={`absolute left-4 top-4 rounded-full px-3 py-1 text-sm font-semibold ${
                    info.tersedia ? "bg-yellow-300 text-purple-950" : "bg-purple-950 text-white"
                  }`}
                >
                  {info.tersedia ? info.badge : "Full Rent"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-heading text-2xl font-bold">{info.label}</h3>
                <p className="mt-1 text-purple-900/80">{info.tagline}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {[info.spek, ...info.cocokUntuk].map((t) => (
                    <li key={t} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" /> {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  {info.hargaPerHari !== null ? (
                    <>
                      <p className="font-heading text-3xl font-bold tabular-nums">
                        {formatRupiah(info.hargaPerHari)}
                        <span className="font-sans text-base font-normal text-purple-900/70"> /hari</span>
                      </p>
                      {info.hargaPromo3Hari !== null && (
                        <p className="text-sm text-purple-900/70">3 hari cuma {formatRupiah(info.hargaPromo3Hari)}</p>
                      )}
                    </>
                  ) : (
                    <p className="font-semibold">Tanya harga ke admin</p>
                  )}
                  {info.tersedia ? (
                    <Link
                      href={`/booking?paket=${id}`}
                      className="mt-5 flex h-12 items-center justify-center rounded-xl bg-purple-600 font-semibold text-white transition-colors hover:bg-purple-700"
                    >
                      Sewa {info.label}
                    </Link>
                  ) : (
                    <a
                      href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo Admin Teman Laptop, tolong kabari saya kalau ${info.label} sudah bisa disewa.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 flex h-12 items-center justify-center rounded-xl border border-purple-300 font-semibold text-purple-950 transition-colors hover:bg-purple-50"
                    >
                      Kabari saya kalau ada
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-purple-900/70">Foto hanya ilustrasi. Merk dan model laptop menyesuaikan unit yang tersedia.</p>
    </>
  );
}

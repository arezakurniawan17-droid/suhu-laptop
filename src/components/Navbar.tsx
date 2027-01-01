"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { WA_NUMBER } from "@/lib/pricing";

const LINKS = [
  { href: "/#paket", label: "Paket & harga" },
  { href: "/#cara-sewa", label: "Cara sewa" },
  { href: "/#testimoni", label: "Testimoni" },
  { href: "/#lokasi", label: "Lokasi" },
  { href: "/#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-purple-100 bg-white text-purple-950">
      <div className="mx-auto flex h-16 max-w-[75rem] items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo-teman.jpg" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" loading="eager" />
          <span className="font-heading text-xl font-bold tracking-tight">Teman Laptop</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm font-medium md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-purple-600">{l.label}</Link>
          ))}
          <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-purple-600">
            WA admin
          </a>
          <Link href="/booking" className="flex h-10 items-center rounded-xl bg-purple-600 px-5 font-semibold text-white transition-colors hover:bg-purple-700">
            Sewa sekarang
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-xl hover:bg-purple-50 md:hidden"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-purple-100 px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="flex h-12 items-center text-lg font-medium">{l.label}</Link>
          ))}
          <a href={`https://wa.me/${WA_NUMBER}`} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center text-lg font-medium">
            WA admin
          </a>
          <Link href="/booking" className="mt-2 flex h-12 items-center justify-center rounded-xl bg-purple-600 font-semibold text-white">
            Sewa sekarang
          </Link>
        </div>
      )}
    </nav>
  );
}

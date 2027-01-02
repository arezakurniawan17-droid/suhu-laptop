"use client";

import { tombolUtama } from "@/components/admin/gaya";

export default function Gagal() {
  return (
    <div className="mx-auto max-w-sm py-20 text-center">
      <h1 className="font-heading text-2xl font-bold">Data belum bisa dibuka</h1>
      <p className="mb-6 mt-2 text-purple-950/70">Databasenya sedang tidak bisa dihubungi. Datanya tetap aman, coba muat ulang sebentar lagi.</p>
      <button onClick={() => location.reload()} className={tombolUtama}>Muat ulang</button>
    </div>
  );
}

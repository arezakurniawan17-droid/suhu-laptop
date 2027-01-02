"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { gayaInput, tombolUtama } from "./gaya";
import type { Hasil } from "@/lib/admin/umum";

export function Kolom({ label, children, ket }: { label: string; children: ReactNode; ket?: string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-semibold text-purple-950">{label}</span>
      {children}
      {ket && <span className="text-xs text-purple-950/60">{ket}</span>}
    </label>
  );
}

/** Kolom rupiah dengan titik ribuan. Server hanya membaca angkanya. */
export function InputRupiah({ name, nilai, onNilai, label }: { name: string; nilai: number; onNilai: (n: number) => void; label: string }) {
  return (
    <span className="relative block">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-950/60">Rp</span>
      <input
        name={name}
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        value={nilai ? nilai.toLocaleString("id-ID") : ""}
        onChange={(e) => onNilai(Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
        placeholder="0"
        className={`${gayaInput} pl-10 tabular-nums`}
      />
    </span>
  );
}

export function PilihanTombol({ name, pilihan, nilai, onNilai }: { name: string; pilihan: [string, string][]; nilai: string; onNilai: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {pilihan.map(([id, label]) => (
        <label
          key={id}
          className="flex h-11 cursor-pointer items-center rounded-xl border border-purple-200 px-4 text-sm font-semibold text-purple-900 transition-colors hover:bg-purple-50 has-checked:border-purple-600 has-checked:bg-purple-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple-600"
        >
          <input type="radio" name={name} value={id} checked={nilai === id} onChange={() => onNilai(id)} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  );
}

function Isi({ aksi, simpan, tutup, children }: {
  aksi: (h: Hasil, f: FormData) => Promise<Hasil>; simpan: string; tutup: () => void; children: ReactNode;
}) {
  const [hasil, kirim, sedang] = useActionState(aksi, null);
  useEffect(() => {
    if (hasil?.ok) tutup();
  }, [hasil, tutup]);
  return (
    // onSubmit dipakai alih-alih prop action, supaya isian tidak terhapus saat ada yang salah.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(() => kirim(f));
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">{children}</div>
      <div className="border-t border-purple-100 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {hasil?.error && <p role="alert" className="mb-3 text-sm font-medium text-red-700">{hasil.error}</p>}
        <button disabled={sedang} className={`${tombolUtama} w-full`}>{sedang ? "Menyimpan…" : simpan}</button>
      </div>
    </form>
  );
}

/** Tombol yang membuka formulir: dari bawah di HP, di tengah layar di laptop. */
export default function Lembar({ pemicu, gaya, judul, simpan, aksi, children }: {
  pemicu: ReactNode; gaya: string; judul: string; simpan: string;
  aksi: (h: Hasil, f: FormData) => Promise<Hasil>; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [buka, setBuka] = useState(0);
  const [tutup] = useState(() => () => dialog.current?.close());
  return (
    <>
      <button type="button" className={gaya} onClick={() => { setBuka((n) => n + 1); dialog.current?.showModal(); }}>{pemicu}</button>
      <dialog
        ref={dialog}
        aria-label={judul}
        className="m-0 mt-auto h-fit max-h-[92dvh] w-full max-w-none flex-col rounded-t-3xl bg-white p-0 text-left text-purple-950 backdrop:bg-purple-950/50 open:flex sm:m-auto sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-purple-100 py-3 pl-5 pr-3">
          <h2 className="font-heading text-xl font-bold">{judul}</h2>
          <button type="button" onClick={tutup} aria-label="Tutup" className="grid h-11 w-11 cursor-pointer place-items-center rounded-xl hover:bg-purple-50">
            <X className="h-5 w-5" />
          </button>
        </div>
        {buka > 0 && <Isi key={buka} aksi={aksi} simpan={simpan} tutup={tutup}>{children}</Isi>}
      </dialog>
    </>
  );
}

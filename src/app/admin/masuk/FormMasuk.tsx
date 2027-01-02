"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { gayaInput, tombolUtama } from "@/components/admin/gaya";
import { Kolom } from "@/components/admin/Lembar";
import { masuk } from "../aksi";

export default function FormMasuk() {
  const [hasil, kirim, sedang] = useActionState(masuk, null);
  const [username, setUsername] = useState("");
  const [lihat, setLihat] = useState(false);
  return (
    <form action={kirim} className="flex flex-col gap-4">
      <Kolom label="Username">
        <input name="username" required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className={gayaInput} />
      </Kolom>
      <div className="relative">
        <Kolom label="Password">
          <input name="password" required type={lihat ? "text" : "password"} autoComplete="current-password" className={`${gayaInput} pr-12`} />
        </Kolom>
        <button type="button" onClick={() => setLihat(!lihat)} aria-label={lihat ? "Sembunyikan password" : "Lihat password"} className="absolute bottom-0.5 right-0.5 grid h-11 w-11 cursor-pointer place-items-center text-purple-950/60">
          {lihat ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {hasil?.error && <p role="alert" className="text-sm font-medium text-red-700">{hasil.error}</p>}
      <button disabled={sedang} className={`${tombolUtama} mt-1`}>{sedang ? "Memeriksa…" : "Masuk"}</button>
    </form>
  );
}

import Image from "next/image";
import { redirect } from "next/navigation";
import FormMasuk from "./FormMasuk";
import { pengaturanKurang, sudahMasuk } from "@/lib/admin/sesi";

export const dynamic = "force-dynamic";

export default async function HalamanMasuk() {
  if (await sudahMasuk()) redirect("/admin");
  const kurang = pengaturanKurang();
  return (
    <main className="grid min-h-dvh place-items-center bg-purple-950 px-4 py-10 text-purple-950">
      <div className="w-full max-w-sm rounded-3xl bg-white p-7">
        <Image src="/ikon-teman.png" alt="" width={52} height={52} className="rounded-full" priority />
        <h1 className="mt-5 font-heading text-2xl font-bold">Dashboard Teman Laptop</h1>
        {kurang.length > 0 ? (
          <>
            <p className="mt-2 text-purple-950/70">Dashboard belum siap dipakai. Yang masih perlu diisi di Vercel:</p>
            <ul className="mt-4 flex flex-col gap-2">{kurang.map((k) => <li key={k} className="break-words rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900">{k}</li>)}</ul>
          </>
        ) : (
          <>
            <p className="mb-6 mt-1.5 text-purple-950/70">Masuk untuk melihat data sewa dan keuangan.</p>
            <FormMasuk />
          </>
        )}
      </div>
    </main>
  );
}

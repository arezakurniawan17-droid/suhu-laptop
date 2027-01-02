import Image from "next/image";
import Link from "next/link";
import Navigasi from "@/components/admin/Navigasi";
import { wajibMasuk } from "@/lib/admin/sesi";

export default async function LayoutDashboard({ children }: { children: React.ReactNode }) {
  await wajibMasuk();
  return (
    <div className="min-h-dvh bg-[#faf9fd] text-purple-950 lg:flex">
      <Navigasi logo={
        <Link href="/admin" className="flex items-center gap-2.5 font-heading text-lg font-bold">
          <Image src="/ikon-teman.png" alt="" width={36} height={36} className="rounded-full" />Teman Laptop
        </Link>
      } />
      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-9">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

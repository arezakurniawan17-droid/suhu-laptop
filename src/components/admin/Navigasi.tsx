"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, Laptop, LogOut, Wallet } from "lucide-react";
import { keluarAkun } from "@/app/admin/aksi";

const MENU = [
  ["/admin", "Ringkasan", ChartNoAxesColumn],
  ["/admin/sewa", "Sewa", Laptop],
  ["/admin/kas", "Keuangan", Wallet],
] as const;

export default function Navigasi({ logo }: { logo: React.ReactNode }) {
  const jalur = usePathname();
  const aktif = (href: string) => (href === "/admin" ? jalur === href : jalur.startsWith(href));
  const keluar = (
    <form action={keluarAkun}>
      <button aria-label="Keluar" className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-3 rounded-xl px-3 text-sm font-semibold text-purple-950/70 hover:bg-purple-50 hover:text-purple-950 lg:w-full lg:justify-start">
        <LogOut className="h-5 w-5" /><span className="hidden lg:inline">Keluar</span>
      </button>
    </form>
  );
  return (
    <>
      <header className="flex h-16 items-center justify-between border-b border-purple-100 bg-white px-4 lg:hidden">{logo}{keluar}</header>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-purple-100 bg-white p-4 lg:flex">
        <div className="px-2 pb-8 pt-2">{logo}</div>
        <nav aria-label="Menu dashboard" className="flex flex-1 flex-col gap-1">
          {MENU.map(([href, label, Ikon]) => (
            <Link key={href} href={href} aria-current={aktif(href) ? "page" : undefined} className="flex h-11 items-center gap-3 rounded-xl px-3 font-semibold text-purple-950/70 hover:bg-purple-50 aria-[current=page]:bg-purple-100 aria-[current=page]:text-purple-800">
              <Ikon className="h-5 w-5" />{label}
            </Link>
          ))}
        </nav>
        {keluar}
      </aside>
      <nav aria-label="Menu dashboard" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-purple-100 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {MENU.map(([href, label, Ikon]) => (
          <Link key={href} href={href} aria-current={aktif(href) ? "page" : undefined} className="flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-purple-950/60 aria-[current=page]:text-purple-700">
            <Ikon className="h-5 w-5" />{label}
          </Link>
        ))}
      </nav>
    </>
  );
}

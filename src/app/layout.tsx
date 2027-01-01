import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Teman Laptop | Sewa Laptop Lampung – Sewa Tanpa Ribet",
  description:
    "Sewa laptop di Bandar Lampung. Laptop Standar (i3 / i5) untuk siswa, mahasiswa, dan karyawan. Booking online, ambil sendiri di lokasi, mudah, tanpa ribet via WhatsApp. Harga mulai Rp149.000/hari.",
  keywords: "sewa laptop lampung, rental laptop bandar lampung, sewa laptop murah",
  icons: {
    icon: "/ikon-teman.png",
    apple: "/ikon-teman.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={`${figtree.variable} ${bricolage.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

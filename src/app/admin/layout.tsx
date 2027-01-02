import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard | Teman Laptop",
  description: "Khusus pengelola Teman Laptop.",
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return children;
}

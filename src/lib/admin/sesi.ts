import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { DB_AKTIF, sql } from "./db";

// Sesi: "<waktu kedaluwarsa>.<tanda tangan>". Kuncinya alamat database (rahasia server) dan
// password, jadi cookie tidak bisa dipalsukan dan mengganti password mengeluarkan semua perangkat.
const COOKIE = "tl_dashboard";
const UMUR_DETIK = 60 * 60 * 24 * 7;
const MAKS_GAGAL = 5;

const USERNAME = process.env.DASHBOARD_USERNAME?.trim();
const PASSWORD = process.env.DASHBOARD_PASSWORD;

/** Yang masih kurang sebelum dashboard bisa dipakai. Hanya nama pengaturannya, tidak pernah isinya. */
export function pengaturanKurang(): string[] {
  const kurang: string[] = [];
  if (!DB_AKTIF) kurang.push("Database");
  if (!USERNAME) kurang.push("DASHBOARD_USERNAME");
  if (!PASSWORD || PASSWORD.length < 8) kurang.push("DASHBOARD_PASSWORD (minimal 8 karakter)");
  return kurang;
}

function sama(a: string, b: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function tandaTangan(kedaluwarsa: string): string {
  return createHmac("sha256", process.env.DATABASE_URL || process.env.POSTGRES_URL || "")
    .update(JSON.stringify(["dashboard-v1", USERNAME, PASSWORD, kedaluwarsa]))
    .digest("base64url");
}

export async function sudahMasuk(): Promise<boolean> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || pengaturanKurang().length > 0) return false;
  const [kedaluwarsa, ttd, ...sisa] = token.split(".");
  if (!kedaluwarsa || !ttd || sisa.length > 0) return false;
  return sama(ttd, tandaTangan(kedaluwarsa)) && Number(kedaluwarsa) > Date.now();
}

/** Dipanggil di setiap halaman dan aksi dashboard. */
export async function wajibMasuk(): Promise<void> {
  if (!(await sudahMasuk())) redirect("/admin/masuk");
}

export async function cobaMasuk(username: string, password: string): Promise<"ok" | "salah" | "dikunci"> {
  if (pengaturanKurang().length > 0) return "salah";
  const ip = createHash("sha256")
    .update((await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "?")
    .digest("hex");
  // Percobaan dicatat dulu baru dihitung, supaya banyak percobaan serentak tetap terhitung.
  await sql("DELETE FROM login_gagal WHERE waktu < now() - interval '15 minutes'");
  await sql("INSERT INTO login_gagal (ip) VALUES ($1)", [ip]);
  const [{ n }] = await sql<{ n: number }>("SELECT count(*) AS n FROM login_gagal WHERE ip = $1", [ip]);
  if (n > MAKS_GAGAL) return "dikunci";

  const usernameCocok = sama(username.trim().toLowerCase(), USERNAME!.toLowerCase());
  const passwordCocok = sama(password, PASSWORD!);
  if (!usernameCocok || !passwordCocok) return "salah";

  await sql("DELETE FROM login_gagal WHERE ip = $1", [ip]);
  const kedaluwarsa = String(Date.now() + UMUR_DETIK * 1000);
  (await cookies()).set(COOKIE, `${kedaluwarsa}.${tandaTangan(kedaluwarsa)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: UMUR_DETIK,
    path: "/",
  });
  return "ok";
}

export async function keluar(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

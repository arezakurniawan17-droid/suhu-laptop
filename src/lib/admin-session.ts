import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

// Sesi admin: "<waktu kedaluwarsa>.<tanda tangan HMAC>". Kuncinya diturunkan dari
// rahasia server, jadi cookie tidak bisa dibuat orang yang hanya membaca kode ini.
// Mengganti ADMIN_PASSWORD otomatis membatalkan semua sesi lama.
export const SESSION_COOKIE = 'sl_admin_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7 // 7 hari

function samaAman(a: string, b: string): boolean {
  const hash = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(hash(a), hash(b))
}

function tandaTangan(kedaluwarsa: string): string | null {
  const rahasia = process.env.SUPABASE_SERVICE_ROLE_KEY
  const password = process.env.ADMIN_PASSWORD
  if (!rahasia || !password) return null
  return createHmac('sha256', rahasia)
    .update(JSON.stringify(['admin-session-v1', password, kedaluwarsa]))
    .digest('base64url')
}

export function cekLogin(email: unknown, password: unknown): boolean {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return false
  if (typeof email !== 'string' || typeof password !== 'string') return false
  const emailCocok = samaAman(email, ADMIN_EMAIL)
  const passwordCocok = samaAman(password, ADMIN_PASSWORD)
  return emailCocok && passwordCocok
}

export function buatSesi(): string | null {
  const kedaluwarsa = String(Date.now() + SESSION_MAX_AGE * 1000)
  const ttd = tandaTangan(kedaluwarsa)
  return ttd && `${kedaluwarsa}.${ttd}`
}

export function sesiValid(token: string | undefined): boolean {
  const [kedaluwarsa, ttd, ...sisa] = token?.split('.') ?? []
  if (!kedaluwarsa || !ttd || sisa.length > 0) return false
  const seharusnya = tandaTangan(kedaluwarsa)
  return seharusnya !== null && samaAman(ttd, seharusnya) && Number(kedaluwarsa) > Date.now()
}

export async function isAdmin(): Promise<boolean> {
  return sesiValid((await cookies()).get(SESSION_COOKIE)?.value)
}

export async function wajibAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/login')
}

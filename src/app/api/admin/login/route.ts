import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { SESSION_COOKIE, SESSION_MAX_AGE, buatSesi, cekLogin } from '@/lib/admin-session'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const sesi = cekLogin(body?.email, body?.password) ? buatSesi() : null

  if (!sesi) {
    return NextResponse.json({ ok: false, error: 'Email atau password salah' }, { status: 401 })
  }

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, sesi, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  })
  return NextResponse.json({ ok: true })
}

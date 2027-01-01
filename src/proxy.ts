import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_AKTIF } from '@/lib/config'
import { SESSION_COOKIE, sesiValid } from '@/lib/admin-session'

const PROTECTED = /^\/admin(?!\/login(?:\/|$))/

export function proxy(req: NextRequest) {
  if (!ADMIN_AKTIF) return new NextResponse('Halaman tidak ditemukan', { status: 404 })
  if (PROTECTED.test(req.nextUrl.pathname) && !sesiValid(req.cookies.get(SESSION_COOKIE)?.value)) {
    return NextResponse.redirect(new URL('/admin/login', req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/session'

export async function proxy(request: NextRequest) {
  const token = request.cookies.get('session')?.value
  const url = request.nextUrl.clone()

  if (url.pathname.startsWith('/dashboard')) {
    if (!token) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    const payload = await decrypt(token)
    if (!payload?.userId) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
  }

  // Prevent logged in users from viewing auth pages
  if (url.pathname.startsWith('/login') || url.pathname.startsWith('/signup')) {
    if (token) {
        const payload = await decrypt(token)
        if (payload?.userId) {
            url.pathname = '/dashboard'
            return NextResponse.redirect(url)
        }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
}

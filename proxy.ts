import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

const PROTECTED = ["/dashboard", "/checkout", "/account/continue", "/api/chat", "/api/files", "/api/transcribe", "/api/speech"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname.startsWith("/.well-known/workflow")) return NextResponse.next()

  const needsSession = PROTECTED.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  if (!needsSession) return NextResponse.next()

  const sessionCookie = getSessionCookie(request)
  if (sessionCookie) return NextResponse.next()

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const dest = `${pathname}${request.nextUrl.search}`
  const url = request.nextUrl.clone()
  url.pathname = "/sign-in"
  url.search = `?next=${encodeURIComponent(dest)}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/checkout/:path*",
    "/checkout",
    "/account/continue",
    "/api/chat",
    "/api/files",
    "/api/files/:path*",
    "/api/transcribe",
    "/api/speech",
  ],
}

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

const PROTECTED = ["/dashboard", "/checkout", "/api/chat", "/api/files", "/api/transcribe", "/api/speech"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const needsSession = PROTECTED.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  if (!needsSession) return NextResponse.next()

  const sessionCookie = getSessionCookie(request)
  if (sessionCookie) return NextResponse.next()

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const url = request.nextUrl.clone()
  url.pathname = "/sign-in"
  url.search = ""
  return NextResponse.redirect(url)
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/dashboard",
    "/checkout/:path*",
    "/checkout",
    "/api/chat",
    "/api/files",
    "/api/files/:path*",
    "/api/transcribe",
    "/api/speech",
  ],
}

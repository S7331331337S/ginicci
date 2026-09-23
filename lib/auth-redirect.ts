const FALLBACK = "/dashboard"

export function safeNextPath(value: string | null | undefined, fallback = FALLBACK) {
  if (!value) return fallback
  const trimmed = value.trim()
  if (!trimmed.startsWith("/")) return fallback
  if (trimmed.startsWith("//")) return fallback
  if (trimmed.includes("://")) return fallback
  return trimmed
}

export function continuePath(next?: string | null) {
  const dest = safeNextPath(next)
  if (dest === FALLBACK) return "/account/continue"
  return `/account/continue?next=${encodeURIComponent(dest)}`
}

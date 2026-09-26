export const maxDuration = 60
export const dynamic = "force-dynamic"

function authorize(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return process.env.NODE_ENV !== "production"
  return request.headers.get("authorization") === `Bearer ${secret}`
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { runBillingSyncOrFallback } = await import("@/lib/northstar/workflows/launch")
  const result = await runBillingSyncOrFallback()
  return Response.json(result)
}

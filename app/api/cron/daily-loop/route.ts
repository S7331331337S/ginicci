import { runDailyLoopJob } from "@/lib/northstar/jobs/daily-loop"

export const maxDuration = 60

function authorize(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return process.env.NODE_ENV !== "production"
  return request.headers.get("authorization") === `Bearer ${secret}`
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }
  const result = await runDailyLoopJob()
  return Response.json({ ...result, mode: "inline" })
}

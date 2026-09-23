import { listProfilesForDailyLoop, markDailyPrompt } from "@/lib/northstar/profile"
import { loadRoadmap } from "@/lib/northstar/persist"
import { listTodos, upsertTodos } from "@/lib/northstar/todos"
import { remember } from "@/lib/northstar/memory"

export const maxDuration = 60

function authorize(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return process.env.NODE_ENV !== "production"
  const header = request.headers.get("authorization")
  return header === `Bearer ${secret}`
}

export async function GET(request: Request) {
  if (!authorize(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const profiles = await listProfilesForDailyLoop()
  let prompted = 0

  for (const profile of profiles) {
    const [roadmap, todos] = await Promise.all([
      loadRoadmap(profile.userId),
      listTodos(profile.userId),
    ])
    const open = todos.find((todo) => todo.status === "open" || todo.status === "doing")
    const northStar = roadmap?.northStar || profile.growingToward || "the future you named"
    const nextMove = open?.title || roadmap?.nextAction || "one honest move toward that north star"
    const greeting = profile.displayName ? `${profile.displayName}, ` : ""
    const prompt = `${greeting}your north star is still ${northStar}. Today's return: ${nextMove}. Open Northstar and we will tackle it together.`

    await markDailyPrompt(profile.userId, prompt)
    await remember({
      userId: profile.userId,
      kind: "checkin",
      title: "Daily loop",
      content: prompt,
    })
    if (!open && roadmap?.nextAction) {
      await upsertTodos(profile.userId, [
        { title: roadmap.nextAction, detail: "Brought back by the daily companion loop", status: "open" },
      ])
    }
    prompted += 1
  }

  return Response.json({ ok: true, prompted })
}

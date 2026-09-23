import { remember } from "@/lib/northstar/memory"
import { listProfilesForDailyLoop, markDailyPrompt } from "@/lib/northstar/profile"
import { loadRoadmap } from "@/lib/northstar/persist"
import { listTodos, upsertTodos } from "@/lib/northstar/todos"

export function composeDailyPrompt(input: {
  displayName?: string
  northStar: string
  nextMove: string
}) {
  const greeting = input.displayName ? `${input.displayName}, ` : ""
  return `${greeting}your north star is still ${input.northStar}. Today's return: ${input.nextMove}. Open Northstar and we will tackle it together.`
}

export async function promptOneMember(profile: {
  userId: string
  displayName: string
  growingToward: string
}) {
  const [roadmap, todos] = await Promise.all([loadRoadmap(profile.userId), listTodos(profile.userId)])
  const open = todos.find((todo) => todo.status === "open" || todo.status === "doing")
  const northStar = roadmap?.northStar || profile.growingToward || "the future you named"
  const nextMove = open?.title || roadmap?.nextAction || "one honest move toward that north star"
  const prompt = composeDailyPrompt({
    displayName: profile.displayName,
    northStar,
    nextMove,
  })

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
  return { userId: profile.userId, prompt }
}

export async function runDailyLoopJob(limit = 200) {
  const profiles = await listProfilesForDailyLoop(limit)
  let prompted = 0
  for (const profile of profiles) {
    await promptOneMember(profile)
    prompted += 1
  }
  return { ok: true as const, prompted }
}

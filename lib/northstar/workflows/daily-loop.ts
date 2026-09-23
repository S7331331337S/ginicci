import { runDailyLoopJob, promptOneMember } from "@/lib/northstar/jobs/daily-loop"
import { listProfilesForDailyLoop } from "@/lib/northstar/profile"

export async function dailyLoopWorkflow() {
  "use workflow"

  const profiles = await listProfilesStep()
  let prompted = 0
  for (const profile of profiles) {
    await promptMemberStep(profile)
    prompted += 1
  }
  console.log("[northstar] daily loop workflow finished", { prompted })
  return { ok: true, prompted }
}

async function listProfilesStep() {
  "use step"
  console.log("[northstar] listing daily-loop profiles")
  return listProfilesForDailyLoop()
}

async function promptMemberStep(profile: { userId: string; displayName: string; growingToward: string }) {
  "use step"
  console.log("[northstar] prompting member", profile.userId)
  return promptOneMember(profile)
}

export async function runDailyLoopOrFallback() {
  try {
    const { start } = await import("workflow/api")
    const run = await start(dailyLoopWorkflow)
    return { ok: true as const, mode: "workflow" as const, runId: run.runId }
  } catch (error) {
    console.warn(
      "[northstar] workflow start failed, running daily loop inline:",
      error instanceof Error ? error.message : error,
    )
    const result = await runDailyLoopJob()
    return { ...result, mode: "inline" as const }
  }
}

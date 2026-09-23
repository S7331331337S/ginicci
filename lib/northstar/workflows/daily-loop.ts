import { listDailyLoopProfilesStep, promptDailyLoopMemberStep } from "./steps/daily-loop"

export async function dailyLoopWorkflow() {
  "use workflow"

  const profiles = await listDailyLoopProfilesStep()
  let prompted = 0
  for (const profile of profiles) {
    await promptDailyLoopMemberStep(profile)
    prompted += 1
  }
  console.log("[northstar] daily loop workflow finished", { prompted })
  return { ok: true, prompted }
}

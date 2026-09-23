import { promptOneMember } from "@/lib/northstar/jobs/daily-loop"
import { listProfilesForDailyLoop } from "@/lib/northstar/profile"

export async function listDailyLoopProfilesStep() {
  "use step"
  console.log("[northstar] listing daily-loop profiles")
  return listProfilesForDailyLoop()
}

export async function promptDailyLoopMemberStep(profile: {
  userId: string
  displayName: string
  growingToward: string
}) {
  "use step"
  console.log("[northstar] prompting member", profile.userId)
  return promptOneMember(profile)
}

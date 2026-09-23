import { runIdentityAuditJob } from "@/lib/northstar/jobs/identity-audit"

export async function identityAuditStep(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  "use step"
  console.log("[northstar] running identity audit step", userId)
  return runIdentityAuditJob(userId, input)
}

import { runBillingSyncJob } from "@/lib/northstar/jobs/billing-sync"
import { runDailyLoopJob } from "@/lib/northstar/jobs/daily-loop"
import { runIdentityAuditJob } from "@/lib/northstar/jobs/identity-audit"

export async function runDailyLoopOrFallback() {
  const result = await runDailyLoopJob()
  return { ...result, mode: "inline" as const }
}

export async function runBillingSyncOrFallback() {
  const result = await runBillingSyncJob()
  return { ...result, mode: "inline" as const }
}

export async function startIdentityAudit(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  const audit = await runIdentityAuditJob(userId, input)
  return { ok: true as const, mode: "inline" as const, audit }
}

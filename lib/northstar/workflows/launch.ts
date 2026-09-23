import { start } from "workflow/api"
import { runBillingSyncJob } from "@/lib/northstar/jobs/billing-sync"
import { runDailyLoopJob } from "@/lib/northstar/jobs/daily-loop"
import { runIdentityAuditJob } from "@/lib/northstar/jobs/identity-audit"
import { billingSyncWorkflow } from "./billing-sync"
import { dailyLoopWorkflow } from "./daily-loop"
import { identityAuditWorkflow } from "./identity-audit"

export async function runDailyLoopOrFallback() {
  try {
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

export async function runBillingSyncOrFallback() {
  try {
    const run = await start(billingSyncWorkflow)
    return { ok: true as const, mode: "workflow" as const, runId: run.runId }
  } catch (error) {
    console.warn(
      "[northstar] workflow start failed, running billing sync inline:",
      error instanceof Error ? error.message : error,
    )
    const result = await runBillingSyncJob()
    return { ...result, mode: "inline" as const }
  }
}

export async function startIdentityAudit(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  try {
    const run = await start(identityAuditWorkflow, [userId, input])
    return { ok: true as const, mode: "workflow" as const, runId: run.runId }
  } catch (error) {
    console.warn(
      "[northstar] workflow start failed, running identity audit inline:",
      error instanceof Error ? error.message : error,
    )
    const audit = await runIdentityAuditJob(userId, input)
    return { ok: true as const, mode: "inline" as const, audit }
  }
}

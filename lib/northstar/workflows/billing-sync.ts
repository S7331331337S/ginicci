import { runBillingSyncJob, syncOneMemberBilling } from "@/lib/northstar/jobs/billing-sync"
import { listMembersForBillingSync } from "@/lib/northstar/billing"

export async function billingSyncWorkflow() {
  "use workflow"

  const members = await listMembersStep()
  let synced = 0
  for (const member of members) {
    await syncMemberStep(member)
    synced += 1
  }
  console.log("[northstar] billing sync workflow finished", { synced })
  return { ok: true, synced }
}

async function listMembersStep() {
  "use step"
  console.log("[northstar] listing members for billing sync")
  return listMembersForBillingSync()
}

async function syncMemberStep(member: {
  user_id: string
  email: string
  name: string
  stripe_customer_id: string | null
}) {
  "use step"
  console.log("[northstar] syncing billing for", member.user_id)
  return syncOneMemberBilling(member)
}

export async function runBillingSyncOrFallback() {
  try {
    const { start } = await import("workflow/api")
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

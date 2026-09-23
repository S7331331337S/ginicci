import { listBillingMembersStep, syncBillingMemberStep } from "./steps/billing-sync"

export async function billingSyncWorkflow() {
  "use workflow"

  const members = await listBillingMembersStep()
  let synced = 0
  for (const member of members) {
    await syncBillingMemberStep(member)
    synced += 1
  }
  console.log("[northstar] billing sync workflow finished", { synced })
  return { ok: true, synced }
}

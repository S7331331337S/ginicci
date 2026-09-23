import { listMembersForBillingSync } from "@/lib/northstar/billing"
import { syncOneMemberBilling } from "@/lib/northstar/jobs/billing-sync"

export async function listBillingMembersStep() {
  "use step"
  console.log("[northstar] listing members for billing sync")
  return listMembersForBillingSync()
}

export async function syncBillingMemberStep(member: {
  user_id: string
  email: string
  name: string
  stripe_customer_id: string | null
}) {
  "use step"
  console.log("[northstar] syncing billing for", member.user_id)
  return syncOneMemberBilling(member)
}

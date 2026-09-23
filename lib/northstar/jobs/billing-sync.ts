import { ensureStripeCustomer, listMembersForBillingSync, syncMemberFromStripe } from "@/lib/northstar/billing"
import { saveStripeCustomer, seedMember } from "@/lib/northstar/members"

export async function syncOneMemberBilling(member: {
  user_id: string
  email: string
  name: string
  stripe_customer_id: string | null
}) {
  await seedMember(member.user_id, member.name)
  const customerId = await ensureStripeCustomer({
    userId: member.user_id,
    email: member.email,
    name: member.name,
    existingCustomerId: member.stripe_customer_id,
  })
  if (customerId && customerId !== member.stripe_customer_id) {
    await saveStripeCustomer(member.user_id, customerId)
  }
  if (customerId) {
    await syncMemberFromStripe(member.user_id, customerId)
  }
  return { userId: member.user_id, customerId }
}

export async function runBillingSyncJob(limit = 200) {
  const members = await listMembersForBillingSync(limit)
  let synced = 0
  for (const member of members) {
    await syncOneMemberBilling(member)
    synced += 1
  }
  return { ok: true as const, synced }
}

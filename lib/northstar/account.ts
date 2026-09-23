import { ensureStripeCustomer, syncMemberFromStripe } from "@/lib/northstar/billing"
import { loadMember, saveStripeCustomer, seedMember, type NorthstarMember } from "@/lib/northstar/members"

export async function ensureAccount(input: {
  userId: string
  email?: string | null
  name?: string | null
}): Promise<NorthstarMember | null> {
  const seeded = (await loadMember(input.userId)) ?? (await seedMember(input.userId, input.name ?? ""))
  if (!seeded) return null

  const customerId = await ensureStripeCustomer({
    userId: input.userId,
    email: input.email,
    name: input.name,
    existingCustomerId: seeded.stripeCustomerId,
  })
  if (customerId && customerId !== seeded.stripeCustomerId) {
    await saveStripeCustomer(input.userId, customerId)
  }

  if (customerId) {
    await syncMemberFromStripe(input.userId, customerId)
  }

  return (await loadMember(input.userId)) ?? seeded
}

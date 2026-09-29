import type Stripe from "stripe"
import { pool } from "@/lib/db"
import { stripe } from "@/lib/stripe"
import { asTier } from "@/lib/northstar/members"
import { billingFromSubscription, type BillingSnapshot } from "@/lib/northstar/billing-map"

export { billingFromSubscription }
export type { BillingSnapshot, BillingStatus } from "@/lib/northstar/billing-map"

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

export async function ensureStripeCustomer(input: {
  userId: string
  email?: string | null
  name?: string | null
  existingCustomerId?: string | null
}): Promise<string | null> {
  if (!stripeConfigured()) return input.existingCustomerId ?? null

  if (input.existingCustomerId) {
    try {
      const existing = await stripe.customers.retrieve(input.existingCustomerId)
      if (!("deleted" in existing && existing.deleted)) return existing.id
    } catch (error) {
      console.error("[northstar] retrieve stripe customer failed:", error instanceof Error ? error.message : error)
    }
  }

  try {
    const customer = await stripe.customers.create({
      email: input.email || undefined,
      name: input.name || undefined,
      metadata: { userId: input.userId },
    })
    return customer.id
  } catch (error) {
    console.error("[northstar] create stripe customer failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function syncMemberFromStripe(userId: string, customerId: string | null): Promise<BillingSnapshot | null> {
  if (!customerId || !stripeConfigured()) return null
  try {
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "all",
      limit: 10,
    })
    const chosen =
      subscriptions.data.find((item) => item.status === "trialing" || item.status === "active") ??
      subscriptions.data.find((item) => item.status === "past_due") ??
      subscriptions.data[0] ??
      null
    const snapshot = billingFromSubscription(chosen)
    snapshot.stripeCustomerId = customerId
    await applyBillingSnapshot(userId, snapshot)
    return snapshot
  } catch (error) {
    console.error("[northstar] syncMemberFromStripe failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function applyCheckoutSession(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId || session.client_reference_id
  const customerId = typeof session.customer === "string" ? session.customer : session.customer?.id
  if (!userId || !customerId) return null
  await applyBillingSnapshot(userId, {
    stripeCustomerId: customerId,
    stripeSubscriptionId: typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null,
    billingStatus: "trial",
    trialEndsAt: null,
    currentPeriodEndsAt: null,
    tier: asTier(session.metadata?.tierId) === "explorer" ? "builder" : asTier(session.metadata?.tierId),
  })
  return syncMemberFromStripe(userId, customerId)
}

function customerIdOf(subscription: Stripe.Subscription) {
  return typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id ?? null
}

export async function applyStripeSubscription(subscription: Stripe.Subscription) {
  const customerId = customerIdOf(subscription)
  const userId = subscription.metadata?.userId || (customerId ? await findUserIdByCustomer(customerId) : null)
  if (!userId) return null
  const snapshot = billingFromSubscription(subscription)
  snapshot.stripeCustomerId = customerId
  await applyBillingSnapshot(userId, snapshot)
  return snapshot
}

export async function applyBillingSnapshot(userId: string, snapshot: BillingSnapshot) {
  await pool.query(
    `UPDATE public.northstar_members
     SET stripe_customer_id = COALESCE($2, stripe_customer_id),
         stripe_subscription_id = $3,
         billing_status = $4,
         trial_ends_at = $5,
         current_period_ends_at = $6,
         tier = CASE
           WHEN $7 = 'catalyst' THEN 'catalyst'
           ELSE $7
         END,
         updated_at = now()
     WHERE user_id = $1`,
    [
      userId,
      snapshot.stripeCustomerId,
      snapshot.stripeSubscriptionId,
      snapshot.billingStatus,
      snapshot.trialEndsAt,
      snapshot.currentPeriodEndsAt,
      snapshot.tier,
    ],
  )
}

export async function findUserIdByCustomer(customerId: string) {
  const { rows } = await pool.query<{ user_id: string }>(
    `SELECT user_id FROM public.northstar_members WHERE stripe_customer_id = $1`,
    [customerId],
  )
  return rows[0]?.user_id ?? null
}

export async function listMembersForBillingSync(limit = 200) {
  const { rows } = await pool.query<{
    user_id: string
    email: string
    name: string
    stripe_customer_id: string | null
    tier: string
  }>(
    `SELECT m.user_id, u.email, u.name, m.stripe_customer_id, m.tier
     FROM public.northstar_members m
     JOIN public."user" u ON u.id = m.user_id
     ORDER BY m.updated_at ASC
     LIMIT $1`,
    [limit],
  )
  return rows
}

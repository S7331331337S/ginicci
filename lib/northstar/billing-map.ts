import { asTier, type MemberTier } from "@/lib/northstar/member-types"

export type BillingStatus = "none" | "trial" | "active" | "past_due" | "canceled"

export type BillingSnapshot = {
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  billingStatus: BillingStatus
  trialEndsAt: string | null
  currentPeriodEndsAt: string | null
  tier: MemberTier
}

export type SubscriptionLike = {
  id: string
  status: string
  customer?: string | { id?: string } | null
  trial_end?: number | null
  current_period_end?: number | null
  metadata?: Record<string, string>
  items?: { data?: Array<{ current_period_end?: number | null }> }
}

const PAID_STATUSES = new Set(["trialing", "active", "past_due"])

export function billingFromSubscription(subscription: SubscriptionLike | null): BillingSnapshot {
  if (!subscription || !PAID_STATUSES.has(subscription.status)) {
    return {
      stripeCustomerId: customerIdOf(subscription),
      stripeSubscriptionId: subscription?.id ?? null,
      billingStatus: subscription?.status === "canceled" ? "canceled" : "none",
      trialEndsAt: unixToIso(subscription?.trial_end),
      currentPeriodEndsAt: unixToIso(periodEnd(subscription)),
      tier: "explorer",
    }
  }

  const metaTier = asTier(
    typeof subscription.metadata?.tierId === "string" ? subscription.metadata.tierId : undefined,
  )
  return {
    stripeCustomerId: customerIdOf(subscription),
    stripeSubscriptionId: subscription.id,
    billingStatus: subscription.status === "trialing" ? "trial" : subscription.status === "past_due" ? "past_due" : "active",
    trialEndsAt: unixToIso(subscription.trial_end),
    currentPeriodEndsAt: unixToIso(periodEnd(subscription)),
    tier: metaTier === "explorer" ? "builder" : metaTier,
  }
}

function customerIdOf(subscription: SubscriptionLike | null | undefined) {
  if (!subscription) return null
  return typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id ?? null
}

function periodEnd(subscription: SubscriptionLike | null | undefined) {
  if (!subscription) return null
  if (typeof subscription.current_period_end === "number") return subscription.current_period_end
  const itemEnd = subscription.items?.data?.[0]?.current_period_end
  return typeof itemEnd === "number" ? itemEnd : null
}

function unixToIso(value: number | null | undefined) {
  if (!value) return null
  return new Date(value * 1000).toISOString()
}

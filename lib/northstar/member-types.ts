export type MemberTier = "explorer" | "builder" | "catalyst"
export type MemberBillingStatus = "none" | "trial" | "active" | "past_due" | "canceled"

export type NorthstarMember = {
  userId: string
  tier: MemberTier
  firstScopeAt: string | null
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  billingStatus: MemberBillingStatus
  trialEndsAt: string | null
  currentPeriodEndsAt: string | null
}

export function memberBillingLabel(member: Pick<NorthstarMember, "tier" | "billingStatus">) {
  if (member.tier === "catalyst") return "Catalyst"
  if (member.billingStatus === "trial") return "Builder trial"
  if (member.tier === "builder") return "Builder"
  return "Explorer"
}

export function asTier(value: string | null | undefined): MemberTier {
  if (value === "builder" || value === "catalyst") return value
  return "explorer"
}

export function asBillingStatus(value: string | null | undefined): MemberBillingStatus {
  if (value === "trial" || value === "active" || value === "past_due" || value === "canceled") return value
  return "none"
}

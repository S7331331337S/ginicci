export type MemberTier = "explorer" | "builder" | "catalyst"
export type MemberBillingStatus = "none" | "trial" | "active" | "past_due" | "canceled"

export function memberBillingLabel(member: { tier: MemberTier; billingStatus: MemberBillingStatus }) {
  if (member.tier === "catalyst") return "Catalyst"
  if (member.billingStatus === "trial") return "Builder trial"
  if (member.tier === "builder") return "Builder"
  return "Explorer"
}

import { pool } from "@/lib/db"
import { seedProfile } from "@/lib/northstar/profile"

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

function asBillingStatus(value: string | null | undefined): MemberBillingStatus {
  if (value === "trial" || value === "active" || value === "past_due" || value === "canceled") return value
  return "none"
}

type MemberRow = {
  user_id: string
  tier: string
  first_scope_at: Date | null
  stripe_customer_id?: string | null
  stripe_subscription_id?: string | null
  billing_status?: string | null
  trial_ends_at?: Date | null
  current_period_ends_at?: Date | null
}

function mapMember(row: MemberRow): NorthstarMember {
  return {
    userId: row.user_id,
    tier: asTier(row.tier),
    firstScopeAt: row.first_scope_at?.toISOString() ?? null,
    stripeCustomerId: row.stripe_customer_id ?? null,
    stripeSubscriptionId: row.stripe_subscription_id ?? null,
    billingStatus: asBillingStatus(row.billing_status),
    trialEndsAt: row.trial_ends_at?.toISOString() ?? null,
    currentPeriodEndsAt: row.current_period_ends_at?.toISOString() ?? null,
  }
}

const MEMBER_COLUMNS = `user_id, tier, first_scope_at, stripe_customer_id, stripe_subscription_id,
       billing_status, trial_ends_at, current_period_ends_at`

export async function seedMember(userId: string, displayName = ""): Promise<NorthstarMember | null> {
  try {
    const { rows } = await pool.query<MemberRow>(
      `INSERT INTO public.northstar_members (user_id, tier)
       VALUES ($1, 'explorer')
       ON CONFLICT (user_id) DO UPDATE SET updated_at = public.northstar_members.updated_at
       RETURNING ${MEMBER_COLUMNS}`,
      [userId],
    )
    const row = rows[0]
    if (!row) return null
    await seedProfile(userId, displayName)
    return mapMember(row)
  } catch (error) {
    console.error("[northstar] seedMember failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function loadMember(userId: string): Promise<NorthstarMember | null> {
  try {
    const { rows } = await pool.query<MemberRow>(
      `SELECT ${MEMBER_COLUMNS}
       FROM public.northstar_members
       WHERE user_id = $1`,
      [userId],
    )
    const row = rows[0]
    if (!row) return seedMember(userId)
    return mapMember(row)
  } catch (error) {
    console.error("[northstar] loadMember failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function markFirstScope(userId: string): Promise<void> {
  try {
    await pool.query(
      `UPDATE public.northstar_members
       SET first_scope_at = COALESCE(first_scope_at, now()),
           updated_at = now()
       WHERE user_id = $1`,
      [userId],
    )
  } catch (error) {
    console.error("[northstar] markFirstScope failed:", error instanceof Error ? error.message : error)
  }
}

export async function saveStripeCustomer(userId: string, customerId: string) {
  await pool.query(
    `UPDATE public.northstar_members
     SET stripe_customer_id = COALESCE(stripe_customer_id, $2),
         updated_at = now()
     WHERE user_id = $1`,
    [userId, customerId],
  )
}

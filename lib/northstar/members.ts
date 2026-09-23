import { pool } from "@/lib/db"
import { seedProfile } from "@/lib/northstar/profile"

export type MemberTier = "explorer" | "builder" | "catalyst"

export type NorthstarMember = {
  userId: string
  tier: MemberTier
  firstScopeAt: string | null
}

function asTier(value: string | null | undefined): MemberTier {
  if (value === "builder" || value === "catalyst") return value
  return "explorer"
}

export async function seedMember(userId: string, displayName = ""): Promise<NorthstarMember | null> {
  try {
    const { rows } = await pool.query<{
      user_id: string
      tier: string
      first_scope_at: Date | null
    }>(
      `INSERT INTO public.northstar_members (user_id, tier)
       VALUES ($1, 'explorer')
       ON CONFLICT (user_id) DO UPDATE SET updated_at = public.northstar_members.updated_at
       RETURNING user_id, tier, first_scope_at`,
      [userId],
    )
    const row = rows[0]
    if (!row) return null
    await seedProfile(userId, displayName)
    return {
      userId: row.user_id,
      tier: asTier(row.tier),
      firstScopeAt: row.first_scope_at?.toISOString() ?? null,
    }
  } catch (error) {
    console.error("[northstar] seedMember failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function loadMember(userId: string): Promise<NorthstarMember | null> {
  try {
    const { rows } = await pool.query<{
      user_id: string
      tier: string
      first_scope_at: Date | null
    }>(
      `SELECT user_id, tier, first_scope_at
       FROM public.northstar_members
       WHERE user_id = $1`,
      [userId],
    )
    const row = rows[0]
    if (!row) return seedMember(userId)
    return {
      userId: row.user_id,
      tier: asTier(row.tier),
      firstScopeAt: row.first_scope_at?.toISOString() ?? null,
    }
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

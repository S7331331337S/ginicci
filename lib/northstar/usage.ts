import { pool } from "@/lib/db"
import type { MemberTier } from "@/lib/northstar/member-types"

const EXPLORER_DAILY_TURNS = Number(process.env.NORTHSTAR_EXPLORER_DAILY_TURNS || 40)
const BUILDER_DAILY_TURNS = Number(process.env.NORTHSTAR_BUILDER_DAILY_TURNS || 200)

export function dailyTurnLimit(tier: MemberTier) {
  if (tier === "catalyst") return 1000
  if (tier === "builder") return BUILDER_DAILY_TURNS
  return EXPLORER_DAILY_TURNS
}

export async function consumeTurn(userId: string, tier: MemberTier) {
  const limit = dailyTurnLimit(tier)
  try {
    const { rows } = await pool.query<{ turns: number }>(
      `INSERT INTO public.northstar_usage (user_id, day, turns)
       VALUES ($1, CURRENT_DATE, 1)
       ON CONFLICT (user_id, day) DO UPDATE SET turns = public.northstar_usage.turns + 1
       RETURNING turns`,
      [userId],
    )
    const turns = rows[0]?.turns ?? 1
    return {
      allowed: turns <= limit,
      turns,
      limit,
    }
  } catch (error) {
    console.error("[northstar] consumeTurn failed:", error instanceof Error ? error.message : error)
    return { allowed: true, turns: 0, limit }
  }
}

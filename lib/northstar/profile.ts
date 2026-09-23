import { pool } from "@/lib/db"

export type NorthstarProfile = {
  userId: string
  displayName: string
  publicName: string
  website: string
  location: string
  role: string
  trueSelf: string
  growingToward: string
  introComplete: boolean
  dailyPrompt: string
  lastDailyAt: string | null
}

function mapRow(row: {
  user_id: string
  display_name: string | null
  public_name: string | null
  website: string | null
  location: string | null
  role: string | null
  true_self: string | null
  growing_toward: string | null
  intro_complete: boolean
  daily_prompt: string | null
  last_daily_at: Date | null
}): NorthstarProfile {
  return {
    userId: row.user_id,
    displayName: row.display_name ?? "",
    publicName: row.public_name ?? "",
    website: row.website ?? "",
    location: row.location ?? "",
    role: row.role ?? "",
    trueSelf: row.true_self ?? "",
    growingToward: row.growing_toward ?? "",
    introComplete: row.intro_complete,
    dailyPrompt: row.daily_prompt ?? "",
    lastDailyAt: row.last_daily_at?.toISOString() ?? null,
  }
}

export async function seedProfile(userId: string, displayName = ""): Promise<NorthstarProfile | null> {
  try {
    const { rows } = await pool.query<{
      user_id: string
      display_name: string | null
      public_name: string | null
      website: string | null
      location: string | null
      role: string | null
      true_self: string | null
      growing_toward: string | null
      intro_complete: boolean
      daily_prompt: string | null
      last_daily_at: Date | null
    }>(
      `INSERT INTO public.northstar_profiles (user_id, display_name, public_name)
       VALUES ($1, $2, $2)
       ON CONFLICT (user_id) DO UPDATE SET
        display_name = COALESCE(NULLIF(EXCLUDED.display_name, ''), public.northstar_profiles.display_name),
        updated_at = public.northstar_profiles.updated_at
       RETURNING user_id, display_name, public_name, website, location, role, true_self,
                 growing_toward, intro_complete, daily_prompt, last_daily_at`,
      [userId, displayName],
    )
    return rows[0] ? mapRow(rows[0]) : null
  } catch (error) {
    console.error("[northstar] seedProfile failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function loadProfile(userId: string): Promise<NorthstarProfile | null> {
  try {
    const { rows } = await pool.query<{
      user_id: string
      display_name: string | null
      public_name: string | null
      website: string | null
      location: string | null
      role: string | null
      true_self: string | null
      growing_toward: string | null
      intro_complete: boolean
      daily_prompt: string | null
      last_daily_at: Date | null
    }>(
      `SELECT user_id, display_name, public_name, website, location, role, true_self,
              growing_toward, intro_complete, daily_prompt, last_daily_at
       FROM public.northstar_profiles
       WHERE user_id = $1`,
      [userId],
    )
    return rows[0] ? mapRow(rows[0]) : seedProfile(userId)
  } catch (error) {
    console.error("[northstar] loadProfile failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function upsertProfile(
  userId: string,
  input: Partial<Omit<NorthstarProfile, "userId" | "lastDailyAt">>,
): Promise<NorthstarProfile | null> {
  const current = (await loadProfile(userId)) ?? (await seedProfile(userId))
  if (!current) return null

  const next = {
    displayName: input.displayName ?? current.displayName,
    publicName: input.publicName ?? current.publicName,
    website: input.website ?? current.website,
    location: input.location ?? current.location,
    role: input.role ?? current.role,
    trueSelf: input.trueSelf ?? current.trueSelf,
    growingToward: input.growingToward ?? current.growingToward,
    introComplete: input.introComplete ?? current.introComplete,
    dailyPrompt: input.dailyPrompt ?? current.dailyPrompt,
  }

  try {
    const { rows } = await pool.query<{
      user_id: string
      display_name: string | null
      public_name: string | null
      website: string | null
      location: string | null
      role: string | null
      true_self: string | null
      growing_toward: string | null
      intro_complete: boolean
      daily_prompt: string | null
      last_daily_at: Date | null
    }>(
      `UPDATE public.northstar_profiles
       SET display_name = $2,
           public_name = $3,
           website = $4,
           location = $5,
           role = $6,
           true_self = $7,
           growing_toward = $8,
           intro_complete = $9,
           daily_prompt = $10,
           updated_at = now()
       WHERE user_id = $1
       RETURNING user_id, display_name, public_name, website, location, role, true_self,
                 growing_toward, intro_complete, daily_prompt, last_daily_at`,
      [
        userId,
        next.displayName,
        next.publicName,
        next.website,
        next.location,
        next.role,
        next.trueSelf,
        next.growingToward,
        next.introComplete,
        next.dailyPrompt,
      ],
    )
    return rows[0] ? mapRow(rows[0]) : current
  } catch (error) {
    console.error("[northstar] upsertProfile failed:", error instanceof Error ? error.message : error)
    return current
  }
}

export async function markDailyPrompt(userId: string, prompt: string) {
  try {
    await pool.query(
      `UPDATE public.northstar_profiles
       SET daily_prompt = $2, last_daily_at = now(), updated_at = now()
       WHERE user_id = $1`,
      [userId, prompt.slice(0, 500)],
    )
  } catch (error) {
    console.error("[northstar] markDailyPrompt failed:", error instanceof Error ? error.message : error)
  }
}

export async function listProfilesForDailyLoop(limit = 200) {
  try {
    const { rows } = await pool.query<{
      user_id: string
      display_name: string | null
      growing_toward: string | null
      true_self: string | null
      last_daily_at: Date | null
    }>(
      `SELECT user_id, display_name, growing_toward, true_self, last_daily_at
       FROM public.northstar_profiles
       WHERE intro_complete = true
         AND (last_daily_at IS NULL OR last_daily_at < now() - interval '20 hours')
       ORDER BY last_daily_at ASC NULLS FIRST
       LIMIT $1`,
      [limit],
    )
    return rows.map((row) => ({
      userId: row.user_id,
      displayName: row.display_name ?? "",
      growingToward: row.growing_toward ?? "",
      trueSelf: row.true_self ?? "",
      lastDailyAt: row.last_daily_at?.toISOString() ?? null,
    }))
  } catch (error) {
    console.error("[northstar] listProfilesForDailyLoop failed:", error instanceof Error ? error.message : error)
    return []
  }
}

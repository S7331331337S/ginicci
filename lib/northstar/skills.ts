import { pool } from "@/lib/db"
import { createId } from "@/lib/northstar/ids"

export type UserSkill = {
  id: string
  name: string
  lesson: string
}

export async function listUserSkills(userId: string): Promise<UserSkill[]> {
  try {
    const { rows } = await pool.query<{ id: string; name: string; lesson: string }>(
      `SELECT id, name, lesson
       FROM public.northstar_user_skills
       WHERE user_id = $1
       ORDER BY updated_at DESC
       LIMIT 20`,
      [userId],
    )
    return rows
  } catch (error) {
    console.error("[northstar] listUserSkills failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function learnSkill(userId: string, name: string, lesson: string): Promise<UserSkill | null> {
  const cleanName = name.trim().slice(0, 80)
  const cleanLesson = lesson.trim().slice(0, 800)
  if (!cleanName || !cleanLesson) return null
  try {
    const { rows } = await pool.query<{ id: string; name: string; lesson: string }>(
      `INSERT INTO public.northstar_user_skills (id, user_id, name, lesson, updated_at)
       VALUES ($1, $2, $3, $4, now())
       ON CONFLICT (user_id, name) DO UPDATE SET
        lesson = EXCLUDED.lesson,
        updated_at = now()
       RETURNING id, name, lesson`,
      [createId("skill"), userId, cleanName, cleanLesson],
    )
    return rows[0] ?? null
  } catch (error) {
    console.error("[northstar] learnSkill failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export function formatSkillsBlock(skills: UserSkill[]) {
  if (skills.length === 0) {
    return "No user-specific skills yet. As you learn how they work, store a named lesson."
  }
  return skills.map((skill) => `- ${skill.name}: ${skill.lesson}`).join("\n")
}

"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"

export type RoadmapInput = {
  northStar: string
  priorities: string[]
  nextAction: string
  nextActionComplete: boolean
}

function clean(value: string) {
  return value.trim()
}

export async function saveRoadmap(input: RoadmapInput) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) throw new Error("Sign in to save your roadmap.")

  const northStar = clean(input.northStar)
  const priorities = input.priorities.map(clean).filter(Boolean).slice(0, 3)
  const nextAction = clean(input.nextAction)

  if (!northStar || !nextAction || priorities.length !== 3) {
    throw new Error("Add a north star, three priorities, and one next action.")
  }

  await pool.query(
    `INSERT INTO public.northstar_roadmaps
      (user_id, north_star, priorities, next_action, next_action_complete, updated_at)
     VALUES ($1, $2, $3, $4, $5, now())
     ON CONFLICT (user_id) DO UPDATE SET
      north_star = EXCLUDED.north_star,
      priorities = EXCLUDED.priorities,
      next_action = EXCLUDED.next_action,
      next_action_complete = EXCLUDED.next_action_complete,
      updated_at = now()`,
    [session.user.id, northStar, priorities, nextAction, input.nextActionComplete],
  )
}

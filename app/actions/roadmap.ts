"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { upsertRoadmap } from "@/lib/northstar/persist"
import type { NorthstarRoadmap } from "@/lib/northstar/types"

export type RoadmapInput = {
  northStar: string
  priorities: string[]
  nextAction: string
  nextActionComplete: boolean
  currentPosition?: string
  offering?: NorthstarRoadmap["offering"]
  connections?: string[]
  thirtyDayPlan?: string
  recommendedTier?: string
}

export async function saveRoadmap(input: RoadmapInput) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) throw new Error("Sign in to save your roadmap.")

  const result = await upsertRoadmap(session.user.id, {
    northStar: input.northStar,
    currentPosition: input.currentPosition ?? "",
    priorities: input.priorities,
    nextAction: input.nextAction,
    nextActionComplete: input.nextActionComplete,
    offering: input.offering ?? null,
    connections: input.connections ?? [],
    thirtyDayPlan: input.thirtyDayPlan ?? "",
    recommendedTier: input.recommendedTier ?? "explorer",
  })

  if (!result.saved) {
    throw new Error(result.error ?? "Unable to save your roadmap.")
  }
}

import type { OfferingId } from "@/lib/offerings"
import type { UIMessage } from "ai"

export type NorthstarRoadmap = {
  northStar: string
  currentPosition: string
  priorities: string[]
  nextAction: string
  nextActionComplete: boolean
  offering: OfferingId | null
  connections: string[]
  thirtyDayPlan: string
  recommendedTier: string
}

export type ConnectionBrief = {
  kind: string
  who: string
  why: string
  howToStart: string
}

export type ThirtyDayPlan = {
  theme: string
  weeks: Array<{ week: string; focus: string }>
}

export type OfferingMatch = {
  offering: OfferingId
  rationale: string
}

export type TierRecommendation = {
  tier: "explorer" | "builder" | "catalyst"
  rationale: string
}

export type ConversationKind = "chat" | "milestone"

export type ConversationRecord = {
  id: string
  title: string
  offering: OfferingId | null
  messages: UIMessage[]
  updatedAt: string
  kind: ConversationKind
  milestoneTodoId: string | null
}

export function emptyRoadmap(): NorthstarRoadmap {
  return {
    northStar: "",
    currentPosition: "",
    priorities: ["", "", ""],
    nextAction: "",
    nextActionComplete: false,
    offering: null,
    connections: [],
    thirtyDayPlan: "",
    recommendedTier: "explorer",
  }
}

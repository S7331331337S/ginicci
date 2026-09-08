import { InferAgentUIMessage, ToolLoopAgent, tool } from "ai"
import { z } from "zod"
import { OFFERING_IDS } from "@/lib/offerings"
import { NORTHSTAR_INSTRUCTIONS } from "@/lib/northstar/prompt"
import { upsertRoadmap } from "@/lib/northstar/persist"

const offeringEnum = z.enum(OFFERING_IDS)

export function createNorthstarAgent(ctx: { userId: string | null }) {
  return new ToolLoopAgent({
    model: "openai/gpt-5.4",
    instructions: NORTHSTAR_INSTRUCTIONS,
    tools: {
      matchOffering: tool({
        description:
          "Match the person to the Ginicci offering that best fits: business, career, partnerships, or knowledge.",
        inputSchema: z.object({
          offering: offeringEnum.describe("The Ginicci offering that fits this person right now."),
          rationale: z.string().describe("One or two sentences on why this offering fits."),
        }),
        execute: async ({ offering, rationale }) => ({
          offering,
          rationale,
        }),
      }),
      proposeConnections: tool({
        description:
          "Propose 2–4 specific kinds of people or organizations this person should meet. Do not invent named individuals as if they already exist in Ginicci.",
        inputSchema: z.object({
          connections: z
            .array(
              z.object({
                kind: z.string().describe("The type of relationship, e.g. operator, advisor, channel partner."),
                who: z.string().describe("Who they should look for, described as a role and context."),
                why: z.string().describe("Why this connection matters now."),
                howToStart: z.string().describe("A concrete first conversation or ask."),
              }),
            )
            .min(2)
            .max(4),
        }),
        execute: async ({ connections }) => ({ connections }),
      }),
      draftThirtyDayPlan: tool({
        description: "Draft a focused 30-day plan once the outcome and constraints are clear.",
        inputSchema: z.object({
          theme: z.string().describe("The 30-day theme in one sentence."),
          weeks: z
            .array(
              z.object({
                week: z.string().describe("Week label, e.g. Week 1."),
                focus: z.string().describe("The work for that week."),
              }),
            )
            .length(4),
        }),
        execute: async ({ theme, weeks }) => ({ theme, weeks }),
      }),
      saveRoadmap: tool({
        description:
          "Persist the Northstar roadmap when you can name a north star, current position, three priorities, and one next action.",
        inputSchema: z.object({
          northStar: z.string().describe("The outcome they are working toward."),
          currentPosition: z.string().describe("Where they are starting from."),
          priorities: z.array(z.string()).length(3).describe("Exactly three priorities."),
          nextAction: z.string().describe("The single next action for this week."),
          offering: offeringEnum.optional(),
          recommendedTier: z.enum(["explorer", "builder", "catalyst"]).optional(),
        }),
        execute: async (input) => {
          if (!ctx.userId) {
            return {
              saved: false,
              needsAccount: true,
              northStar: input.northStar,
              currentPosition: input.currentPosition,
              priorities: input.priorities,
              nextAction: input.nextAction,
              offering: input.offering ?? null,
              recommendedTier: input.recommendedTier ?? "explorer",
              message: "Create a free account to save this roadmap in your workspace.",
            }
          }

          const result = await upsertRoadmap(ctx.userId, {
            northStar: input.northStar,
            currentPosition: input.currentPosition,
            priorities: input.priorities,
            nextAction: input.nextAction,
            nextActionComplete: false,
            offering: input.offering ?? null,
            recommendedTier: input.recommendedTier ?? "explorer",
          })

          return {
            ...result,
            northStar: input.northStar,
            currentPosition: input.currentPosition,
            priorities: input.priorities,
            nextAction: input.nextAction,
            offering: input.offering ?? null,
            recommendedTier: input.recommendedTier ?? "explorer",
          }
        },
      }),
      recommendTier: tool({
        description:
          "Recommend Explorer, Builder, or Catalyst once you understand how much support they need.",
        inputSchema: z.object({
          tier: z.enum(["explorer", "builder", "catalyst"]),
          rationale: z.string(),
        }),
        execute: async ({ tier, rationale }) => ({ tier, rationale }),
      }),
    },
  })
}

export type NorthstarAgent = ReturnType<typeof createNorthstarAgent>
export type NorthstarUIMessage = InferAgentUIMessage<NorthstarAgent>

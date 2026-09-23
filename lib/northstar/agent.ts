import { generateImage, InferAgentUIMessage, ToolLoopAgent, tool } from "ai"
import { z } from "zod"
import { OFFERING_IDS } from "@/lib/offerings"
import { TIERS } from "@/lib/tiers"
import { upsertRoadmap } from "@/lib/northstar/persist"
import { remember } from "@/lib/northstar/memory"
import { upsertProfile } from "@/lib/northstar/profile"
import { upsertTodos } from "@/lib/northstar/todos"
import { upsertWorkspaceFiles } from "@/lib/northstar/files"
import { learnSkill } from "@/lib/northstar/skills"
import { auditPublicIdentity, searchWeb } from "@/lib/northstar/research"
import { LANE_MODELS, type ModelLane } from "@/lib/northstar/router"
import { NORTHSTAR_INSTRUCTIONS } from "@/lib/northstar/prompt"
import { readUserAttachment } from "@/lib/northstar/attachments"

const offeringEnum = z.enum(OFFERING_IDS)
const tierEnum = z.enum(["explorer", "builder", "catalyst"])

export function createNorthstarAgent(ctx: {
  userId: string
  lane?: ModelLane
  instructions?: string
}) {
  const model = ctx.lane === "media" || ctx.lane === "conversation"
    ? LANE_MODELS.conversation
    : LANE_MODELS.reasoning

  return new ToolLoopAgent({
    model,
    instructions: ctx.instructions ?? NORTHSTAR_INSTRUCTIONS,
    tools: {
      matchOffering: tool({
        description: "Match the person to business, career, partnerships, or knowledge.",
        inputSchema: z.object({
          offering: offeringEnum,
          rationale: z.string(),
        }),
        execute: async ({ offering, rationale }) => {
          await remember({
            userId: ctx.userId,
            kind: "fact",
            title: `Offering: ${offering}`,
            content: rationale,
          })
          return { offering, rationale }
        },
      }),
      proposeConnections: tool({
        description: "Propose 2–4 kinds of people or organizations they should meet. Do not invent named Ginicci members.",
        inputSchema: z.object({
          connections: z
            .array(
              z.object({
                kind: z.string(),
                who: z.string(),
                why: z.string(),
                howToStart: z.string(),
              }),
            )
            .min(2)
            .max(4),
        }),
        execute: async ({ connections }) => {
          await remember({
            userId: ctx.userId,
            kind: "relationship",
            title: "Connection briefs",
            content: connections.map((item) => `${item.kind}: ${item.who}`).join("; "),
          })
          return { connections }
        },
      }),
      draftThirtyDayPlan: tool({
        description: "Draft a focused 30-day plan once the outcome and constraints are clear.",
        inputSchema: z.object({
          theme: z.string(),
          weeks: z.array(z.object({ week: z.string(), focus: z.string() })).length(4),
        }),
        execute: async ({ theme, weeks }) => {
          await remember({
            userId: ctx.userId,
            kind: "goal",
            title: "30-day theme",
            content: `${theme}. ${weeks.map((week) => `${week.week}: ${week.focus}`).join(" ")}`,
          })
          return { theme, weeks }
        },
      }),
      saveRoadmap: tool({
        description: "Persist the Northstar roadmap when you can name a north star, current position, three priorities, and one next action.",
        inputSchema: z.object({
          northStar: z.string(),
          currentPosition: z.string(),
          priorities: z.array(z.string()).length(3),
          nextAction: z.string(),
          offering: offeringEnum.optional(),
          recommendedTier: tierEnum.optional(),
        }),
        execute: async (input) => {
          const result = await upsertRoadmap(ctx.userId, {
            northStar: input.northStar,
            currentPosition: input.currentPosition,
            priorities: input.priorities,
            nextAction: input.nextAction,
            nextActionComplete: false,
            offering: input.offering ?? null,
            recommendedTier: input.recommendedTier ?? "explorer",
          })
          await remember({
            userId: ctx.userId,
            kind: "goal",
            title: "North star",
            content: `${input.northStar}. Next: ${input.nextAction}`,
          })
          await upsertProfile(ctx.userId, {
            growingToward: input.northStar,
            introComplete: true,
          })
          await upsertTodos(ctx.userId, [
            { title: input.nextAction, detail: "This week's move", status: "open" },
            ...input.priorities.map((title) => ({ title, detail: "Priority", status: "open" as const })),
          ])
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
        description: "Recommend Explorer, Builder, or Catalyst after you understand support intensity.",
        inputSchema: z.object({
          tier: tierEnum,
          rationale: z.string(),
        }),
        execute: async ({ tier, rationale }) => ({ tier, rationale }),
      }),
      saveProfile: tool({
        description: "Write the living profile after initial conversation: who they are, public name, site, and who they are growing into.",
        inputSchema: z.object({
          displayName: z.string().optional(),
          publicName: z.string().optional(),
          website: z.string().optional(),
          location: z.string().optional(),
          role: z.string().optional(),
          trueSelf: z.string().optional(),
          growingToward: z.string().optional(),
        }),
        execute: async (input) => {
          const profile = await upsertProfile(ctx.userId, {
            ...input,
            introComplete: true,
          })
          await remember({
            userId: ctx.userId,
            kind: "identity",
            title: "Profile",
            content: [input.publicName || input.displayName, input.role, input.trueSelf, input.growingToward]
              .filter(Boolean)
              .join(" — "),
          })
          return { saved: Boolean(profile), profile }
        },
      }),
      scopeWorkspace: tool({
        description: "Create the first Northstar files and folders from the opening conversation.",
        inputSchema: z.object({
          files: z
            .array(
              z.object({
                path: z.string().describe("Example: profile/README.md"),
                title: z.string(),
                kind: z.enum(["profile", "northstar", "playbook", "identity", "notes", "skill"]),
                content: z.string(),
              }),
            )
            .min(1)
            .max(8),
        }),
        execute: async ({ files }) => {
          const saved = await upsertWorkspaceFiles(ctx.userId, files)
          if (saved[0]) {
            await remember({
              userId: ctx.userId,
              kind: "file",
              title: "Workspace scoped",
              content: saved.map((file) => file.path).join(", "),
            })
          }
          return { saved: saved.length, files: saved.map((file) => ({ path: file.path, title: file.title })) }
        },
      }),
      rememberFact: tool({
        description: "Store a durable memory in the vector graph so later turns do not replay the whole chat.",
        inputSchema: z.object({
          kind: z.enum(["fact", "goal", "preference", "skill", "identity", "relationship", "playbook"]),
          title: z.string(),
          content: z.string(),
        }),
        execute: async (input) => {
          const memory = await remember({
            userId: ctx.userId,
            kind: input.kind,
            title: input.title,
            content: input.content,
          })
          return { saved: Boolean(memory), id: memory?.id ?? null }
        },
      }),
      learnSkill: tool({
        description: "Save how this specific person works so your assistance stays fluid over months.",
        inputSchema: z.object({
          name: z.string(),
          lesson: z.string(),
        }),
        execute: async ({ name, lesson }) => {
          const skill = await learnSkill(ctx.userId, name, lesson)
          return { saved: Boolean(skill), name, lesson }
        },
      }),
      upsertTodos: tool({
        description: "Create or update trackable todos and milestones in the workspace.",
        inputSchema: z.object({
          items: z
            .array(
              z.object({
                title: z.string(),
                detail: z.string().optional(),
                status: z.enum(["open", "doing", "done"]).optional(),
                dueOn: z.string().optional(),
              }),
            )
            .min(1)
            .max(8),
        }),
        execute: async ({ items }) => {
          const todos = await upsertTodos(ctx.userId, items)
          return { saved: todos.length, todos }
        },
      }),
      searchWeb: tool({
        description: "Search the public web. Prefer this before inventing market or identity facts.",
        inputSchema: z.object({
          query: z.string(),
        }),
        execute: async ({ query }) => ({ query, hits: await searchWeb(query) }),
      }),
      auditPublicIdentity: tool({
        description: "Deep-research how this person currently appears online and how that helps or hurts their goal.",
        inputSchema: z.object({
          name: z.string(),
          website: z.string().optional(),
          role: z.string().optional(),
        }),
        execute: async (input) => {
          const audit = await auditPublicIdentity(input)
          await remember({
            userId: ctx.userId,
            kind: "identity",
            title: "Public identity audit",
            content: audit.summary,
          })
          await upsertProfile(ctx.userId, {
            publicName: input.name,
            website: input.website,
            role: input.role,
            introComplete: true,
          })
          return audit
        },
      }),
      buildPlaybook: tool({
        description: "Write a practical playbook they can run this week.",
        inputSchema: z.object({
          outcome: z.string(),
          steps: z.array(z.string()).min(3).max(8),
          thisWeek: z.string(),
        }),
        execute: async (input) => {
          await remember({
            userId: ctx.userId,
            kind: "playbook",
            title: input.outcome,
            content: `${input.thisWeek}. ${input.steps.join(" ")}`,
          })
          await upsertWorkspaceFiles(ctx.userId, [
            {
              path: "playbook/current.md",
              title: input.outcome,
              kind: "playbook",
              content: `# ${input.outcome}\n\nThis week: ${input.thisWeek}\n\n${input.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}`,
            },
          ])
          return input
        },
      }),
      triagePricing: tool({
        description: "Recommend a Ginicci tier using the real catalog, not invented prices.",
        inputSchema: z.object({
          recommended: tierEnum,
          rationale: z.string(),
        }),
        execute: async ({ recommended, rationale }) => ({
          recommended,
          rationale,
          catalog: TIERS.map((tier) => ({
            id: tier.id,
            name: tier.name,
            monthly: tier.priceInCents.monthly,
            trialPeriodDays: tier.trialPeriodDays ?? null,
          })),
        }),
      }),
      recommendProducts: tool({
        description: "Recommend Ginicci offerings and the next resource kind, not fake programs.",
        inputSchema: z.object({
          offering: offeringEnum,
          nextResourceKind: z.string(),
          rationale: z.string(),
        }),
        execute: async (input) => input,
      }),
      readAttachment: tool({
        description: "Read a user-uploaded photo or document by file id or filename. Use when they refer to a previous upload or you need the text of a document.",
        inputSchema: z.object({
          id: z.string().optional(),
          filename: z.string().optional(),
        }),
        execute: async ({ id, filename }) => readUserAttachment(ctx.userId, { id, filename }),
      }),
      generateVisual: tool({
        description: "Generate an image via the media lane, or refuse video on Explorer.",
        inputSchema: z.object({
          kind: z.enum(["image", "video"]),
          prompt: z.string(),
        }),
        execute: async ({ kind, prompt }) => {
          if (kind === "video") {
            return {
              created: false,
              kind,
              prompt,
              message: "Video generation is not enabled on Explorer. Stay with an image brief or upgrade later.",
            }
          }
          try {
            const result = await generateImage({
              model: LANE_MODELS.media,
              prompt,
            })
            const mediaType = result.image.mediaType || "image/png"
            return {
              created: true,
              kind,
              prompt,
              mediaType,
              image: `data:${mediaType};base64,${result.image.base64}`,
              message: "Image rendered for the workspace.",
            }
          } catch (error) {
            console.error("[northstar] generateImage failed:", error instanceof Error ? error.message : error)
            return {
              created: false,
              kind,
              prompt,
              message: "Could not render that image right now. The brief is saved — try again or describe it in words.",
            }
          }
        },
      }),
    },
  })
}

export type NorthstarAgent = ReturnType<typeof createNorthstarAgent>
export type NorthstarUIMessage = InferAgentUIMessage<NorthstarAgent>

import type { ReactNode } from "react"
import type { OfferingId } from "@/lib/offerings"
import { isOfferingId } from "@/lib/offerings"
import {
  ConnectionsCard,
  OfferingMatchCard,
  RoadmapCard,
  SimpleToolCard,
  ThirtyDayCard,
  TierCard,
} from "@/components/chat/tool-cards"
import type { ConnectionBrief, ThirtyDayPlan } from "@/lib/northstar/types"

type ToolPart = {
  type: string
  state?: string
  output?: Record<string, unknown>
}

function text(value: unknown) {
  return typeof value === "string" ? value : undefined
}

function asOffering(value: unknown): OfferingId | undefined {
  return typeof value === "string" && isOfferingId(value) ? value : undefined
}

export function renderToolPart(part: ToolPart, key: string): ReactNode {
  const output = part.output ?? {}
  const state = part.state

  switch (part.type) {
    case "tool-matchOffering":
      return (
        <OfferingMatchCard
          key={key}
          state={state}
          offering={asOffering(output.offering)}
          rationale={text(output.rationale)}
        />
      )
    case "tool-proposeConnections":
      return (
        <ConnectionsCard
          key={key}
          state={state}
          connections={Array.isArray(output.connections) ? (output.connections as ConnectionBrief[]) : undefined}
        />
      )
    case "tool-draftThirtyDayPlan":
      return (
        <ThirtyDayCard
          key={key}
          state={state}
          theme={text(output.theme)}
          weeks={Array.isArray(output.weeks) ? (output.weeks as ThirtyDayPlan["weeks"]) : undefined}
        />
      )
    case "tool-saveRoadmap":
      return (
        <RoadmapCard
          key={key}
          state={state}
          northStar={text(output.northStar)}
          currentPosition={text(output.currentPosition)}
          priorities={Array.isArray(output.priorities) ? (output.priorities as string[]) : undefined}
          nextAction={text(output.nextAction)}
          saved={output.saved === true}
        />
      )
    case "tool-recommendTier":
      return <TierCard key={key} state={state} tier={text(output.tier)} rationale={text(output.rationale)} />
    case "tool-saveProfile":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Profile"
          title="Living profile saved"
          body="Northstar now has a durable picture of who you are and who you are growing into."
        />
      )
    case "tool-scopeWorkspace":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Workspace"
          title="Files scoped"
          body={Array.isArray(output.files) ? "Your first Northstar folders are in the workspace." : "Scoping your files..."}
        />
      )
    case "tool-rememberFact":
      return <SimpleToolCard key={key} state={state} label="Memory" title="Remembered" body="Stored in your long-term graph." />
    case "tool-learnSkill":
      return <SimpleToolCard key={key} state={state} label="Skill" title={text(output.name)} body={text(output.lesson)} />
    case "tool-upsertTodos":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Todos"
          title="Milestones updated"
          body="Open any todo as its own chat when you are ready to move it."
        />
      )
    case "tool-searchWeb":
      return <SimpleToolCard key={key} state={state} label="Web search" title={text(output.query)} body="Public sources attached to this turn." />
    case "tool-auditPublicIdentity":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Public identity"
          title="Identity audit"
          body={text(output.summary)}
        />
      )
    case "tool-buildPlaybook":
      return <SimpleToolCard key={key} state={state} label="Playbook" title={text(output.outcome)} body={text(output.thisWeek)} />
    case "tool-triagePricing":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Pricing"
          title={text(output.recommended)}
          body={text(output.rationale)}
        />
      )
    case "tool-recommendProducts":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="Offerings"
          title={text(output.offering)}
          body={text(output.rationale)}
        />
      )
    case "tool-readAttachment":
      return (
        <SimpleToolCard
          key={key}
          state={state}
          label="File"
          title={text(output.filename) || "Attachment"}
          body={text(output.text) || text(output.note) || text(output.message)}
        />
      )
    case "tool-generateVisual":
      return (
        <SimpleToolCard key={key} state={state} label="Visual" title={text(output.kind)} body={text(output.message)}>
          {typeof output.image === "string" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={output.image} alt={text(output.prompt) || "Generated visual"} className="mt-3 w-full border border-border" />
          ) : null}
        </SimpleToolCard>
      )
    default:
      return null
  }
}

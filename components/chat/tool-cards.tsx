import { Briefcase, GraduationCap, Handshake, BookOpen, Check, Loader2 } from "lucide-react"
import type { OfferingId } from "@/lib/offerings"
import { getOffering } from "@/lib/offerings"
import { cn } from "@/lib/utils"

function ToolFrame({
  label,
  children,
  state,
}: {
  label: string
  children: React.ReactNode
  state?: string
}) {
  const pending = state === "input-streaming" || state === "input-available"
  return (
    <div className="my-3 border border-border bg-card/80">
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">{label}</p>
        {pending ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <Loader2 className="size-3 animate-spin" />
            Working
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <Check className="size-3 text-[#eca8d6]" />
            Done
          </span>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

const offeringIcons: Record<OfferingId, typeof Briefcase> = {
  business: Briefcase,
  career: GraduationCap,
  partnerships: Handshake,
  knowledge: BookOpen,
}

export function OfferingMatchCard({
  offering,
  rationale,
  state,
}: {
  offering?: OfferingId
  rationale?: string
  state?: string
}) {
  const meta = offering ? getOffering(offering) : undefined
  const Icon = offering ? offeringIcons[offering] : Briefcase
  return (
    <ToolFrame label="Offering match" state={state}>
      {meta ? (
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 size-4 text-[#eca8d6]" />
          <div>
            <p className="font-display text-xl">{meta.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{rationale || meta.description}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Matching you to a Ginicci path...</p>
      )}
    </ToolFrame>
  )
}

export function ConnectionsCard({
  connections,
  state,
}: {
  connections?: Array<{ kind: string; who: string; why: string; howToStart: string }>
  state?: string
}) {
  return (
    <ToolFrame label="Recommended connections" state={state}>
      {connections?.length ? (
        <ul className="space-y-4">
          {connections.map((connection) => (
            <li key={`${connection.kind}-${connection.who}`} className="border-l-2 border-[#eca8d6] pl-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">{connection.kind}</p>
              <p className="mt-1 text-sm font-medium">{connection.who}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{connection.why}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Start: {connection.howToStart}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Preparing connection briefs...</p>
      )}
    </ToolFrame>
  )
}

export function ThirtyDayCard({
  theme,
  weeks,
  state,
}: {
  theme?: string
  weeks?: Array<{ week: string; focus: string }>
  state?: string
}) {
  return (
    <ToolFrame label="30-day plan" state={state}>
      {theme ? <p className="mb-4 font-display text-xl">{theme}</p> : null}
      {weeks?.length ? (
        <ol className="space-y-3">
          {weeks.map((week) => (
            <li key={week.week} className="grid grid-cols-[88px_1fr] gap-3 text-sm">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{week.week}</span>
              <span className="leading-6 text-muted-foreground">{week.focus}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">Drafting the next thirty days...</p>
      )}
    </ToolFrame>
  )
}

export function RoadmapCard({
  northStar,
  currentPosition,
  priorities,
  nextAction,
  saved,
  needsAccount,
  state,
}: {
  northStar?: string
  currentPosition?: string
  priorities?: string[]
  nextAction?: string
  saved?: boolean
  needsAccount?: boolean
  state?: string
}) {
  return (
    <ToolFrame label="Northstar roadmap" state={state}>
      {northStar ? (
        <div className="space-y-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">North star</p>
            <p className="mt-1 font-display text-2xl leading-snug">{northStar}</p>
          </div>
          {currentPosition ? (
            <p className="text-sm leading-6 text-muted-foreground">{currentPosition}</p>
          ) : null}
          {priorities?.length ? (
            <ol className="space-y-2">
              {priorities.map((priority, index) => (
                <li key={`${index}-${priority}`} className="flex gap-3 text-sm leading-6">
                  <span className="font-mono text-[10px] text-[#eca8d6]">{String(index + 1).padStart(2, "0")}</span>
                  <span>{priority}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {nextAction ? (
            <p className="border-t border-border pt-3 text-sm">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">Next action</span>
              <span className="mt-1 block">{nextAction}</span>
            </p>
          ) : null}
          {needsAccount ? (
            <p className="text-xs text-[#eca8d6]">Create an account to keep this in your workspace.</p>
          ) : saved ? (
            <p className={cn("text-xs text-muted-foreground")}>Saved to your member workspace.</p>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Shaping your roadmap...</p>
      )}
    </ToolFrame>
  )
}

export function TierCard({
  tier,
  rationale,
  state,
}: {
  tier?: string
  rationale?: string
  state?: string
}) {
  const label = tier ? tier[0]?.toUpperCase() + tier.slice(1) : "Tier"
  return (
    <ToolFrame label="Recommended start" state={state}>
      {tier ? (
        <div>
          <p className="font-display text-2xl">{label}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{rationale}</p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Choosing a starting tier...</p>
      )}
    </ToolFrame>
  )
}

export function SimpleToolCard({
  label,
  title,
  body,
  state,
  children,
}: {
  label: string
  title?: string
  body?: string
  state?: string
  children?: React.ReactNode
}) {
  return (
    <ToolFrame label={label} state={state}>
      {title ? <p className="font-display text-xl">{title}</p> : null}
      {body ? <p className={`text-sm leading-6 text-muted-foreground ${title ? "mt-2" : ""}`}>{body}</p> : null}
      {children}
      {!title && !body && !children ? <p className="text-sm text-muted-foreground">Working...</p> : null}
    </ToolFrame>
  )
}

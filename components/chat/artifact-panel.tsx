"use client"

import Link from "next/link"
import { Check, Save } from "lucide-react"
import { saveRoadmap } from "@/app/actions/roadmap"
import { Button } from "@/components/ui/button"
import { getOffering } from "@/lib/offerings"
import type { ConnectionBrief, NorthstarRoadmap, ThirtyDayPlan } from "@/lib/northstar/types"
import { useState } from "react"

export function ArtifactPanel({
  signedIn,
  roadmap,
  connections,
  plan,
  onRoadmapChange,
}: {
  signedIn: boolean
  roadmap: NorthstarRoadmap
  connections: ConnectionBrief[]
  plan: ThirtyDayPlan | null
  onRoadmapChange: (roadmap: NorthstarRoadmap) => void
}) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [error, setError] = useState("")
  const offering = getOffering(roadmap.offering)

  async function handleSave() {
    if (!signedIn) {
      window.location.href = "/sign-up"
      return
    }
    setStatus("saving")
    setError("")
    try {
      await saveRoadmap({
        northStar: roadmap.northStar,
        currentPosition: roadmap.currentPosition,
        priorities: roadmap.priorities,
        nextAction: roadmap.nextAction,
        nextActionComplete: roadmap.nextActionComplete,
        offering: roadmap.offering,
        connections: connections.map((item) => `${item.kind}: ${item.who}`),
        thirtyDayPlan: plan ? [plan.theme, ...plan.weeks.map((week) => `${week.week}: ${week.focus}`)].join("\n") : roadmap.thirtyDayPlan,
        recommendedTier: roadmap.recommendedTier,
      })
      setStatus("saved")
    } catch (cause) {
      setStatus("error")
      setError(cause instanceof Error ? cause.message : "Unable to save your roadmap.")
    }
  }

  const ready = Boolean(roadmap.northStar && roadmap.nextAction && roadmap.priorities.filter(Boolean).length === 3)

  return (
    <aside className="flex h-full min-h-0 flex-col border-l border-border bg-card/40">
      <div className="border-b border-border px-5 py-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eca8d6]">Your Northstar</p>
        <h2 className="mt-2 font-display text-2xl leading-tight">A plan you can work.</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {offering
            ? `Northstar is shaping this around ${offering.title.toLowerCase()}.`
            : "As Northstar learns, your offering, roadmap, and next move land here."}
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">North star</span>
          <textarea
            value={roadmap.northStar}
            onChange={(event) => onRoadmapChange({ ...roadmap, northStar: event.target.value })}
            rows={3}
            placeholder="The outcome you are working toward..."
            className="mt-2 w-full resize-none border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[#eca8d6]"
          />
        </label>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Three priorities</p>
          <div className="mt-2 space-y-2">
            {roadmap.priorities.map((priority, index) => (
              <input
                key={index}
                value={priority}
                onChange={(event) =>
                  onRoadmapChange({
                    ...roadmap,
                    priorities: roadmap.priorities.map((item, itemIndex) =>
                      itemIndex === index ? event.target.value : item,
                    ),
                  })
                }
                placeholder={`Priority ${index + 1}`}
                className="w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[#eca8d6]"
              />
            ))}
          </div>
        </div>

        <label className="block">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Next action</span>
          <input
            value={roadmap.nextAction}
            onChange={(event) => onRoadmapChange({ ...roadmap, nextAction: event.target.value })}
            placeholder="The one action that moves this forward..."
            className="mt-2 w-full border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[#eca8d6]"
          />
        </label>

        <label className="flex cursor-pointer gap-3 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
          <input
            type="checkbox"
            checked={roadmap.nextActionComplete}
            onChange={(event) => onRoadmapChange({ ...roadmap, nextActionComplete: event.target.checked })}
            className="mt-1 size-4 accent-[#eca8d6]"
          />
          <span>{roadmap.nextAction || "Mark the next action complete when it ships."}</span>
        </label>

        {connections.length > 0 ? (
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Who to meet</p>
            <ul className="mt-3 space-y-3">
              {connections.map((connection) => (
                <li key={`${connection.kind}-${connection.who}`} className="text-sm">
                  <span className="text-[#eca8d6]">{connection.kind}</span>
                  <span className="mt-0.5 block text-muted-foreground">{connection.who}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {plan ? (
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">30 days</p>
            <p className="mt-2 text-sm leading-6">{plan.theme}</p>
          </div>
        ) : null}
      </div>

      <div className="border-t border-border p-5">
        <Button onClick={handleSave} disabled={status === "saving" || !ready} className="w-full gap-2">
          {status === "saved" ? <Check className="size-4" /> : <Save className="size-4" />}
          {signedIn
            ? status === "saving"
              ? "Saving..."
              : status === "saved"
                ? "Roadmap saved"
                : "Save to workspace"
            : "Create account to save"}
        </Button>
        {status === "error" ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {signedIn ? (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Builder includes a 14-day trial.{" "}
            <Link href="/checkout?tier=builder&interval=annual" className="underline underline-offset-4">
              Continue
            </Link>
          </p>
        ) : (
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Already a member?{" "}
            <Link href="/sign-in" className="underline underline-offset-4">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </aside>
  )
}

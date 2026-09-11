"use client"

import { useState } from "react"
import { Check, Save } from "lucide-react"
import { saveRoadmap } from "@/app/actions/roadmap"
import { Button } from "@/components/ui/button"

type Roadmap = {
  northStar: string
  priorities: string[]
  nextAction: string
  nextActionComplete: boolean
}

export function RoadmapWorkspace({ name, roadmap }: { name: string; roadmap: Roadmap | null }) {
  const [northStar, setNorthStar] = useState(roadmap?.northStar ?? "")
  const [priorities, setPriorities] = useState(() => Array.from({ length: 3 }, (_, index) => roadmap?.priorities[index] ?? ""))
  const [nextAction, setNextAction] = useState(roadmap?.nextAction ?? "")
  const [nextActionComplete, setNextActionComplete] = useState(roadmap?.nextActionComplete ?? false)
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const [error, setError] = useState("")

  async function handleSave() {
    setStatus("saving")
    setError("")
    try {
      await saveRoadmap({ northStar, priorities, nextAction, nextActionComplete })
      setStatus("saved")
    } catch (cause) {
      setStatus("error")
      setError(cause instanceof Error ? cause.message : "Unable to save your roadmap.")
    }
  }

  return (
    <main className="keyboard-safe-page bg-background px-6 py-10 lg:px-12 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-border pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-primary">Northstar / member workspace</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-6xl">Make the next move clear.</h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">{name}, turn your Northstar conversation into one focused operating plan. Save it, work it, and return when your direction changes.</p>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-6 border border-border bg-card p-6 sm:p-8">
            <label className="block">
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Your north star</span>
              <textarea value={northStar} onChange={(event) => setNorthStar(event.target.value)} rows={3} placeholder="The outcome you are working toward..." className="mt-3 w-full resize-none border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary md:text-sm" />
            </label>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Three priorities</p>
              <div className="mt-3 space-y-3">
                {priorities.map((priority, index) => <input key={index} value={priority} onChange={(event) => setPriorities((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} placeholder={`Priority ${index + 1}`} className="w-full border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary md:text-sm" />)}
              </div>
            </div>
            <label className="block">
              <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Next action</span>
              <input value={nextAction} onChange={(event) => setNextAction(event.target.value)} placeholder="The one action that moves this forward..." className="mt-3 w-full border border-border bg-background px-4 py-3 text-base outline-none focus:border-primary md:text-sm" />
            </label>
          </div>

          <aside className="h-fit border border-border bg-card p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">This week</p>
            <h2 className="mt-3 font-display text-2xl">Ship one meaningful move.</h2>
            <label className="mt-6 flex cursor-pointer gap-3 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
              <input type="checkbox" checked={nextActionComplete} onChange={(event) => setNextActionComplete(event.target.checked)} className="mt-1 size-4 accent-primary" />
              <span>{nextAction || "Define your next action to keep momentum visible."}</span>
            </label>
            <Button onClick={handleSave} disabled={status === "saving"} className="mt-7 w-full gap-2">
              {status === "saved" ? <Check className="size-4" /> : <Save className="size-4" />}
              {status === "saving" ? "Saving..." : status === "saved" ? "Roadmap saved" : "Save roadmap"}
            </Button>
            {status === "error" ? <p role="alert" className="mt-4 text-sm text-destructive">{error}</p> : null}
          </aside>
        </section>
      </div>
    </main>
  )
}

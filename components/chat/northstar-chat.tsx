"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { ArrowUp, Square } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { saveConversation } from "@/app/actions/conversation"
import { saveRoadmap } from "@/app/actions/roadmap"
import { ArtifactPanel } from "@/components/chat/artifact-panel"
import {
  ConnectionsCard,
  OfferingMatchCard,
  RoadmapCard,
  ThirtyDayCard,
  TierCard,
} from "@/components/chat/tool-cards"
import { Button } from "@/components/ui/button"
import { OFFERINGS } from "@/lib/offerings"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"
import { emptyRoadmap, type ConnectionBrief, type NorthstarRoadmap, type ThirtyDayPlan } from "@/lib/northstar/types"
import { cn } from "@/lib/utils"

function createConversationId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `ns_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

function textFromParts(message: NorthstarUIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("")
}

function latestToolOutput<T>(messages: NorthstarUIMessage[], type: string): T | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const parts = messages[index]?.parts ?? []
    for (let partIndex = parts.length - 1; partIndex >= 0; partIndex -= 1) {
      const part = parts[partIndex]
      if (part.type === type && "state" in part && part.state === "output-available" && "output" in part) {
        return part.output as T
      }
    }
  }
  return null
}

export function NorthstarChat({
  variant = "onboarding",
  signedIn,
  userName,
  conversationId,
  initialMessages = [],
  initialRoadmap,
}: {
  variant?: "onboarding" | "workspace"
  signedIn: boolean
  userName?: string
  conversationId?: string
  initialMessages?: NorthstarUIMessage[]
  initialRoadmap?: NorthstarRoadmap | null
}) {
  const [input, setInput] = useState("")
  const [roadmap, setRoadmap] = useState<NorthstarRoadmap>(initialRoadmap ?? emptyRoadmap())
  const threadRef = useRef<HTMLDivElement>(null)
  const idRef = useRef(conversationId ?? createConversationId())

  const { messages, sendMessage, status, stop, error, regenerate } = useChat<NorthstarUIMessage>({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    messages: initialMessages,
    onFinish: ({ messages: nextMessages }) => {
      if (!signedIn) return
      void saveConversation({ conversationId: idRef.current, messages: nextMessages })
    },
  })

  const offeringMatch = latestToolOutput<{ offering: NorthstarRoadmap["offering"]; rationale: string }>(
    messages,
    "tool-matchOffering",
  )
  const connectionResult = latestToolOutput<{ connections: ConnectionBrief[] }>(messages, "tool-proposeConnections")
  const planResult = latestToolOutput<ThirtyDayPlan>(messages, "tool-draftThirtyDayPlan")
  const savedRoadmap = latestToolOutput<{
    northStar: string
    currentPosition: string
    priorities: string[]
    nextAction: string
    offering?: NorthstarRoadmap["offering"]
    recommendedTier?: string
    saved?: boolean
    needsAccount?: boolean
  }>(messages, "tool-saveRoadmap")
  const tierResult = latestToolOutput<{ tier: string; rationale: string }>(messages, "tool-recommendTier")

  useEffect(() => {
    if (!savedRoadmap) return
    setRoadmap((current) => ({
      ...current,
      northStar: savedRoadmap.northStar || current.northStar,
      currentPosition: savedRoadmap.currentPosition || current.currentPosition,
      priorities:
        savedRoadmap.priorities?.length === 3
          ? savedRoadmap.priorities
          : current.priorities,
      nextAction: savedRoadmap.nextAction || current.nextAction,
      offering: savedRoadmap.offering ?? offeringMatch?.offering ?? current.offering,
      recommendedTier: savedRoadmap.recommendedTier || current.recommendedTier,
    }))
  }, [savedRoadmap, offeringMatch?.offering])

  useEffect(() => {
    if (!offeringMatch?.offering) return
    setRoadmap((current) =>
      current.offering === offeringMatch.offering ? current : { ...current, offering: offeringMatch.offering },
    )
  }, [offeringMatch?.offering])

  useEffect(() => {
    if (!tierResult?.tier) return
    setRoadmap((current) =>
      current.recommendedTier === tierResult.tier ? current : { ...current, recommendedTier: tierResult.tier },
    )
  }, [tierResult?.tier])

  useEffect(() => {
    const node = threadRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
  }, [messages, status])

  const busy = status === "submitted" || status === "streaming"
  const connections = connectionResult?.connections ?? []
  const plan = planResult

  const greeting = useMemo(() => {
    if (variant === "workspace" && userName) {
      return `${userName}, pick up where you left off — or start a new line of work.`
    }
    return "Tell Northstar what you are building, changing, or trying to become. We will make the direction clear, then put a plan under it."
  }, [variant, userName])

  function submit(text = input) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value })
    setInput("")
  }

  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex min-h-0 flex-col">
        <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-3xl flex-col gap-8">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#eca8d6]">
                  Northstar / {variant === "workspace" ? "workspace" : "onboarding"}
                </p>
                <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">Let&apos;s find your next move.</h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{greeting}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {OFFERINGS.map((offering) => (
                  <button
                    key={offering.id}
                    type="button"
                    onClick={() => submit(offering.prompt)}
                    className="border border-border bg-card/60 p-4 text-left transition-colors hover:border-[#eca8d6]/60 hover:bg-card"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">
                      {offering.number} {offering.shortTitle}
                    </span>
                    <span className="mt-2 block font-display text-xl">{offering.title}</span>
                    <span className="mt-2 block text-sm leading-6 text-muted-foreground">{offering.nextMove}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-6 pb-8">
              {messages.map((message) => (
                <article key={message.id} className={cn("max-w-2xl", message.role === "user" ? "ml-auto" : "mr-auto w-full")}>
                  {message.role === "user" ? (
                    <div className="bg-primary/10 px-4 py-3 text-sm leading-7">{textFromParts(message)}</div>
                  ) : (
                    <div>
                      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">Northstar</p>
                      {message.parts.map((part, index) => {
                        if (part.type === "text" && part.text) {
                          return (
                            <div key={`${message.id}-text-${index}`} className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                              {part.text}
                            </div>
                          )
                        }
                        if (part.type === "tool-matchOffering") {
                          return (
                            <OfferingMatchCard
                              key={`${message.id}-offer-${index}`}
                              state={part.state}
                              offering={"output" in part && part.output ? part.output.offering : undefined}
                              rationale={"output" in part && part.output ? part.output.rationale : undefined}
                            />
                          )
                        }
                        if (part.type === "tool-proposeConnections") {
                          return (
                            <ConnectionsCard
                              key={`${message.id}-conn-${index}`}
                              state={part.state}
                              connections={"output" in part && part.output ? part.output.connections : undefined}
                            />
                          )
                        }
                        if (part.type === "tool-draftThirtyDayPlan") {
                          return (
                            <ThirtyDayCard
                              key={`${message.id}-plan-${index}`}
                              state={part.state}
                              theme={"output" in part && part.output ? part.output.theme : undefined}
                              weeks={"output" in part && part.output ? part.output.weeks : undefined}
                            />
                          )
                        }
                        if (part.type === "tool-saveRoadmap") {
                          const output = "output" in part ? part.output : undefined
                          return (
                            <RoadmapCard
                              key={`${message.id}-map-${index}`}
                              state={part.state}
                              northStar={output?.northStar}
                              currentPosition={output?.currentPosition}
                              priorities={output?.priorities}
                              nextAction={output?.nextAction}
                              saved={output?.saved}
                              needsAccount={output?.needsAccount}
                            />
                          )
                        }
                        if (part.type === "tool-recommendTier") {
                          return (
                            <TierCard
                              key={`${message.id}-tier-${index}`}
                              state={part.state}
                              tier={"output" in part && part.output ? part.output.tier : undefined}
                              rationale={"output" in part && part.output ? part.output.rationale : undefined}
                            />
                          )
                        }
                        if (part.type === "step-start") return null
                        return null
                      })}
                    </div>
                  )}
                </article>
              ))}
              {busy ? (
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">
                  {status === "submitted" ? "Northstar is on it..." : "Northstar is working..."}
                </p>
              ) : null}
              {error ? (
                <div className="border border-destructive/40 bg-destructive/10 p-4 text-sm">
                  <p>Northstar could not finish that reply. Try again in a moment.</p>
                  <Button className="mt-3" size="sm" variant="outline" onClick={() => regenerate()}>
                    Retry
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="border-t border-border bg-background/80 px-5 py-4 sm:px-8">
          <form
            className="mx-auto flex max-w-3xl items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  submit()
                }
              }}
              placeholder="Tell Northstar where you are starting..."
              rows={1}
              aria-label="Message Northstar"
              className="min-h-12 max-h-40 flex-1 resize-none bg-background px-4 py-3 text-sm outline-none ring-1 ring-border focus:ring-[#eca8d6]"
            />
            {busy ? (
              <Button type="button" variant="outline" onClick={() => stop()} aria-label="Stop generating">
                <Square className="size-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={!input.trim()} aria-label="Send message">
                <ArrowUp className="size-4" />
              </Button>
            )}
          </form>
          {roadmap.northStar ? (
            <div className="mx-auto mt-3 flex max-w-3xl items-center justify-between gap-3 lg:hidden">
              <p className="truncate text-xs text-muted-foreground">{roadmap.northStar}</p>
              {signedIn ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void saveRoadmap({
                      northStar: roadmap.northStar,
                      currentPosition: roadmap.currentPosition,
                      priorities: roadmap.priorities,
                      nextAction: roadmap.nextAction,
                      nextActionComplete: roadmap.nextActionComplete,
                      offering: roadmap.offering,
                      connections: connections.map((item) => `${item.kind}: ${item.who}`),
                      thirtyDayPlan: plan
                        ? [plan.theme, ...plan.weeks.map((week) => `${week.week}: ${week.focus}`)].join("\n")
                        : roadmap.thirtyDayPlan,
                      recommendedTier: roadmap.recommendedTier,
                    })
                  }
                >
                  Save
                </Button>
              ) : (
                <Button asChild size="sm">
                  <Link href="/sign-up">Save</Link>
                </Button>
              )}
            </div>
          ) : null}
        </div>
      </section>

      <div className="hidden min-h-0 lg:block">
        <ArtifactPanel
          signedIn={signedIn}
          roadmap={roadmap}
          connections={connections}
          plan={plan}
          onRoadmapChange={setRoadmap}
        />
      </div>
    </div>
  )
}

"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  usePromptInputController,
} from "@/components/ai-elements/prompt-input"
import { saveConversation } from "@/app/actions/conversation"
import { ArtifactPanel } from "@/components/chat/artifact-panel"
import {
  ConnectionsCard,
  OfferingMatchCard,
  RoadmapCard,
  ThirtyDayCard,
  TierCard,
} from "@/components/chat/tool-cards"
import { Button } from "@/components/ui/button"
import { Mic, MicOff } from "lucide-react"
import { OFFERINGS } from "@/lib/offerings"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"
import type { NorthstarMember } from "@/lib/northstar/members"
import { emptyRoadmap, type ConnectionBrief, type NorthstarRoadmap, type ThirtyDayPlan } from "@/lib/northstar/types"

function createConversationId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `ns_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

type SpeechRecognitionInstance = {
  continuous: boolean
  interimResults: boolean
  lang: string
  start: () => void
  stop: () => void
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
  onresult: ((event: {
    resultIndex: number
    results: ArrayLike<ArrayLike<{ transcript: string; isFinal: boolean }>>
  }) => void) | null
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

function VoicePromptButton({ disabled }: { disabled?: boolean }) {
  const { textInput } = usePromptInputController()
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const baseTextRef = useRef("")
  const [recording, setRecording] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => () => recognitionRef.current?.stop(), [])

  function startRecording() {
    if (disabled || recording) return
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition
    if (!Recognition) {
      setMessage("Voice input is not supported in this browser.")
      return
    }

    const recognition = new Recognition()
    baseTextRef.current = textInput.value.trim()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = "en-US"
    recognition.onstart = () => {
      setMessage(null)
      setRecording(true)
    }
    recognition.onresult = (event) => {
      let transcript = ""
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index]?.[0]?.transcript ?? ""
      }
      const prefix = baseTextRef.current ? `${baseTextRef.current} ` : ""
      textInput.setInput(`${prefix}${transcript}`.trim())
    }
    recognition.onerror = (event) => {
      setRecording(false)
      setMessage(event.error === "not-allowed" ? "Microphone access was blocked." : "Could not hear that. Try again.")
    }
    recognition.onend = () => {
      setRecording(false)
      recognitionRef.current = null
    }
    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      setRecording(false)
      setMessage("Voice input could not start. Try again.")
    }
  }

  function stopRecording() {
    recognitionRef.current?.stop()
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="icon"
        variant={recording ? "default" : "ghost"}
        disabled={disabled}
        aria-label={recording ? "Release to stop voice input" : "Hold to speak"}
        aria-pressed={recording}
        title={message ?? (recording ? "Release to stop" : "Hold to speak")}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          startRecording()
        }}
        onPointerUp={stopRecording}
        onPointerCancel={stopRecording}
        onKeyDown={(event) => {
          if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
            event.preventDefault()
            startRecording()
          }
        }}
        onKeyUp={(event) => {
          if (event.key === "Enter" || event.key === " ") stopRecording()
        }}
      >
        {recording ? <MicOff data-icon="inline-start" /> : <Mic data-icon="inline-start" />}
      </Button>
      {recording ? <span className="sr-only" aria-live="polite">Listening</span> : null}
      {message ? <span className="sr-only" role="status">{message}</span> : null}
    </div>
  )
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
  userName,
  conversationId,
  initialMessages = [],
  initialRoadmap,
  member,
}: {
  userName?: string
  conversationId?: string
  initialMessages?: NorthstarUIMessage[]
  initialRoadmap?: NorthstarRoadmap | null
  member?: NorthstarMember | null
}) {
  const [roadmap, setRoadmap] = useState<NorthstarRoadmap>(initialRoadmap ?? emptyRoadmap())
  const [firstScopeReady, setFirstScopeReady] = useState(Boolean(member?.firstScopeAt || initialRoadmap?.northStar))
  const idRef = useRef(conversationId ?? createConversationId())

  const { messages, sendMessage, status, stop, error, regenerate } = useChat<NorthstarUIMessage>({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    messages: initialMessages,
    onFinish: ({ messages: nextMessages }) => {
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
    firstScope?: boolean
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
    if (savedRoadmap.saved) setFirstScopeReady(true)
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

  const busy = status === "submitted" || status === "streaming"
  const connections = connectionResult?.connections ?? []
  const plan = planResult

  const greeting = useMemo(() => {
    if (userName) {
      return `${userName}, pick up where you left off — or start a new line of work.`
    }
    return "Tell Northstar what you are building, changing, or trying to become. We will make the direction clear, then put a plan under it."
  }, [userName])

  function submit(text: string) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value })
  }

  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex min-h-0 flex-col">
        <Conversation className="min-h-0">
          <ConversationContent className="px-5 py-6 sm:px-8">
            {messages.length === 0 ? (
              <ConversationEmptyState
                className="mx-auto max-w-3xl items-stretch p-0 text-left"
                title=""
                description=""
              >
                <div className="flex flex-col gap-8">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#eca8d6]">
                      Northstar / workspace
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
              </ConversationEmptyState>
            ) : (
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-8">
                {messages.map((message) => (
                  <Message key={message.id} from={message.role}>
                    <MessageContent className={message.role === "user" ? "" : "w-full max-w-none"}>
                      {message.role === "assistant" ? (
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">Northstar</p>
                      ) : null}
                      {message.parts.map((part, index) => {
                        if (part.type === "text" && part.text) {
                          return (
                            <MessageResponse key={`${message.id}-text-${index}`}>
                              {part.text}
                            </MessageResponse>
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
                    </MessageContent>
                  </Message>
                ))}
                {busy ? (
                  <div
                    className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]"
                    aria-live="polite"
                    aria-label={status === "submitted" ? "Northstar is preparing a response" : "Northstar is streaming a response"}
                  >
                    <span aria-hidden="true" className="flex gap-1">
                      <span className="size-1 animate-pulse rounded-full bg-current [animation-delay:-200ms]" />
                      <span className="size-1 animate-pulse rounded-full bg-current [animation-delay:-100ms]" />
                      <span className="size-1 animate-pulse rounded-full bg-current" />
                    </span>
                    {status === "submitted" ? "Northstar is on it..." : "Northstar is working..."}
                  </div>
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
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="composer-safe border-t border-border bg-background/80 px-5 pt-4 sm:px-8">
          <PromptInput
            className="mx-auto max-w-3xl"
            onSubmit={(message) => {
              submit(message.text)
            }}
          >
            <PromptInputBody>
              <PromptInputTextarea
                placeholder="Tell Northstar where you are starting..."
                aria-label="Message Northstar"
                enterKeyHint="send"
                autoComplete="off"
                className="text-base"
              />
            </PromptInputBody>
            <PromptInputFooter className="justify-end">
              <VoicePromptButton disabled={busy} />
              <PromptInputSubmit status={status} onStop={() => stop()} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </section>

      <div className="hidden min-h-0 lg:block">
        <ArtifactPanel
          roadmap={roadmap}
          connections={connections}
          plan={plan}
          onRoadmapChange={setRoadmap}
          firstScopeReady={firstScopeReady}
          memberTier={member?.tier ?? "explorer"}
          onSaved={() => setFirstScopeReady(true)}
        />
      </div>
    </div>
  )
}

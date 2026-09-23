"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationFollow,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message"
import { SpeechInput } from "@/components/ai-elements/speech-input"
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputFooter,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  usePromptInputController,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import { lastAssistantText, speakableText } from "@/lib/northstar/speakable"
import { Volume2, VolumeX } from "lucide-react"
import { saveConversation } from "@/app/actions/conversation"
import { ArtifactPanel } from "@/components/chat/artifact-panel"
import { Button } from "@/components/ui/button"
import { WorkspaceMobileNav } from "@/components/workspace/workspace-mobile"
import type { ReactNode } from "react"
import { OFFERINGS } from "@/lib/offerings"
import type { ChatStatus, FileUIPart } from "ai"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"
import type { AttachmentRecord } from "@/lib/northstar/attachments"
import type { NorthstarMember } from "@/lib/northstar/member-types"
import { renderToolPart } from "@/lib/northstar/ui-registry"
import { emptyRoadmap, type ConnectionBrief, type NorthstarRoadmap, type ThirtyDayPlan } from "@/lib/northstar/types"

function createConversationId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `ns_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

function AttachmentPreview() {
  const attachments = usePromptInputAttachments()
  if (attachments.files.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2 px-1 pb-2">
      {attachments.files.map((file) => (
        <button
          key={file.id}
          type="button"
          onClick={() => attachments.remove(file.id)}
          className="flex items-center gap-2 border border-border bg-card px-2 py-1 text-left text-xs"
          aria-label={`Remove ${file.filename || "file"}`}
        >
          {file.mediaType.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={file.url} alt="" className="size-8 object-cover" />
          ) : null}
          <span className="max-w-[140px] truncate">{file.filename || "File"}</span>
        </button>
      ))}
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
  milestoneTodoId,
  introComplete,
  workspaceRail,
  openTodos = 0,
}: {
  userName?: string
  conversationId?: string
  initialMessages?: NorthstarUIMessage[]
  initialRoadmap?: NorthstarRoadmap | null
  member?: NorthstarMember | null
  milestoneTodoId?: string | null
  introComplete?: boolean
  workspaceRail?: ReactNode
  openTodos?: number
}) {
  const [roadmap, setRoadmap] = useState<NorthstarRoadmap>(initialRoadmap ?? emptyRoadmap())
  const [firstScopeReady, setFirstScopeReady] = useState(Boolean(member?.firstScopeAt || initialRoadmap?.northStar))
  const [uploadError, setUploadError] = useState<string | null>(null)
  const idRef = useRef(conversationId ?? createConversationId())

  const { messages, sendMessage, status, stop, error, regenerate } = useChat<NorthstarUIMessage>({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: {
        conversationId: idRef.current,
        milestoneTodoId: milestoneTodoId ?? null,
      },
    }),
    messages: initialMessages,
    onFinish: ({ messages: nextMessages }) => {
      void saveConversation({
        conversationId: idRef.current,
        messages: nextMessages,
        kind: milestoneTodoId ? "milestone" : "chat",
        milestoneTodoId: milestoneTodoId ?? null,
      })
      void playReply(nextMessages)
    },
  })

  const offeringMatch = latestToolOutput<{ offering: NorthstarRoadmap["offering"]; rationale: string }>(
    messages,
    "tool-matchOffering",
  )
  const connectionResult = latestToolOutput<{ connections: ConnectionBrief[] }>(messages, "tool-proposeConnections")
  const planResult = latestToolOutput<ThirtyDayPlan>(messages, "tool-draftThirtyDayPlan")
  const playbook = latestToolOutput<{ outcome: string; thisWeek: string; steps?: string[] }>(messages, "tool-buildPlaybook")
  const visual = latestToolOutput<{ prompt: string; image?: string; message?: string }>(messages, "tool-generateVisual")
  const savedRoadmap = latestToolOutput<{
    northStar: string
    currentPosition: string
    priorities: string[]
    nextAction: string
    offering?: NorthstarRoadmap["offering"]
    recommendedTier?: string
    saved?: boolean
  }>(messages, "tool-saveRoadmap")

  useEffect(() => {
    if (!savedRoadmap) return
    setRoadmap((current) => ({
      ...current,
      northStar: savedRoadmap.northStar || current.northStar,
      currentPosition: savedRoadmap.currentPosition || current.currentPosition,
      priorities: savedRoadmap.priorities?.length === 3 ? savedRoadmap.priorities : current.priorities,
      nextAction: savedRoadmap.nextAction || current.nextAction,
      offering: savedRoadmap.offering ?? offeringMatch?.offering ?? current.offering,
      recommendedTier: savedRoadmap.recommendedTier || current.recommendedTier,
    }))
    if (savedRoadmap.saved) setFirstScopeReady(true)
  }, [savedRoadmap, offeringMatch?.offering])

  const busy = status === "submitted" || status === "streaming"
  const connections = connectionResult?.connections ?? []
  const plan = planResult

  const [speakReplies, setSpeakReplies] = useState(false)
  const [voiceError, setVoiceError] = useState<string | null>(null)
  const speakRepliesRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    speakRepliesRef.current = speakReplies
  }, [speakReplies])

  useEffect(() => {
    return () => {
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [])

  const greeting = useMemo(() => {
    if (introComplete && userName) {
      return `${userName}, pick up the thread — or start a new one.`
    }
    if (userName) {
      return `${userName}, what's the thing you want to move?`
    }
    return "Talk it through — type or use the mic. What's moving for you right now?"
  }, [userName, introComplete])

  async function playReply(messages: NorthstarUIMessage[]) {
    if (!speakRepliesRef.current) return
    const spoken = speakableText(lastAssistantText(messages))
    if (!spoken) return
    audioRef.current?.pause()
    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: spoken }),
      })
      if (!response.ok) return
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => {
        URL.revokeObjectURL(url)
        if (audioRef.current === audio) audioRef.current = null
      }
      await audio.play()
    } catch {
      // Playback is optional — keep the typed reply.
    }
  }

  async function submit(text: string, files: FileUIPart[] = []) {
    const value = text.trim()
    if ((!value && files.length === 0) || busy) return
    setUploadError(null)

    let uploaded: FileUIPart[] = []
    if (files.length > 0) {
      try {
        const response = await fetch("/api/files", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: idRef.current,
            files: files.map((file) => ({
              filename: file.filename,
              mediaType: file.mediaType,
              url: file.url,
            })),
          }),
        })
        const payload = (await response.json()) as { files?: AttachmentRecord[]; error?: string }
        if (!response.ok || !payload.files?.length) {
          throw new Error(payload.error || "Unable to save those files.")
        }
        uploaded = payload.files.map((file) => ({
          type: "file" as const,
          filename: file.filename,
          mediaType: file.mediaType,
          url: file.url,
        }))
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Unable to save those files.")
        throw error
      }
    }

    sendMessage({
      text: value || (uploaded.length ? "I added files for you to look at." : ""),
      files: uploaded,
    })
  }

  const planPanel = (
    <ArtifactPanel
      roadmap={roadmap}
      connections={connections}
      plan={plan}
      playbook={playbook}
      visual={visual}
      onRoadmapChange={setRoadmap}
      firstScopeReady={firstScopeReady}
      memberTier={member?.tier ?? "explorer"}
      onSaved={() => setFirstScopeReady(true)}
    />
  )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {workspaceRail ? (
        <WorkspaceMobileNav
          workspace={workspaceRail}
          plan={
            <ArtifactPanel
              roadmap={roadmap}
              connections={connections}
              plan={plan}
              playbook={playbook}
              visual={visual}
              onRoadmapChange={setRoadmap}
              firstScopeReady={firstScopeReady}
              memberTier={member?.tier ?? "explorer"}
              onSaved={() => setFirstScopeReady(true)}
              className="border-0"
            />
          }
          openTodos={openTodos}
        />
      ) : null}
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="flex min-h-0 flex-col">
        <Conversation className="min-h-0">
          <ConversationFollow
            active={busy}
            signal={`${messages.length}:${status}:${messages.at(-1)?.parts.length ?? 0}`}
          />
          <ConversationContent className="px-5 py-6 sm:px-8">
            {messages.length === 0 ? (
              <ConversationEmptyState
                className="mx-auto max-w-3xl items-stretch justify-start p-0 text-left"
                title=""
                description=""
              >
                <div className="flex flex-col gap-8">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#eca8d6]">
                      Northstar / companion
                    </p>
                    <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
                      {introComplete ? "Continue the work." : "What's moving?"}
                    </h1>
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
                        if (part.type === "file") {
                          const file = part as FileUIPart
                          return (
                            <div key={`${message.id}-file-${index}`} className="my-3">
                              {file.mediaType.startsWith("image/") ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={file.url}
                                  alt={file.filename || "Attached photo"}
                                  className="max-h-64 max-w-full border border-border"
                                />
                              ) : (
                                <a
                                  href={file.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-sm underline"
                                >
                                  {file.filename || "Attached file"}
                                </a>
                              )}
                            </div>
                          )
                        }
                        if (part.type === "step-start") return null
                        if (part.type.startsWith("tool-")) {
                          const output = "output" in part && part.output && typeof part.output === "object"
                            ? (part.output as Record<string, unknown>)
                            : undefined
                          return renderToolPart(
                            { type: part.type, state: "state" in part ? part.state : undefined, output },
                            `${message.id}-${part.type}-${index}`,
                          )
                        }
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
          <PromptInputProvider>
            <NorthstarComposer
              busy={busy}
              status={status}
              stop={stop}
              uploadError={uploadError}
              voiceError={voiceError}
              speakReplies={speakReplies}
              onSpeakRepliesChange={setSpeakReplies}
              onVoiceError={setVoiceError}
              onSubmit={(text, files) => submit(text, files)}
            />
          </PromptInputProvider>
        </div>
      </section>
      <div className="hidden min-h-0 lg:block">
        {planPanel}
      </div>
      </div>
    </div>
  )
}

function appendTranscript(current: string, incoming: string) {
  return [current.trim(), incoming.trim()].filter(Boolean).join(" ").replace(/\s+/g, " ").trim()
}

function NorthstarComposer({
  busy,
  status,
  stop,
  uploadError,
  voiceError,
  speakReplies,
  onSpeakRepliesChange,
  onVoiceError,
  onSubmit,
}: {
  busy: boolean
  status: ChatStatus
  stop: () => void
  uploadError: string | null
  voiceError: string | null
  speakReplies: boolean
  onSpeakRepliesChange: (next: boolean) => void
  onVoiceError: (message: string | null) => void
  onSubmit: (text: string, files?: FileUIPart[]) => Promise<void> | void
}) {
  const controller = usePromptInputController()
  const sendAfterStopRef = useRef(false)

  const sendDraft = useCallback(async () => {
    const text = controller.textInput.value.trim()
    if (!text || busy) return
    controller.textInput.clear()
    await onSubmit(text)
  }, [busy, controller.textInput, onSubmit])

  const handleAudioRecorded = useCallback(async (audioBlob: Blob) => {
    onVoiceError(null)
    const form = new FormData()
    form.append("file", audioBlob, "voice.webm")
    const response = await fetch("/api/transcribe", { method: "POST", body: form })
    const payload = (await response.json()) as { text?: string; error?: string }
    if (!response.ok || !payload.text) {
      throw new Error(payload.error || "I could not hear that.")
    }
    return payload.text
  }, [onVoiceError])

  return (
    <PromptInput
      className="mx-auto max-w-3xl"
      multiple
      accept="image/*,.pdf,.txt,.md,.csv"
      maxFiles={6}
      maxFileSize={8 * 1024 * 1024}
      onSubmit={(message: PromptInputMessage) => onSubmit(message.text, message.files)}
    >
      <PromptInputBody>
        <AttachmentPreview />
        {uploadError || voiceError ? (
          <p className="px-1 pb-2 text-sm text-destructive" role="alert">
            {uploadError || voiceError}
          </p>
        ) : null}
        <PromptInputTextarea
          placeholder="Talk or type — what's moving?"
          aria-label="Message Northstar"
          enterKeyHint="send"
          autoComplete="off"
          className="text-base"
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger aria-label="Add files or photos" />
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
          <SpeechInput
            disabled={busy}
            size="icon-sm"
            variant="ghost"
            onAudioRecorded={async (audioBlob) => {
              try {
                sendAfterStopRef.current = true
                return await handleAudioRecorded(audioBlob)
              } catch (error) {
                sendAfterStopRef.current = false
                onVoiceError(error instanceof Error ? error.message : "Voice capture failed.")
                throw error
              }
            }}
            onTranscriptionChange={(text) => {
              const next = appendTranscript(controller.textInput.value, text)
              controller.textInput.setInput(next)
              if (sendAfterStopRef.current && next) {
                sendAfterStopRef.current = false
                void sendDraft()
              }
            }}
            onListeningChange={(listening) => {
              if (listening) {
                onSpeakRepliesChange(true)
                onVoiceError(null)
                sendAfterStopRef.current = false
                return
              }
              window.setTimeout(() => {
                if (sendAfterStopRef.current) return
                void sendDraft()
              }, 450)
            }}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={speakReplies ? "Stop speaking replies" : "Speak replies"}
            aria-pressed={speakReplies}
            onClick={() => {
              onSpeakRepliesChange(!speakReplies)
            }}
          >
            {speakReplies ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </Button>
        </PromptInputTools>
        <PromptInputSubmit status={status} onStop={() => stop()} />
      </PromptInputFooter>
    </PromptInput>
  )
}

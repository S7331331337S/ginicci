"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { createConversation, upsertConversation } from "@/lib/northstar/persist"
import { attachTodoConversation, loadTodo } from "@/lib/northstar/todos"
import { createId } from "@/lib/northstar/ids"
import { isOfferingId, type OfferingId } from "@/lib/offerings"
import type { UIMessage } from "ai"

function titleFromMessages(messages: UIMessage[]) {
  for (const message of messages) {
    if (message.role !== "user") continue
    const text = message.parts
      ?.filter((part) => part.type === "text")
      .map((part) => ("text" in part ? part.text : ""))
      .join(" ")
      .trim()
    if (text) return text.slice(0, 72)
    const file = message.parts?.find((part) => part.type === "file")
    if (file && "filename" in file && file.filename) {
      return `Attached ${file.filename}`.slice(0, 72)
    }
  }
  return "Northstar conversation"
}

function offeringFromMessages(messages: UIMessage[]): OfferingId | null {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    for (const part of message.parts ?? []) {
      if (part.type === "tool-matchOffering" && "state" in part && part.state === "output-available") {
        const output = "output" in part ? part.output : null
        if (output && typeof output === "object" && "offering" in output && typeof output.offering === "string") {
          return isOfferingId(output.offering) ? output.offering : null
        }
      }
    }
  }
  return null
}

export async function saveConversation(input: {
  conversationId: string
  messages: UIMessage[]
  kind?: "chat" | "milestone"
  milestoneTodoId?: string | null
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) return { saved: false as const }

  if (!input.conversationId || input.messages.length === 0) {
    return { saved: false as const }
  }

  return upsertConversation({
    userId: session.user.id,
    conversationId: input.conversationId,
    title: titleFromMessages(input.messages),
    offering: offeringFromMessages(input.messages),
    messages: input.messages,
    kind: input.kind,
    milestoneTodoId: input.milestoneTodoId,
  })
}

export async function startConversation(todoId?: string | FormData) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) redirect("/sign-in")

  const conversationId = createId("chat")
  const milestoneId =
    typeof todoId === "string"
      ? todoId
      : todoId instanceof FormData
        ? String(todoId.get("todoId") ?? "") || undefined
        : undefined
  if (milestoneId) {
    const todo = await loadTodo(session.user.id, milestoneId)
    await createConversation({
      userId: session.user.id,
      conversationId,
      title: todo ? todo.title.slice(0, 72) : "Milestone",
      kind: "milestone",
      milestoneTodoId: milestoneId,
    })
    await attachTodoConversation(session.user.id, milestoneId, conversationId)
    redirect(`/dashboard?c=${conversationId}`)
  }

  await createConversation({
    userId: session.user.id,
    conversationId,
    title: "New conversation",
    kind: "chat",
  })
  redirect(`/dashboard?c=${conversationId}`)
}

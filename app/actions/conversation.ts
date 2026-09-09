"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { upsertConversation } from "@/lib/northstar/persist"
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
  })
}

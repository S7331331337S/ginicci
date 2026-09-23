import { createAgentUIStreamResponse } from "ai"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { createNorthstarAgent, type NorthstarUIMessage } from "@/lib/northstar/agent"
import { buildNorthstarContext } from "@/lib/northstar/context"
import { loadMember } from "@/lib/northstar/members"
import { classifyLane, lastUserText, type ModelLane } from "@/lib/northstar/router"
import { consumeTurn } from "@/lib/northstar/usage"
import { loadTodo } from "@/lib/northstar/todos"
import { hydrateMessageFiles } from "@/lib/northstar/attachments"

export const maxDuration = 60

type ChatBody = {
  messages?: NorthstarUIMessage[]
  conversationId?: string
  milestoneTodoId?: string | null
  lane?: ModelLane
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const member = await loadMember(session.user.id)
  const quota = await consumeTurn(session.user.id, member?.tier ?? "explorer")
  if (!quota.allowed) {
    return Response.json(
      {
        error: `Explorer daily limit reached (${quota.limit} turns). Come back tomorrow or continue with Builder.`,
      },
      { status: 429 },
    )
  }

  const body = (await request.json()) as ChatBody
  const messages = Array.isArray(body.messages) ? body.messages : []
  const recent = await hydrateMessageFiles(session.user.id, messages.slice(-10))
  const query = lastUserText(recent)
  const milestoneTodo = body.milestoneTodoId
    ? await loadTodo(session.user.id, body.milestoneTodoId)
    : null

  const context = await buildNorthstarContext({
    userId: session.user.id,
    userName: session.user.name,
    query,
    milestoneTodo,
  })

  const lane = classifyLane(query, {
    introComplete: context.profile?.introComplete,
    force: body.lane,
  })

  const agent = createNorthstarAgent({
    userId: session.user.id,
    lane,
    instructions: context.instructions,
  })

  try {
    return createAgentUIStreamResponse({
      agent,
      uiMessages: recent,
    })
  } catch (error) {
    console.error("[northstar] chat error:", error instanceof Error ? error.stack || error.message : error)
    throw error
  }
}

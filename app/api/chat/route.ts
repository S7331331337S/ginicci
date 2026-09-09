import { createAgentUIStreamResponse } from "ai"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { createNorthstarAgent, type NorthstarUIMessage } from "@/lib/northstar/agent"

export const maxDuration = 60

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const body = (await request.json()) as { messages?: NorthstarUIMessage[] }
  const messages = Array.isArray(body.messages) ? body.messages : []
  const agent = createNorthstarAgent({ userId: session.user.id })

  try {
    return createAgentUIStreamResponse({
      agent,
      uiMessages: messages,
    })
  } catch (error) {
    console.error("[northstar] chat error:", error instanceof Error ? error.stack || error.message : error)
    throw error
  }
}

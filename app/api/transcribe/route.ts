import { experimental_transcribe as transcribe } from "ai"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export const maxDuration = 30
export const dynamic = "force-dynamic"

const MAX_AUDIO_BYTES = 8 * 1024 * 1024

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Record a short clip first." }, { status: 400 })
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return Response.json({ error: "That clip is too long. Try a shorter take." }, { status: 413 })
  }

  try {
    const { gateway } = await import("@ai-sdk/gateway")
    const audio = new Uint8Array(await file.arrayBuffer())
    const result = await transcribe({
      model: gateway.transcriptionModel("openai/whisper-1"),
      audio,
    })
    const text = result.text.trim()
    if (!text) {
      return Response.json({ error: "I could not hear that. Try again." }, { status: 422 })
    }
    return Response.json({ text })
  } catch (error) {
    console.error("[northstar] transcribe failed:", error instanceof Error ? error.message : error)
    return Response.json({ error: "Voice capture failed. Type it, or try the mic again." }, { status: 502 })
  }
}

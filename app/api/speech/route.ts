import { experimental_generateSpeech as generateSpeech } from "ai"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { speakableText } from "@/lib/northstar/speakable"

export const maxDuration = 30
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) {
    return Response.json({ error: "Sign in to talk to Northstar." }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as { text?: string } | null
  const text = speakableText(typeof body?.text === "string" ? body.text : "")
  if (!text) {
    return Response.json({ error: "Nothing to say." }, { status: 400 })
  }

  try {
    const { gateway } = await import("@ai-sdk/gateway")
    const result = await generateSpeech({
      model: gateway.speechModel("openai/tts-1"),
      text,
      voice: "nova",
      outputFormat: "mp3",
    })
    return new Response(Buffer.from(result.audio.uint8Array), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    console.error("[northstar] speech failed:", error instanceof Error ? error.message : error)
    return Response.json({ error: "Could not speak that reply just now." }, { status: 502 })
  }
}

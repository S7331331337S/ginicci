export type ModelLane = "conversation" | "reasoning" | "media"

const MEDIA_PATTERN = /\b(image|images|video|videos|mockup|visual|logo|portrait|thumbnail|render|illustration)\b/i
const REASON_PATTERN =
  /\b(roadmap|30[-\s]?day|playbook|strateg|research|audit|identity|pricing|plan|milestone|think|deep|scope|profile|todo|north ?star)\b/i

export const LANE_MODELS = {
  conversation: process.env.NORTHSTAR_CONVERSATION_MODEL || "openai/gpt-4.1-mini",
  reasoning: process.env.NORTHSTAR_REASONING_MODEL || "openai/gpt-5.4",
  media: process.env.NORTHSTAR_IMAGE_MODEL || "openai/gpt-image-1",
} as const

export function classifyLane(
  text: string,
  extras?: { introComplete?: boolean; force?: ModelLane },
): ModelLane {
  if (extras?.force) return extras.force
  if (MEDIA_PATTERN.test(text)) return "media"
  if (!extras?.introComplete) return "reasoning"
  if (REASON_PATTERN.test(text)) return "reasoning"
  return "conversation"
}

export function lastUserText(
  messages: Array<{
    role?: string
    parts?: Array<{ type?: string; text?: string; filename?: string }>
  }>,
) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message.role !== "user") continue
    const parts = message.parts ?? []
    const text = parts
      .filter((part) => part.type === "text" && part.text)
      .map((part) => part.text ?? "")
      .join(" ")
      .trim()
    const files = parts
      .filter((part) => part.type === "file")
      .map((part) => part.filename || "file")
    if (text && files.length === 0) return text
    if (text && files.length > 0) return `${text}\nAttached files: ${files.join(", ")}`
    if (files.length > 0) return `The user attached files: ${files.join(", ")}`
  }
  return ""
}

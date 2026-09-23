const HEADING = /NORTHSTAR ROADMAP:?/gi

export function speakableText(raw: string, maxChars = 480): string {
  const cleaned = raw
    .replace(HEADING, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~]/g, "")
    .replace(/\s+/g, " ")
    .trim()

  if (!cleaned) return ""
  if (cleaned.length <= maxChars) return cleaned

  const sliced = cleaned.slice(0, maxChars)
  const lastStop = Math.max(sliced.lastIndexOf(". "), sliced.lastIndexOf("? "), sliced.lastIndexOf("! "))
  if (lastStop > maxChars * 0.4) return sliced.slice(0, lastStop + 1).trim()
  return sliced.trim()
}

export function lastAssistantText(
  messages: Array<{
    role?: string
    parts?: Array<{ type?: string; text?: string }>
  }>,
): string {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message?.role !== "assistant") continue
    const text = (message.parts ?? [])
      .filter((part) => part.type === "text" && part.text)
      .map((part) => part.text ?? "")
      .join("\n")
      .trim()
    if (text) return text
  }
  return ""
}

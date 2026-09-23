import { pool } from "@/lib/db"
import { createId } from "@/lib/northstar/ids"

export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024
export const MAX_ATTACHMENTS_PER_UPLOAD = 6

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
])

export type AttachmentRecord = {
  id: string
  userId: string
  conversationId: string | null
  filename: string
  mediaType: string
  byteSize: number
  url: string
  createdAt: string
}

export function isAllowedMediaType(value: string) {
  if (ALLOWED_TYPES.has(value)) return true
  return value.startsWith("image/")
}

export function attachmentUrl(id: string) {
  return `/api/files/${id}`
}

export function parseAttachmentId(url: string) {
  const match = /\/api\/files\/([A-Za-z0-9_-]+)/.exec(url)
  return match?.[1] ?? null
}

export function safeFilename(value: string) {
  const cleaned = value
    .replace(/[/\\]/g, "-")
    .replace(/[^\w.\- ()[\]]+/g, "_")
    .trim()
    .slice(0, 180)
  return cleaned || "upload"
}

export function toDataUrl(mediaType: string, bytes: Buffer) {
  return `data:${mediaType};base64,${bytes.toString("base64")}`
}

export function extractTextPreview(mediaType: string, bytes: Buffer) {
  if (mediaType.startsWith("text/") || mediaType === "application/json") {
    return bytes.toString("utf8").slice(0, 12000)
  }
  return null
}

function mapRow(row: {
  id: string
  user_id: string
  conversation_id: string | null
  filename: string
  media_type: string
  byte_size: number
  created_at: Date
}): AttachmentRecord {
  return {
    id: row.id,
    userId: row.user_id,
    conversationId: row.conversation_id,
    filename: row.filename,
    mediaType: row.media_type,
    byteSize: Number(row.byte_size),
    url: attachmentUrl(row.id),
    createdAt: row.created_at.toISOString(),
  }
}

export async function listAttachments(userId: string, limit = 40): Promise<AttachmentRecord[]> {
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      conversation_id: string | null
      filename: string
      media_type: string
      byte_size: number
      created_at: Date
    }>(
      `SELECT id, user_id, conversation_id, filename, media_type, byte_size, created_at
       FROM public.northstar_attachments
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit],
    )
    return rows.map(mapRow)
  } catch (error) {
    console.error("[northstar] listAttachments failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function loadAttachment(userId: string, id: string): Promise<AttachmentRecord | null> {
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      conversation_id: string | null
      filename: string
      media_type: string
      byte_size: number
      created_at: Date
    }>(
      `SELECT id, user_id, conversation_id, filename, media_type, byte_size, created_at
       FROM public.northstar_attachments
       WHERE user_id = $1 AND id = $2`,
      [userId, id],
    )
    return rows[0] ? mapRow(rows[0]) : null
  } catch (error) {
    console.error("[northstar] loadAttachment failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function loadAttachmentBytes(userId: string, id: string) {
  try {
    const { rows } = await pool.query<{
      media_type: string
      filename: string
      bytes: Buffer
    }>(
      `SELECT a.media_type, a.filename, b.bytes
       FROM public.northstar_attachments a
       JOIN public.northstar_attachment_blobs b ON b.id = a.id
       WHERE a.user_id = $1 AND a.id = $2`,
      [userId, id],
    )
    return rows[0] ?? null
  } catch (error) {
    console.error("[northstar] loadAttachmentBytes failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function createAttachment(input: {
  userId: string
  conversationId?: string | null
  filename: string
  mediaType: string
  bytes: Buffer
}): Promise<AttachmentRecord | { error: string }> {
  if (!isAllowedMediaType(input.mediaType)) {
    return { error: "That file type is not allowed. Use a photo, PDF, or text file." }
  }
  if (input.bytes.length === 0) {
    return { error: "The file was empty." }
  }
  if (input.bytes.length > MAX_ATTACHMENT_BYTES) {
    return { error: "Files must be 8MB or smaller." }
  }

  const id = createId("file")
  const filename = safeFilename(input.filename)
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const { rows } = await client.query<{
      id: string
      user_id: string
      conversation_id: string | null
      filename: string
      media_type: string
      byte_size: number
      created_at: Date
    }>(
      `INSERT INTO public.northstar_attachments
        (id, user_id, conversation_id, filename, media_type, byte_size)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, conversation_id, filename, media_type, byte_size, created_at`,
      [id, input.userId, input.conversationId ?? null, filename, input.mediaType, input.bytes.length],
    )
    await client.query(
      `INSERT INTO public.northstar_attachment_blobs (id, bytes) VALUES ($1, $2)`,
      [id, input.bytes],
    )
    await client.query("COMMIT")
    return rows[0] ? mapRow(rows[0]) : { error: "Unable to save that file." }
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined)
    console.error("[northstar] createAttachment failed:", error instanceof Error ? error.message : error)
    return { error: "Unable to save that file right now." }
  } finally {
    client.release()
  }
}

export async function readUserAttachment(userId: string, input: { id?: string; filename?: string }) {
  const record = await findAttachment(userId, input)
  if (!record) {
    return { found: false as const, message: "That file is not in their workspace." }
  }
  const blob = await loadAttachmentBytes(userId, record.id)
  if (!blob) {
    return { found: false as const, message: "That file is not in their workspace." }
  }
  const text = extractTextPreview(blob.media_type, blob.bytes)
  return {
    found: true as const,
    id: record.id,
    filename: record.filename,
    mediaType: record.mediaType,
    url: record.url,
    byteSize: record.byteSize,
    text,
    note: text
      ? undefined
      : record.mediaType.startsWith("image/")
        ? "This is an image. If it is attached to this turn, look at it. Otherwise ask them to re-attach it."
        : "Binary file stored. Ask them to re-attach if you need to inspect it this turn.",
  }
}

export async function findAttachment(userId: string, input: { id?: string; filename?: string }) {
  if (input.id) return loadAttachment(userId, input.id)
  const filename = input.filename?.trim()
  if (!filename) return null
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      conversation_id: string | null
      filename: string
      media_type: string
      byte_size: number
      created_at: Date
    }>(
      `SELECT id, user_id, conversation_id, filename, media_type, byte_size, created_at
       FROM public.northstar_attachments
       WHERE user_id = $1 AND lower(filename) = lower($2)
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, filename],
    )
    return rows[0] ? mapRow(rows[0]) : null
  } catch (error) {
    console.error("[northstar] findAttachment failed:", error instanceof Error ? error.message : error)
    return null
  }
}

type HydratablePart = {
  type?: string
  text?: string
  url?: string
  filename?: string
  mediaType?: string
}

export async function hydrateMessageFiles<T extends { parts?: HydratablePart[] }>(
  userId: string,
  messages: T[],
  limit = 6,
): Promise<T[]> {
  let remaining = limit
  const next: T[] = []

  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (!message.parts?.length || remaining <= 0) {
      next[index] = message
      continue
    }

    const parts: HydratablePart[] = []
    for (const part of message.parts) {
      if (part.type !== "file" || !part.url || remaining <= 0) {
        parts.push(part)
        continue
      }
      const id = parseAttachmentId(part.url)
      if (!id) {
        parts.push(part)
        continue
      }
      const blob = await loadAttachmentBytes(userId, id)
      if (!blob) {
        parts.push(part)
        continue
      }
      remaining -= 1
      const dataUrl = toDataUrl(blob.media_type, blob.bytes)
      parts.push({
        ...part,
        filename: blob.filename,
        mediaType: blob.media_type,
        url: dataUrl,
      })
      const preview = extractTextPreview(blob.media_type, blob.bytes)
      if (preview) {
        parts.push({
          type: "text",
          text: `Attached file ${blob.filename}:\n${preview}`,
        })
      }
    }
    next[index] = { ...message, parts: parts as T["parts"] }
  }

  return messages.map((_, index) => next[index] ?? messages[index])
}

export async function deleteAttachment(userId: string, id: string) {
  try {
    const result = await pool.query(
      `DELETE FROM public.northstar_attachments WHERE user_id = $1 AND id = $2`,
      [userId, id],
    )
    return (result.rowCount ?? 0) > 0
  } catch (error) {
    console.error("[northstar] deleteAttachment failed:", error instanceof Error ? error.message : error)
    return false
  }
}

export function decodeDataUrl(value: string): { mediaType: string; bytes: Buffer } | null {
  const match = /^data:([^;]+);base64,([\s\S]+)$/.exec(value.trim())
  if (!match?.[1] || !match[2]) return null
  try {
    return {
      mediaType: match[1],
      bytes: Buffer.from(match[2], "base64"),
    }
  } catch {
    return null
  }
}

import { embed } from "ai"
import { pool } from "@/lib/db"
import { createId } from "@/lib/northstar/ids"

export type MemoryKind =
  | "fact"
  | "goal"
  | "preference"
  | "skill"
  | "file"
  | "checkin"
  | "identity"
  | "relationship"
  | "playbook"

export type MemoryRecord = {
  id: string
  userId: string
  kind: MemoryKind
  title: string
  content: string
  parentId: string | null
  relatedIds: string[]
  score?: number
}

const EMBEDDING_MODEL = process.env.NORTHSTAR_EMBEDDING_MODEL || "openai/text-embedding-3-small"

function asKind(value: string): MemoryKind {
  switch (value) {
    case "fact":
    case "goal":
    case "preference":
    case "skill":
    case "file":
    case "checkin":
    case "identity":
    case "relationship":
    case "playbook":
      return value
    default:
      return "fact"
  }
}

async function embedText(value: string): Promise<number[] | null> {
  const text = value.trim()
  if (!text) return null
  try {
    const result = await embed({
      model: EMBEDDING_MODEL,
      value: text.slice(0, 8000),
    })
    return result.embedding
  } catch (error) {
    console.error("[northstar] embed failed:", error instanceof Error ? error.message : error)
    return null
  }
}

function vectorLiteral(values: number[]) {
  return `[${values.join(",")}]`
}

export async function remember(input: {
  userId: string
  kind: MemoryKind
  title: string
  content: string
  parentId?: string | null
  relatedIds?: string[]
  metadata?: Record<string, string | number | boolean | null>
}): Promise<MemoryRecord | null> {
  const title = input.title.trim().slice(0, 160)
  const content = input.content.trim()
  if (!title || !content) return null

  const id = createId("mem")
  const embedding = await embedText(`${title}\n${content}`)
  const relatedIds = input.relatedIds ?? []

  try {
    await pool.query(
      `INSERT INTO public.northstar_memories
        (id, user_id, kind, title, content, embedding, parent_id, related_ids, metadata, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6::vector, $7, $8, $9::jsonb, now())`,
      [
        id,
        input.userId,
        input.kind,
        title,
        content,
        embedding ? vectorLiteral(embedding) : null,
        input.parentId ?? null,
        relatedIds,
        JSON.stringify(input.metadata ?? {}),
      ],
    )
    return {
      id,
      userId: input.userId,
      kind: input.kind,
      title,
      content,
      parentId: input.parentId ?? null,
      relatedIds,
    }
  } catch (error) {
    console.error("[northstar] remember failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function recall(
  userId: string,
  query: string,
  limit = 8,
): Promise<MemoryRecord[]> {
  const embedding = await embedText(query)
  try {
    if (embedding) {
      const { rows } = await pool.query<{
        id: string
        kind: string
        title: string
        content: string
        parent_id: string | null
        related_ids: string[]
        score: number
      }>(
        `SELECT id, kind, title, content, parent_id, related_ids,
                1 - (embedding <=> $1::vector) AS score
         FROM public.northstar_memories
         WHERE user_id = $2 AND embedding IS NOT NULL
         ORDER BY embedding <=> $1::vector
         LIMIT $3`,
        [vectorLiteral(embedding), userId, limit],
      )
      if (rows.length > 0) {
        return rows.map((row) => ({
          id: row.id,
          userId,
          kind: asKind(row.kind),
          title: row.title,
          content: row.content,
          parentId: row.parent_id,
          relatedIds: row.related_ids ?? [],
          score: Number(row.score),
        }))
      }
    }

    const { rows } = await pool.query<{
      id: string
      kind: string
      title: string
      content: string
      parent_id: string | null
      related_ids: string[]
    }>(
      `SELECT id, kind, title, content, parent_id, related_ids
       FROM public.northstar_memories
       WHERE user_id = $1
         AND (title ILIKE $2 OR content ILIKE $2)
       ORDER BY updated_at DESC
       LIMIT $3`,
      [userId, `%${query.slice(0, 80)}%`, limit],
    )
    return rows.map((row) => ({
      id: row.id,
      userId,
      kind: asKind(row.kind),
      title: row.title,
      content: row.content,
      parentId: row.parent_id,
      relatedIds: row.related_ids ?? [],
    }))
  } catch (error) {
    console.error("[northstar] recall failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function listRecentMemories(userId: string, limit = 12): Promise<MemoryRecord[]> {
  try {
    const { rows } = await pool.query<{
      id: string
      kind: string
      title: string
      content: string
      parent_id: string | null
      related_ids: string[]
    }>(
      `SELECT id, kind, title, content, parent_id, related_ids
       FROM public.northstar_memories
       WHERE user_id = $1
       ORDER BY updated_at DESC
       LIMIT $2`,
      [userId, limit],
    )
    return rows.map((row) => ({
      id: row.id,
      userId,
      kind: asKind(row.kind),
      title: row.title,
      content: row.content,
      parentId: row.parent_id,
      relatedIds: row.related_ids ?? [],
    }))
  } catch (error) {
    console.error("[northstar] listRecentMemories failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export function formatMemoryBlock(memories: MemoryRecord[]) {
  if (memories.length === 0) {
    return "No long-term memories yet. After the first honest conversation, persist goals, preferences, and workspace files."
  }
  return memories
    .map((memory) => `- [${memory.kind}] ${memory.title}: ${memory.content.slice(0, 280)}`)
    .join("\n")
}

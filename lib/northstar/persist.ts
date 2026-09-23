import { pool } from "@/lib/db"
import { markFirstScope } from "@/lib/northstar/members"
import { isOfferingId, type OfferingId } from "@/lib/offerings"
import type { ConversationRecord, NorthstarRoadmap } from "@/lib/northstar/types"
import type { UIMessage } from "ai"

function clean(value: string) {
  return value.trim()
}

function sanitizeMessagesForStorage(messages: UIMessage[]): UIMessage[] {
  return messages.map((message) => ({
    ...message,
    parts: (message.parts ?? []).map((part) => {
      if (part.type !== "file" || !("url" in part) || typeof part.url !== "string") return part
      if (!part.url.startsWith("data:")) return part
      return {
        ...part,
        url: "",
      }
    }),
  }))
}

function mapRow(row: {
  north_star: string
  current_position: string | null
  priorities: string[]
  next_action: string
  next_action_complete: boolean
  offering: string | null
  connections: string[] | null
  thirty_day_plan: string | null
  recommended_tier: string | null
}): NorthstarRoadmap {
  const priorities = Array.from({ length: 3 }, (_, index) => row.priorities[index] ?? "")
  return {
    northStar: row.north_star,
    currentPosition: row.current_position ?? "",
    priorities,
    nextAction: row.next_action,
    nextActionComplete: row.next_action_complete,
    offering: row.offering && isOfferingId(row.offering) ? row.offering : null,
    connections: row.connections ?? [],
    thirtyDayPlan: row.thirty_day_plan ?? "",
    recommendedTier: row.recommended_tier ?? "explorer",
  }
}

export async function loadRoadmap(userId: string): Promise<NorthstarRoadmap | null> {
  try {
    const { rows } = await pool.query<{
      north_star: string
      current_position: string | null
      priorities: string[]
      next_action: string
      next_action_complete: boolean
      offering: string | null
      connections: string[] | null
      thirty_day_plan: string | null
      recommended_tier: string | null
    }>(
      `SELECT north_star, current_position, priorities, next_action, next_action_complete,
              offering, connections, thirty_day_plan, recommended_tier
       FROM public.northstar_roadmaps WHERE user_id = $1`,
      [userId],
    )
    return rows[0] ? mapRow(rows[0]) : null
  } catch (error) {
    console.error("[northstar] loadRoadmap failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function upsertRoadmap(
  userId: string,
  input: Partial<NorthstarRoadmap> & Pick<NorthstarRoadmap, "northStar" | "priorities" | "nextAction">,
): Promise<{ saved: boolean; firstScope?: boolean; error?: string }> {
  const northStar = clean(input.northStar)
  const priorities = input.priorities.map(clean).filter(Boolean).slice(0, 3)
  const nextAction = clean(input.nextAction)

  if (!northStar || !nextAction || priorities.length !== 3) {
    return { saved: false, error: "Add a north star, three priorities, and one next action." }
  }

  try {
    await pool.query(
      `INSERT INTO public.northstar_roadmaps
        (user_id, north_star, current_position, priorities, next_action, next_action_complete,
         offering, connections, thirty_day_plan, recommended_tier, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now())
       ON CONFLICT (user_id) DO UPDATE SET
        north_star = EXCLUDED.north_star,
        current_position = COALESCE(NULLIF(EXCLUDED.current_position, ''), public.northstar_roadmaps.current_position),
        priorities = EXCLUDED.priorities,
        next_action = EXCLUDED.next_action,
        next_action_complete = EXCLUDED.next_action_complete,
        offering = COALESCE(EXCLUDED.offering, public.northstar_roadmaps.offering),
        connections = CASE WHEN cardinality(EXCLUDED.connections) > 0 THEN EXCLUDED.connections ELSE public.northstar_roadmaps.connections END,
        thirty_day_plan = COALESCE(NULLIF(EXCLUDED.thirty_day_plan, ''), public.northstar_roadmaps.thirty_day_plan),
        recommended_tier = COALESCE(EXCLUDED.recommended_tier, public.northstar_roadmaps.recommended_tier),
        updated_at = now()`,
      [
        userId,
        northStar,
        clean(input.currentPosition ?? ""),
        priorities,
        nextAction,
        input.nextActionComplete ?? false,
        input.offering,
        input.connections ?? [],
        clean(input.thirtyDayPlan ?? ""),
        input.recommendedTier ?? "explorer",
      ],
    )
    await markFirstScope(userId)
    return { saved: true, firstScope: true }
  } catch (error) {
    console.error("[northstar] upsertRoadmap failed:", error instanceof Error ? error.message : error)
    return { saved: false, error: "Unable to save your roadmap right now." }
  }
}

function mapConversation(row: {
  id: string
  title: string
  offering: string | null
  messages: UIMessage[]
  updated_at: Date
  kind?: string | null
  milestone_todo_id?: string | null
}): ConversationRecord {
  return {
    id: row.id,
    title: row.title,
    offering: row.offering && isOfferingId(row.offering) ? row.offering : null,
    messages: Array.isArray(row.messages) ? row.messages : [],
    updatedAt: row.updated_at.toISOString(),
    kind: row.kind === "milestone" ? "milestone" : "chat",
    milestoneTodoId: row.milestone_todo_id ?? null,
  }
}

export async function listConversations(userId: string): Promise<ConversationRecord[]> {
  try {
    const { rows } = await pool.query<{
      id: string
      title: string
      offering: string | null
      messages: UIMessage[]
      updated_at: Date
      kind: string | null
      milestone_todo_id: string | null
    }>(
      `SELECT id, title, offering, messages, updated_at, kind, milestone_todo_id
       FROM public.northstar_conversations
       WHERE user_id = $1
       ORDER BY updated_at DESC
       LIMIT 40`,
      [userId],
    )
    return rows.map(mapConversation)
  } catch (error) {
    console.error("[northstar] listConversations failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function loadConversation(
  userId: string,
  conversationId: string,
): Promise<ConversationRecord | null> {
  try {
    const { rows } = await pool.query<{
      id: string
      title: string
      offering: string | null
      messages: UIMessage[]
      updated_at: Date
      kind: string | null
      milestone_todo_id: string | null
    }>(
      `SELECT id, title, offering, messages, updated_at, kind, milestone_todo_id
       FROM public.northstar_conversations
       WHERE user_id = $1 AND id = $2`,
      [userId, conversationId],
    )
    const row = rows[0]
    if (!row) return null
    return mapConversation(row)
  } catch (error) {
    console.error("[northstar] loadConversation failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function upsertConversation(input: {
  userId: string
  conversationId: string
  title: string
  offering: OfferingId | null
  messages: UIMessage[]
  kind?: ConversationRecord["kind"]
  milestoneTodoId?: string | null
}): Promise<{ saved: boolean }> {
  try {
    const result = await pool.query(
      `INSERT INTO public.northstar_conversations
        (id, user_id, title, offering, messages, kind, milestone_todo_id, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, now())
       ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        offering = EXCLUDED.offering,
        messages = EXCLUDED.messages,
        kind = COALESCE(EXCLUDED.kind, public.northstar_conversations.kind),
        milestone_todo_id = COALESCE(EXCLUDED.milestone_todo_id, public.northstar_conversations.milestone_todo_id),
        updated_at = now()
       WHERE public.northstar_conversations.user_id = EXCLUDED.user_id`,
      [
        input.conversationId,
        input.userId,
        input.title.slice(0, 80),
        input.offering,
        JSON.stringify(sanitizeMessagesForStorage(input.messages)),
        input.kind ?? "chat",
        input.milestoneTodoId ?? null,
      ],
    )
    return { saved: (result.rowCount ?? 0) > 0 }
  } catch (error) {
    console.error("[northstar] upsertConversation failed:", error instanceof Error ? error.message : error)
    return { saved: false }
  }
}

export async function createConversation(input: {
  userId: string
  conversationId: string
  title?: string
  kind?: ConversationRecord["kind"]
  milestoneTodoId?: string | null
}): Promise<ConversationRecord | null> {
  try {
    const { rows } = await pool.query<{
      id: string
      title: string
      offering: string | null
      messages: UIMessage[]
      updated_at: Date
      kind: string | null
      milestone_todo_id: string | null
    }>(
      `INSERT INTO public.northstar_conversations
        (id, user_id, title, offering, messages, kind, milestone_todo_id, updated_at)
       VALUES ($1, $2, $3, NULL, '[]'::jsonb, $4, $5, now())
       ON CONFLICT (id) DO UPDATE SET updated_at = public.northstar_conversations.updated_at
       RETURNING id, title, offering, messages, updated_at, kind, milestone_todo_id`,
      [
        input.conversationId,
        input.userId,
        (input.title ?? "New conversation").slice(0, 80),
        input.kind ?? "chat",
        input.milestoneTodoId ?? null,
      ],
    )
    return rows[0] ? mapConversation(rows[0]) : null
  } catch (error) {
    console.error("[northstar] createConversation failed:", error instanceof Error ? error.message : error)
    return null
  }
}

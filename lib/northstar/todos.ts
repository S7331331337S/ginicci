import { pool } from "@/lib/db"
import { createId } from "@/lib/northstar/ids"

export type TodoStatus = "open" | "doing" | "done"

export type NorthstarTodo = {
  id: string
  userId: string
  conversationId: string | null
  title: string
  detail: string
  status: TodoStatus
  dueOn: string | null
  source: string
  updatedAt: string
}

function asStatus(value: string): TodoStatus {
  if (value === "doing" || value === "done") return value
  return "open"
}

function mapRow(row: {
  id: string
  user_id: string
  conversation_id: string | null
  title: string
  detail: string
  status: string
  due_on: Date | string | null
  source: string
  updated_at: Date
}): NorthstarTodo {
  return {
    id: row.id,
    userId: row.user_id,
    conversationId: row.conversation_id,
    title: row.title,
    detail: row.detail,
    status: asStatus(row.status),
    dueOn: row.due_on ? String(row.due_on).slice(0, 10) : null,
    source: row.source,
    updatedAt: row.updated_at.toISOString(),
  }
}

export async function listTodos(userId: string): Promise<NorthstarTodo[]> {
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      conversation_id: string | null
      title: string
      detail: string
      status: string
      due_on: Date | null
      source: string
      updated_at: Date
    }>(
      `SELECT id, user_id, conversation_id, title, detail, status, due_on, source, updated_at
       FROM public.northstar_todos
       WHERE user_id = $1
       ORDER BY CASE status WHEN 'doing' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, updated_at DESC
       LIMIT 40`,
      [userId],
    )
    return rows.map(mapRow)
  } catch (error) {
    console.error("[northstar] listTodos failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function loadTodo(userId: string, todoId: string): Promise<NorthstarTodo | null> {
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      conversation_id: string | null
      title: string
      detail: string
      status: string
      due_on: Date | null
      source: string
      updated_at: Date
    }>(
      `SELECT id, user_id, conversation_id, title, detail, status, due_on, source, updated_at
       FROM public.northstar_todos
       WHERE user_id = $1 AND id = $2`,
      [userId, todoId],
    )
    return rows[0] ? mapRow(rows[0]) : null
  } catch (error) {
    console.error("[northstar] loadTodo failed:", error instanceof Error ? error.message : error)
    return null
  }
}

export async function upsertTodos(
  userId: string,
  items: Array<{
    id?: string
    title: string
    detail?: string
    status?: TodoStatus
    dueOn?: string | null
    conversationId?: string | null
  }>,
): Promise<NorthstarTodo[]> {
  const saved: NorthstarTodo[] = []
  for (const item of items.slice(0, 8)) {
    const title = item.title.trim()
    if (!title) continue
    const id = item.id || createId("todo")
    try {
      const { rows } = await pool.query<{
        id: string
        user_id: string
        conversation_id: string | null
        title: string
        detail: string
        status: string
        due_on: Date | null
        source: string
        updated_at: Date
      }>(
        `INSERT INTO public.northstar_todos
          (id, user_id, conversation_id, title, detail, status, due_on, source, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'northstar', now())
         ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          detail = EXCLUDED.detail,
          status = EXCLUDED.status,
          due_on = EXCLUDED.due_on,
          conversation_id = COALESCE(EXCLUDED.conversation_id, public.northstar_todos.conversation_id),
          updated_at = now()
         WHERE public.northstar_todos.user_id = EXCLUDED.user_id
         RETURNING id, user_id, conversation_id, title, detail, status, due_on, source, updated_at`,
        [
          id,
          userId,
          item.conversationId ?? null,
          title.slice(0, 160),
          (item.detail ?? "").slice(0, 800),
          item.status ?? "open",
          item.dueOn || null,
        ],
      )
      if (rows[0]) saved.push(mapRow(rows[0]))
    } catch (error) {
      console.error("[northstar] upsertTodos failed:", error instanceof Error ? error.message : error)
    }
  }
  return saved
}

export async function setTodoStatus(userId: string, todoId: string, status: TodoStatus) {
  try {
    await pool.query(
      `UPDATE public.northstar_todos
       SET status = $3, updated_at = now()
       WHERE user_id = $1 AND id = $2`,
      [userId, todoId, status],
    )
  } catch (error) {
    console.error("[northstar] setTodoStatus failed:", error instanceof Error ? error.message : error)
  }
}

export async function attachTodoConversation(userId: string, todoId: string, conversationId: string) {
  try {
    await pool.query(
      `UPDATE public.northstar_todos
       SET conversation_id = $3, status = CASE WHEN status = 'open' THEN 'doing' ELSE status END, updated_at = now()
       WHERE user_id = $1 AND id = $2`,
      [userId, todoId, conversationId],
    )
  } catch (error) {
    console.error("[northstar] attachTodoConversation failed:", error instanceof Error ? error.message : error)
  }
}

export function progressFromTodos(todos: NorthstarTodo[]) {
  const total = todos.length
  const done = todos.filter((todo) => todo.status === "done").length
  const doing = todos.filter((todo) => todo.status === "doing").length
  const open = todos.filter((todo) => todo.status === "open").length
  return {
    total,
    done,
    doing,
    open,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}

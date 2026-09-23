import { pool } from "@/lib/db"
import { createId } from "@/lib/northstar/ids"

export type WorkspaceFileKind = "profile" | "northstar" | "playbook" | "identity" | "notes" | "skill"

export type WorkspaceFile = {
  id: string
  userId: string
  path: string
  title: string
  kind: WorkspaceFileKind
  content: string
  updatedAt: string
}

function asKind(value: string): WorkspaceFileKind {
  switch (value) {
    case "profile":
    case "northstar":
    case "playbook":
    case "identity":
    case "notes":
    case "skill":
      return value
    default:
      return "notes"
  }
}

function mapRow(row: {
  id: string
  user_id: string
  path: string
  title: string
  kind: string
  content: string
  updated_at: Date
}): WorkspaceFile {
  return {
    id: row.id,
    userId: row.user_id,
    path: row.path,
    title: row.title,
    kind: asKind(row.kind),
    content: row.content,
    updatedAt: row.updated_at.toISOString(),
  }
}

export async function listWorkspaceFiles(userId: string): Promise<WorkspaceFile[]> {
  try {
    const { rows } = await pool.query<{
      id: string
      user_id: string
      path: string
      title: string
      kind: string
      content: string
      updated_at: Date
    }>(
      `SELECT id, user_id, path, title, kind, content, updated_at
       FROM public.northstar_workspace_files
       WHERE user_id = $1
       ORDER BY path ASC`,
      [userId],
    )
    return rows.map(mapRow)
  } catch (error) {
    console.error("[northstar] listWorkspaceFiles failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function upsertWorkspaceFiles(
  userId: string,
  files: Array<{ path: string; title: string; kind: WorkspaceFileKind; content: string }>,
): Promise<WorkspaceFile[]> {
  const saved: WorkspaceFile[] = []
  for (const file of files.slice(0, 12)) {
    const path = file.path.trim().replace(/^\/+/, "")
    if (!path || !file.content.trim()) continue
    try {
      const { rows } = await pool.query<{
        id: string
        user_id: string
        path: string
        title: string
        kind: string
        content: string
        updated_at: Date
      }>(
        `INSERT INTO public.northstar_workspace_files
          (id, user_id, path, title, kind, content, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, now())
         ON CONFLICT (user_id, path) DO UPDATE SET
          title = EXCLUDED.title,
          kind = EXCLUDED.kind,
          content = EXCLUDED.content,
          updated_at = now()
         RETURNING id, user_id, path, title, kind, content, updated_at`,
        [createId("file"), userId, path.slice(0, 160), file.title.slice(0, 120), file.kind, file.content.slice(0, 12000)],
      )
      if (rows[0]) saved.push(mapRow(rows[0]))
    } catch (error) {
      console.error("[northstar] upsertWorkspaceFiles failed:", error instanceof Error ? error.message : error)
    }
  }
  return saved
}

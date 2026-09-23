import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { deleteAttachment, loadAttachmentBytes } from "@/lib/northstar/attachments"

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  return session?.user?.id ?? null
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await requireUser()
  if (!userId) {
    return Response.json({ error: "Sign in to open that file." }, { status: 401 })
  }

  const { id } = await context.params
  const row = await loadAttachmentBytes(userId, id)
  if (!row) {
    return Response.json({ error: "File not found." }, { status: 404 })
  }

  const inline = row.media_type.startsWith("image/") || row.media_type === "application/pdf"
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": row.media_type,
      "Content-Length": String(row.bytes.length),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${row.filename.replaceAll('"', "")}"`,
      "Cache-Control": "private, max-age=3600",
    },
  })
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const userId = await requireUser()
  if (!userId) {
    return Response.json({ error: "Sign in to remove that file." }, { status: 401 })
  }
  const { id } = await context.params
  const removed = await deleteAttachment(userId, id)
  if (!removed) {
    return Response.json({ error: "File not found." }, { status: 404 })
  }
  return Response.json({ removed: true })
}

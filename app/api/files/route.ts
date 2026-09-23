import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import {
  createAttachment,
  decodeDataUrl,
  listAttachments,
  MAX_ATTACHMENTS_PER_UPLOAD,
} from "@/lib/northstar/attachments"

export const maxDuration = 30

async function requireUser() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  return session?.user?.id ?? null
}

export async function GET() {
  const userId = await requireUser()
  if (!userId) {
    return Response.json({ error: "Sign in to see your files." }, { status: 401 })
  }
  const files = await listAttachments(userId)
  return Response.json({ files })
}

export async function POST(request: Request) {
  const userId = await requireUser()
  if (!userId) {
    return Response.json({ error: "Sign in to add files." }, { status: 401 })
  }

  const contentType = request.headers.get("content-type") ?? ""
  const saved = []
  const errors: string[] = []

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData()
    const conversationId = String(form.get("conversationId") ?? "") || null
    const uploads = form.getAll("file").filter((item): item is File => item instanceof File)
    if (uploads.length === 0) {
      return Response.json({ error: "Choose a file to add." }, { status: 400 })
    }
    for (const file of uploads.slice(0, MAX_ATTACHMENTS_PER_UPLOAD)) {
      const bytes = Buffer.from(await file.arrayBuffer())
      const result = await createAttachment({
        userId,
        conversationId,
        filename: file.name,
        mediaType: file.type || "application/octet-stream",
        bytes,
      })
      if ("error" in result) errors.push(result.error)
      else saved.push(result)
    }
  } else {
    const body = (await request.json()) as {
      conversationId?: string
      files?: Array<{ filename?: string; mediaType?: string; url?: string }>
    }
    const incoming = Array.isArray(body.files) ? body.files.slice(0, MAX_ATTACHMENTS_PER_UPLOAD) : []
    if (incoming.length === 0) {
      return Response.json({ error: "Choose a file to add." }, { status: 400 })
    }
    for (const file of incoming) {
      const decoded = file.url ? decodeDataUrl(file.url) : null
      if (!decoded) {
        errors.push(`${file.filename || "file"} could not be read.`)
        continue
      }
      const result = await createAttachment({
        userId,
        conversationId: body.conversationId ?? null,
        filename: file.filename || "upload",
        mediaType: file.mediaType || decoded.mediaType,
        bytes: decoded.bytes,
      })
      if ("error" in result) errors.push(result.error)
      else saved.push(result)
    }
  }

  if (saved.length === 0) {
    return Response.json({ error: errors[0] || "Unable to save those files." }, { status: 400 })
  }
  return Response.json({ files: saved, errors })
}

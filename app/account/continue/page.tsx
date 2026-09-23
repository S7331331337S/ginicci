import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { safeNextPath } from "@/lib/auth-redirect"
import { ensureAccount } from "@/lib/northstar/account"

export default async function AccountContinuePage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  const params = searchParams ? await searchParams : {}
  const next = safeNextPath(params.next)

  if (!session?.user?.id) {
    redirect(`/sign-in?next=${encodeURIComponent(next)}`)
  }

  await ensureAccount({
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
  })

  redirect(next)
}

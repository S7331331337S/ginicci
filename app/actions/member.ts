"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { ensureAccount } from "@/lib/northstar/account"

export async function completeAccountAccess() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) return { ready: false as const }
  const member = await ensureAccount({
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
  })
  return { ready: Boolean(member), tier: member?.tier ?? "explorer", billingStatus: member?.billingStatus ?? "none" }
}

export async function seedCurrentMember() {
  return completeAccountAccess()
}

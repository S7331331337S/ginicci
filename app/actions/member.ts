"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { seedMember } from "@/lib/northstar/members"

export async function seedCurrentMember() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) return { seeded: false as const }
  const member = await seedMember(session.user.id)
  return { seeded: Boolean(member) }
}

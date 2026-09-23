import { remember } from "@/lib/northstar/memory"
import { upsertProfile } from "@/lib/northstar/profile"
import { auditPublicIdentity } from "@/lib/northstar/research"

export async function runIdentityAuditJob(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  const audit = await auditPublicIdentity(input)
  await remember({
    userId,
    kind: "identity",
    title: "Public identity audit",
    content: audit.summary,
  })
  await upsertProfile(userId, {
    publicName: input.name,
    website: input.website,
    role: input.role,
    introComplete: true,
  })
  return audit
}

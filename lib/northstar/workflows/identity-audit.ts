import { identityAuditStep } from "./steps/identity-audit"

export async function identityAuditWorkflow(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  "use workflow"
  const audit = await identityAuditStep(userId, input)
  console.log("[northstar] identity audit workflow finished", { userId })
  return audit
}

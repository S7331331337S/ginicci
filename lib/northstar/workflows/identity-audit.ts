import { runIdentityAuditJob } from "@/lib/northstar/jobs/identity-audit"

export async function identityAuditWorkflow(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  "use workflow"
  const audit = await auditStep(userId, input)
  console.log("[northstar] identity audit workflow finished", { userId })
  return audit
}

async function auditStep(userId: string, input: { name: string; website?: string; role?: string }) {
  "use step"
  console.log("[northstar] running identity audit step", userId)
  return runIdentityAuditJob(userId, input)
}

export async function startIdentityAudit(
  userId: string,
  input: { name: string; website?: string; role?: string },
) {
  try {
    const { start } = await import("workflow/api")
    const run = await start(identityAuditWorkflow, [userId, input])
    return { ok: true as const, mode: "workflow" as const, runId: run.runId }
  } catch (error) {
    console.warn(
      "[northstar] workflow start failed, running identity audit inline:",
      error instanceof Error ? error.message : error,
    )
    const audit = await runIdentityAuditJob(userId, input)
    return { ok: true as const, mode: "inline" as const, audit }
  }
}

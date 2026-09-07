import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { RoadmapWorkspace } from "@/components/workspace/roadmap-workspace"
import { auth } from "@/lib/auth"
import { pool } from "@/lib/db"

type RoadmapRow = {
  north_star: string
  priorities: string[]
  next_action: string
  next_action_complete: boolean
}

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) redirect("/sign-in")

  const { rows } = await pool.query<RoadmapRow>(
    `SELECT north_star, priorities, next_action, next_action_complete
     FROM public.northstar_roadmaps WHERE user_id = $1`,
    [session.user.id],
  )
  const roadmap = rows[0]
    ? { northStar: rows[0].north_star, priorities: rows[0].priorities, nextAction: rows[0].next_action, nextActionComplete: rows[0].next_action_complete }
    : null

  return <RoadmapWorkspace name={session.user.name} roadmap={roadmap} />
}

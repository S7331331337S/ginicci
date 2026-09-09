import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { NorthstarChat } from "@/components/chat/northstar-chat"
import { MemberHeader } from "@/components/workspace/member-header"
import { auth } from "@/lib/auth"
import { loadMember, seedMember } from "@/lib/northstar/members"
import { listConversations, loadRoadmap } from "@/lib/northstar/persist"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) redirect("/sign-in")

  const [roadmap, conversations, member] = await Promise.all([
    loadRoadmap(session.user.id),
    listConversations(session.user.id),
    loadMember(session.user.id).then((current) => current ?? seedMember(session.user.id)),
  ])
  const latest = conversations[0]

  return (
    <main className="flex h-dvh min-h-screen flex-col bg-background">
      <MemberHeader name={session.user.name} />
      <NorthstarChat
        userName={session.user.name}
        conversationId={latest?.id}
        initialMessages={(latest?.messages ?? []) as NorthstarUIMessage[]}
        initialRoadmap={roadmap}
        member={member}
      />
    </main>
  )
}

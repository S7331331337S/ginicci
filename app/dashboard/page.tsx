import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { NorthstarChat } from "@/components/chat/northstar-chat"
import { MemberHeader } from "@/components/workspace/member-header"
import { WorkspaceRail } from "@/components/workspace/workspace-rail"
import { auth } from "@/lib/auth"
import { loadMember, seedMember } from "@/lib/northstar/members"
import { listConversations, loadConversation, loadRoadmap } from "@/lib/northstar/persist"
import { loadProfile } from "@/lib/northstar/profile"
import { listAttachments } from "@/lib/northstar/attachments"
import { listTodos } from "@/lib/northstar/todos"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ c?: string; new?: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) redirect("/sign-in")

  const params = searchParams ? await searchParams : {}
  const [roadmap, conversations, member, profile, todos, attachments] = await Promise.all([
    loadRoadmap(session.user.id),
    listConversations(session.user.id),
    loadMember(session.user.id).then((current) => current ?? seedMember(session.user.id)),
    loadProfile(session.user.id),
    listTodos(session.user.id),
    listAttachments(session.user.id),
  ])

  const startFresh = params.new === "1"
  const requested = startFresh
    ? null
    : params.c
      ? (await loadConversation(session.user.id, params.c)) ?? conversations[0]
      : conversations[0]

  return (
    <main className="app-shell flex flex-col bg-background">
      <MemberHeader name={session.user.name} />
      <div className="flex items-center justify-between border-b border-border px-5 py-3 lg:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">
          {todos.filter((todo) => todo.status !== "done").length} open
        </p>
        <Button asChild size="sm" variant="outline">
          <Link href="/dashboard?new=1">New chat</Link>
        </Button>
      </div>
      <div className="flex min-h-0 flex-1">
        <WorkspaceRail
          conversations={conversations}
          activeId={startFresh ? undefined : requested?.id}
          roadmap={roadmap}
          todos={todos}
          dailyPrompt={profile?.dailyPrompt}
          attachments={attachments}
        />
        <NorthstarChat
          key={startFresh ? "new" : requested?.id ?? "new"}
          userName={session.user.name}
          conversationId={startFresh ? undefined : requested?.id}
          initialMessages={startFresh ? [] : ((requested?.messages ?? []) as NorthstarUIMessage[])}
          initialRoadmap={roadmap}
          member={member}
          milestoneTodoId={startFresh ? null : requested?.milestoneTodoId}
          introComplete={Boolean(profile?.introComplete)}
        />
      </div>
    </main>
  )
}

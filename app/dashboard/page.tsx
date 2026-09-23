import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { NorthstarChat } from "@/components/chat/northstar-chat"
import { MemberHeader } from "@/components/workspace/member-header"
import { WorkspaceRail } from "@/components/workspace/workspace-rail"
import { auth } from "@/lib/auth"
import { ensureAccount } from "@/lib/northstar/account"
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
    ensureAccount({
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
    }),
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
      <MemberHeader
        name={session.user.name}
        tier={member?.tier}
        billingStatus={member?.billingStatus}
        hasStripeCustomer={Boolean(member?.stripeCustomerId)}
      />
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
          openTodos={todos.filter((todo) => todo.status !== "done").length}
          workspaceRail={
            <WorkspaceRail
              embedded
              conversations={conversations}
              activeId={startFresh ? undefined : requested?.id}
              roadmap={roadmap}
              todos={todos}
              dailyPrompt={profile?.dailyPrompt}
              attachments={attachments}
            />
          }
        />
      </div>
    </main>
  )
}

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { startConversation } from "@/app/actions/conversation"
import { Button } from "@/components/ui/button"
import { NorthstarChat } from "@/components/chat/northstar-chat"
import { MemberHeader } from "@/components/workspace/member-header"
import { ProgressPanel } from "@/components/workspace/progress-panel"
import { WorkspaceRail } from "@/components/workspace/workspace-rail"
import { auth } from "@/lib/auth"
import { listWorkspaceFiles } from "@/lib/northstar/files"
import { loadMember, seedMember } from "@/lib/northstar/members"
import { listConversations, loadConversation, loadRoadmap } from "@/lib/northstar/persist"
import { loadProfile } from "@/lib/northstar/profile"
import { listTodos } from "@/lib/northstar/todos"
import type { NorthstarUIMessage } from "@/lib/northstar/agent"

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ c?: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) redirect("/sign-in")

  const params = searchParams ? await searchParams : {}
  const [roadmap, conversations, member, profile, todos, files] = await Promise.all([
    loadRoadmap(session.user.id),
    listConversations(session.user.id),
    loadMember(session.user.id).then((current) => current ?? seedMember(session.user.id)),
    loadProfile(session.user.id),
    listTodos(session.user.id),
    listWorkspaceFiles(session.user.id),
  ])

  const requested = params.c
    ? (await loadConversation(session.user.id, params.c)) ?? conversations[0]
    : conversations[0]

  return (
    <main className="app-shell flex flex-col bg-background">
      <MemberHeader name={session.user.name} />
      <div className="flex items-center justify-between border-b border-border px-5 py-3 lg:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6]">
          {todos.filter((todo) => todo.status !== "done").length} open · {files.length} files
        </p>
        <form action={startConversation}>
          <Button type="submit" size="sm" variant="outline">
            New chat
          </Button>
        </form>
      </div>
      <div className="flex min-h-0 flex-1">
        <WorkspaceRail conversations={conversations} activeId={requested?.id} />
        <NorthstarChat
          key={requested?.id ?? "new"}
          userName={session.user.name}
          conversationId={requested?.id}
          initialMessages={(requested?.messages ?? []) as NorthstarUIMessage[]}
          initialRoadmap={roadmap}
          member={member}
          milestoneTodoId={requested?.milestoneTodoId}
          introComplete={Boolean(profile?.introComplete)}
        />
        <ProgressPanel profile={profile} todos={todos} files={files} roadmap={roadmap} />
      </div>
    </main>
  )
}

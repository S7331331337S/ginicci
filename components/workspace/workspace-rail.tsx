import Link from "next/link"
import { startConversation } from "@/app/actions/conversation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AttachmentRecord } from "@/lib/northstar/attachments"
import type { NorthstarTodo } from "@/lib/northstar/todos"
import type { ConversationRecord, NorthstarRoadmap } from "@/lib/northstar/types"
import { getOffering } from "@/lib/offerings"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

export function WorkspaceRail({
  conversations,
  activeId,
  roadmap,
  todos,
  dailyPrompt,
  attachments,
  embedded = false,
}: {
  conversations: ConversationRecord[]
  activeId?: string
  roadmap?: NorthstarRoadmap | null
  todos?: NorthstarTodo[]
  dailyPrompt?: string
  attachments?: AttachmentRecord[]
  embedded?: boolean
}) {
  const offering = getOffering(roadmap?.offering)
  const railTodos = (todos && todos.length > 0
    ? todos
    : [
        roadmap?.nextAction ? { id: "next", title: roadmap.nextAction, status: "open" as const } : null,
        ...(roadmap?.priorities ?? []).filter(Boolean).map((title, index) => ({
          id: `priority-${index}`,
          title,
          status: "open" as const,
        })),
      ].filter((item): item is { id: string; title: string; status: "open" } => Boolean(item)))

  return (
    <aside
      className={cn(
        "min-h-0 flex-col bg-card/30",
        embedded
          ? "flex h-full w-full"
          : "hidden w-[260px] shrink-0 border-r border-border lg:flex",
      )}
    >
      <div className="border-b border-border px-4 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eca8d6]">Threads</p>
        <Button asChild size="sm" className="mt-3 w-full">
          <Link href="/dashboard?new=1">New chat</Link>
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {conversations.length === 0 ? (
          <p className="px-2 text-sm leading-6 text-muted-foreground">
            Your first conversation becomes the start of a long memory. Just talk.
          </p>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conversation) => {
              const active = conversation.id === activeId
              return (
                <li key={conversation.id}>
                  <Link
                    href={`/dashboard?c=${conversation.id}`}
                    className={`block px-2 py-2 text-sm leading-5 ${
                      active ? "bg-card text-foreground" : "text-muted-foreground hover:bg-card/80 hover:text-foreground"
                    }`}
                  >
                    <span className="line-clamp-2">{conversation.title}</span>
                    <span className="mt-1 block font-mono text-[10px] uppercase tracking-widest">
                      {conversation.kind === "milestone" ? "Milestone" : conversation.offering || "Chat"} · {formatDate(conversation.updatedAt)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div className="space-y-4 border-t border-border px-4 py-4">
        {dailyPrompt ? (
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">Today</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{dailyPrompt}</p>
          </div>
        ) : null}
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Project</p>
          <p className="mt-2 text-sm leading-6">
            {roadmap?.northStar || "Your north star will land here after the first real conversation."}
          </p>
          {offering ? (
            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">{offering.title}</p>
          ) : null}
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Todos</p>
          {railTodos.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Next action and priorities appear here.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {railTodos.slice(0, 6).map((todo) => (
                <li key={todo.id} className="text-sm leading-6">
                  <span className={todo.status === "done" ? "text-muted-foreground line-through" : ""}>{todo.title}</span>
                  {todos?.some((item) => item.id === todo.id) ? (
                    <form action={startConversation} className="mt-1">
                      <input type="hidden" name="todoId" value={todo.id} />
                      <Button type="submit" size="sm" variant="ghost" className="h-7 px-0 text-xs">
                        Work this with Northstar
                      </Button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Files</p>
          {!attachments?.length ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Attach photos or documents in chat. They stay in your workspace.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {attachments.slice(0, 6).map((file) => (
                <li key={file.id}>
                  <a href={file.url} className="block truncate text-sm underline" target="_blank" rel="noreferrer">
                    {file.mediaType.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={file.url} alt="" className="mb-1 max-h-14 border border-border object-cover" />
                    ) : null}
                    {file.filename}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  )
}

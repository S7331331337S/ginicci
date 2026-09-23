import Link from "next/link"
import { startConversation } from "@/app/actions/conversation"
import { Button } from "@/components/ui/button"
import type { ConversationRecord } from "@/lib/northstar/types"

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

export function WorkspaceRail({
  conversations,
  activeId,
}: {
  conversations: ConversationRecord[]
  activeId?: string
}) {
  return (
    <aside className="hidden min-h-0 w-[240px] shrink-0 flex-col border-r border-border bg-card/30 lg:flex">
      <div className="border-b border-border px-4 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eca8d6]">Threads</p>
        <form action={startConversation} className="mt-3">
          <Button type="submit" size="sm" className="w-full">
            New chat
          </Button>
        </form>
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
                      {conversation.kind === "milestone" ? "Milestone" : "Chat"} · {formatDate(conversation.updatedAt)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </aside>
  )
}

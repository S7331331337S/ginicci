"use client"

import { startConversation } from "@/app/actions/conversation"
import { updateTodoStatus } from "@/app/actions/workspace"
import { Button } from "@/components/ui/button"
import type { WorkspaceFile } from "@/lib/northstar/files"
import type { NorthstarTodo } from "@/lib/northstar/todos"
import { progressFromTodos } from "@/lib/northstar/todos"
import type { NorthstarProfile } from "@/lib/northstar/profile"
import type { NorthstarRoadmap } from "@/lib/northstar/types"

export function ProgressPanel({
  profile,
  todos,
  files,
  roadmap,
}: {
  profile: NorthstarProfile | null
  todos: NorthstarTodo[]
  files: WorkspaceFile[]
  roadmap: NorthstarRoadmap | null
}) {
  const progress = progressFromTodos(todos)

  return (
    <aside className="hidden min-h-0 w-[320px] shrink-0 flex-col border-l border-border bg-card/40 lg:flex">
      <div className="border-b border-border px-5 py-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#eca8d6]">Progress</p>
        <h2 className="mt-2 font-display text-2xl leading-tight">
          {roadmap?.northStar || profile?.growingToward || "Your north star will land here."}
        </h2>
        <div className="mt-4 h-1.5 w-full bg-border">
          <div className="h-full bg-[#eca8d6]" style={{ width: `${progress.percent}%` }} />
        </div>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {progress.done} done · {progress.doing} in motion · {progress.open} open
        </p>
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {profile?.dailyPrompt ? (
          <div className="border border-[#eca8d6]/40 bg-[#eca8d6]/5 p-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#eca8d6]">Today</p>
            <p className="mt-2 text-sm leading-6">{profile.dailyPrompt}</p>
          </div>
        ) : null}

        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Todos</p>
          {todos.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              After the first plan, milestones appear here. Open any one as its own chat.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {todos.map((todo) => (
                <li key={todo.id} className="border border-border p-3">
                  <label className="flex cursor-pointer gap-2 text-sm leading-6">
                    <input
                      type="checkbox"
                      checked={todo.status === "done"}
                      onChange={() => void updateTodoStatus(todo.id, todo.status === "done" ? "open" : "done")}
                      className="mt-1 size-4 accent-[#eca8d6]"
                    />
                    <span className={todo.status === "done" ? "text-muted-foreground line-through" : ""}>
                      {todo.title}
                    </span>
                  </label>
                  <form action={startConversation} className="mt-2">
                    <input type="hidden" name="todoId" value={todo.id} />
                    <Button type="submit" size="sm" variant="ghost" className="h-7 px-2 text-xs">
                      Work this with Northstar
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Files</p>
          {files.length === 0 ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Northstar will scope profile, playbook, and identity files from the first conversation.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {files.map((file) => (
                <li key={file.id} className="font-mono text-[11px] text-muted-foreground">
                  {file.path}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  )
}

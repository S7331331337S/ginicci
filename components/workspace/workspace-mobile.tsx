"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import { ListTodo, Map, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

export function WorkspaceMobileNav({
  workspace,
  plan,
  openTodos = 0,
}: {
  workspace: ReactNode
  plan: ReactNode
  openTodos?: number
}) {
  const [panel, setPanel] = useState<"workspace" | "plan" | null>(null)

  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5 lg:hidden">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="gap-1.5"
        onClick={() => setPanel("workspace")}
      >
        <ListTodo className="size-3.5" />
        Workspace
        {openTodos > 0 ? (
          <span className="font-mono text-[10px] text-[#eca8d6]">{openTodos}</span>
        ) : null}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="gap-1.5"
        onClick={() => setPanel("plan")}
      >
        <Map className="size-3.5" />
        Plan
      </Button>
      <Button asChild size="sm" variant="ghost" className="ml-auto gap-1.5">
        <Link href="/dashboard?new=1">
          <Plus className="size-3.5" />
          New chat
        </Link>
      </Button>

      <Sheet open={panel === "workspace"} onOpenChange={(open) => setPanel(open ? "workspace" : null)}>
        <SheetContent
          side="left"
          className="h-[var(--vv-height,100dvh)] w-[min(100%,22rem)] max-w-none gap-0 p-0 sm:max-w-none"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Workspace</SheetTitle>
            <SheetDescription>Threads, daily prompt, todos, and files.</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-12">{workspace}</div>
        </SheetContent>
      </Sheet>

      <Sheet open={panel === "plan"} onOpenChange={(open) => setPanel(open ? "plan" : null)}>
        <SheetContent
          side="right"
          className="h-[var(--vv-height,100dvh)] w-[min(100%,24rem)] max-w-none gap-0 p-0 sm:max-w-none"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Your Northstar plan</SheetTitle>
            <SheetDescription>Roadmap, connections, playbook, and next action.</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden pt-12">{plan}</div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

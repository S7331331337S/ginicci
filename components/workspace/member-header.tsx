"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"

export function MemberHeader({
  name,
  variant,
}: {
  name?: string
  variant: "onboarding" | "workspace"
}) {
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5 sm:px-8">
      <Link href="/" className="flex items-center gap-2">
        <span className="font-display text-xl tracking-tight">GINICCI</span>
        <span className="font-mono text-[10px] text-muted-foreground">TM</span>
        <span className="ml-2 hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[#eca8d6] sm:inline">
          Northstar
        </span>
      </Link>
      <div className="flex items-center gap-3">
        {variant === "onboarding" ? (
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard">Workspace</Link>
          </Button>
        ) : (
          <Button asChild size="sm" variant="outline">
            <Link href="/onboarding">New conversation</Link>
          </Button>
        )}
        {name ? (
          <>
            <span className="hidden text-sm text-muted-foreground sm:inline">{name}</span>
            <Button size="sm" variant="ghost" onClick={() => void signOut()}>
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Button asChild size="sm" variant="ghost">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/sign-up">Create account</Link>
            </Button>
          </>
        )}
      </div>
    </header>
  )
}

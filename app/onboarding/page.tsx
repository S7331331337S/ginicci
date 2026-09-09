import { headers } from "next/headers"
import { NorthstarChat } from "@/components/chat/northstar-chat"
import { MemberHeader } from "@/components/workspace/member-header"
import { auth } from "@/lib/auth"

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)

  return (
    <main className="flex h-dvh min-h-screen flex-col bg-background">
      <MemberHeader name={session?.user?.name} variant="onboarding" />
      <NorthstarChat variant="onboarding" signedIn={Boolean(session?.user?.id)} userName={session?.user?.name} />
    </main>
  )
}

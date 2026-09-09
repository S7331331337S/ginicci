import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  redirect(session?.user?.id ? "/dashboard" : "/sign-up")
}

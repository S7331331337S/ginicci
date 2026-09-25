import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { ensureAccount } from "@/lib/northstar/account"
import { applyCheckoutSession, stripeConfigured, syncMemberFromStripe } from "@/lib/northstar/billing"

export const metadata = {
  title: "Checkout status — Northstar by Ginicci",
}

export default async function CheckoutCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id: sessionId } = await searchParams
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (!session?.user?.id) redirect(`/sign-in?next=${encodeURIComponent(`/checkout/complete?session_id=${sessionId ?? ""}`)}`)

  if (!sessionId || !stripeConfigured()) {
    return <CheckoutResult title="We could not confirm this checkout" detail="Return to pricing and try again, or contact support if the problem continues." />
  }

  const member = await ensureAccount({ userId: session.user.id, email: session.user.email, name: session.user.name })
  const checkout = await stripe.checkout.sessions.retrieve(sessionId).catch(() => null)
  const customerId = typeof checkout?.customer === "string" ? checkout.customer : checkout?.customer?.id

  if (!checkout || !member?.stripeCustomerId || customerId !== member.stripeCustomerId) {
    return <CheckoutResult title="We could not confirm this checkout" detail="This checkout does not belong to the signed-in account." />
  }

  if (checkout.status === "complete") {
    await applyCheckoutSession(checkout)
    await syncMemberFromStripe(session.user.id, member.stripeCustomerId)
    return <CheckoutResult title="Payment confirmed" detail="Your Northstar plan is active. Your dashboard now reflects the current billing status." success />
  }

  return <CheckoutResult title="Checkout was not completed" detail="No payment was recorded. You can safely return to pricing and try again." />
}

function CheckoutResult({ title, detail, success = false }: { title: string; detail: string; success?: boolean }) {
  return (
    <main className="keyboard-safe-page bg-background">
      <div className="mx-auto max-w-xl px-6 py-24">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Checkout</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">{title}</h1>
        <p className="mt-4 text-muted-foreground">{detail}</p>
        <Link className="mt-8 inline-flex text-sm font-medium underline underline-offset-4" href={success ? "/dashboard?billing=updated" : "/#pricing"}>
          {success ? "Go to dashboard" : "Return to pricing"}
        </Link>
      </div>
    </main>
  )
}

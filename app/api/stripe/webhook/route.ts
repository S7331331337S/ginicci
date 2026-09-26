import type Stripe from "stripe"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 400 })
}

export async function POST(request: Request) {
  const [{ applyCheckoutSession, applyStripeSubscription }, { stripe }] = await Promise.all([
    import("@/lib/northstar/billing"),
    import("@/lib/stripe"),
  ])
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) return Response.json({ error: "Webhook is not configured" }, { status: 503 })

  const signature = request.headers.get("stripe-signature")
  if (!signature) return unauthorized()

  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(payload, signature, secret)
  } catch (error) {
    console.error("[northstar] stripe webhook signature failed:", error instanceof Error ? error.message : error)
    return unauthorized()
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await applyCheckoutSession(event.data.object as Stripe.Checkout.Session)
        break
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await applyStripeSubscription(event.data.object as Stripe.Subscription)
        break
      case "invoice.paid":
      case "invoice.payment_failed": {
        const subscriptionId = invoiceSubscriptionId(event.data.object as Stripe.Invoice)
        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          await applyStripeSubscription(subscription)
        }
        break
      }
      default:
        break
    }
  } catch (error) {
    console.error("[northstar] stripe webhook handler failed:", error instanceof Error ? error.message : error)
    return Response.json({ error: "Webhook handler failed" }, { status: 500 })
  }

  return Response.json({ received: true })
}

function invoiceSubscriptionId(invoice: Stripe.Invoice) {
  const legacy = (invoice as Stripe.Invoice & { subscription?: string | { id?: string } }).subscription
  if (typeof legacy === "string") return legacy
  if (legacy?.id) return legacy.id
  const parent = (invoice as Stripe.Invoice & {
    parent?: { subscription_details?: { subscription?: string } }
  }).parent
  return parent?.subscription_details?.subscription ?? null
}

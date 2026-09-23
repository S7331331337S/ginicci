"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { stripe } from "@/lib/stripe"
import { ensureAccount } from "@/lib/northstar/account"
import { syncMemberFromStripe } from "@/lib/northstar/billing"
import { getTier, type BillingInterval } from "@/lib/tiers"

function integrationIdentifier(label: string) {
  const suffix = Array.from({ length: 8 }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("")
  return `${label}_${suffix}`
}

async function requireSessionUser() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) throw new Error("Sign in to continue.")
  return session.user
}

export async function startSubscriptionCheckout(
  tierId: string,
  interval: BillingInterval,
) {
  const tier = getTier(tierId)
  if (!tier) throw new Error("Invalid tier")
  if (interval !== "monthly" && interval !== "annual") {
    throw new Error("Invalid billing interval")
  }
  if (tier.priceInCents[interval] <= 0) {
    throw new Error("Tier is not eligible for checkout")
  }

  const user = await requireSessionUser()
  const member = await ensureAccount({
    userId: user.id,
    email: user.email,
    name: user.name,
  })
  if (!member?.stripeCustomerId) {
    throw new Error("Could not attach this account to billing yet. Try again in a moment.")
  }

  const unitAmount =
    interval === "annual"
      ? tier.priceInCents.annual * 12
      : tier.priceInCents.monthly

  const checkout = await stripe.checkout.sessions.create({
    ui_mode: "embedded_page",
    mode: "subscription",
    redirect_on_completion: "never",
    customer: member.stripeCustomerId,
    client_reference_id: user.id,
    payment_method_collection: "always",
    integration_identifier: integrationIdentifier("northstar_builder"),
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Northstar ${tier.name}`,
            description: tier.description,
          },
          unit_amount: unitAmount,
          recurring: {
            interval: interval === "annual" ? "year" : "month",
          },
        },
        quantity: 1,
      },
    ],
    subscription_data: {
      ...(tier.trialPeriodDays ? { trial_period_days: tier.trialPeriodDays } : {}),
      metadata: {
        tierId: tier.id,
        interval,
        userId: user.id,
      },
    },
    metadata: {
      tierId: tier.id,
      interval,
      userId: user.id,
    },
  })

  return checkout.client_secret
}

export async function syncCurrentBilling() {
  const user = await requireSessionUser().catch(() => null)
  if (!user) return { synced: false as const }
  const member = await ensureAccount({
    userId: user.id,
    email: user.email,
    name: user.name,
  })
  if (!member?.stripeCustomerId) return { synced: false as const, tier: member?.tier ?? "explorer" }
  await syncMemberFromStripe(user.id, member.stripeCustomerId)
  return { synced: true as const, tier: member.tier }
}

export async function startBillingPortal() {
  const user = await requireSessionUser()
  const member = await ensureAccount({
    userId: user.id,
    email: user.email,
    name: user.name,
  })
  if (!member?.stripeCustomerId) {
    throw new Error("No billing customer is attached to this account yet.")
  }
  const origin =
    process.env.BETTER_AUTH_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  const portal = await stripe.billingPortal.sessions.create({
    customer: member.stripeCustomerId,
    return_url: `${origin}/dashboard`,
  })
  return portal.url
}

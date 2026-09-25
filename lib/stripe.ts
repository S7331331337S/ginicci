import "server-only"

import Stripe from "stripe"

let client: Stripe | undefined

function getStripe() {
  const apiKey = process.env.STRIPE_SECRET_KEY
  if (!apiKey) throw new Error("STRIPE_SECRET_KEY is not configured")
  client ??= new Stripe(apiKey)
  return client
}

// Avoid constructing Stripe during Next.js route collection. Callers only resolve
// the client when a request actually uses Stripe.
export const stripe = new Proxy({} as Stripe, {
  get(_target, property, receiver) {
    return Reflect.get(getStripe(), property, receiver)
  },
})

import "server-only"

import Stripe from "stripe"

let cached: Stripe | undefined

export function getStripe() {
  if (!cached) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) {
      throw new Error("STRIPE_SECRET_KEY is not configured")
    }
    cached = new Stripe(key)
  }
  return cached
}

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, property) {
    const client = getStripe()
    const value = Reflect.get(client, property, client)
    return typeof value === "function" ? value.bind(client) : value
  },
})

import assert from "node:assert/strict"
import test from "node:test"
import { billingFromSubscription } from "./billing-map"

function subscription(overrides: Record<string, unknown>) {
  return {
    id: "sub_123",
    customer: "cus_123",
    status: "trialing",
    trial_end: 1_800_000_000,
    current_period_end: 1_800_086_400,
    metadata: { tierId: "builder" },
    items: { data: [] },
    ...overrides,
  } as never
}

test("trialing Builder stays paid", () => {
  const snapshot = billingFromSubscription(subscription({}))
  assert.equal(snapshot.tier, "builder")
  assert.equal(snapshot.billingStatus, "trial")
  assert.equal(snapshot.stripeSubscriptionId, "sub_123")
})

test("canceled subscriptions return to Explorer", () => {
  const snapshot = billingFromSubscription(subscription({ status: "canceled" }))
  assert.equal(snapshot.tier, "explorer")
  assert.equal(snapshot.billingStatus, "canceled")
})

test("active Catalyst metadata is preserved", () => {
  const snapshot = billingFromSubscription(
    subscription({ status: "active", metadata: { tierId: "catalyst" } }),
  )
  assert.equal(snapshot.tier, "catalyst")
  assert.equal(snapshot.billingStatus, "active")
})

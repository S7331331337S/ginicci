import assert from "node:assert/strict"
import test from "node:test"
import { continuePath, safeNextPath } from "./auth-redirect"

test("keeps relative destinations", () => {
  assert.equal(safeNextPath("/checkout?tier=builder&interval=monthly"), "/checkout?tier=builder&interval=monthly")
})

test("rejects open redirects", () => {
  assert.equal(safeNextPath("https://evil.example/phish"), "/dashboard")
  assert.equal(safeNextPath("//evil.example"), "/dashboard")
  assert.equal(safeNextPath("dashboard"), "/dashboard")
})

test("builds the post-verify continue path", () => {
  assert.equal(continuePath("/dashboard"), "/account/continue")
  assert.equal(continuePath("/checkout?tier=builder"), "/account/continue?next=%2Fcheckout%3Ftier%3Dbuilder")
})

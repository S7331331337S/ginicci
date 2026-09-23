import assert from "node:assert/strict"
import test from "node:test"
import { classifyLane } from "./router"

test("new members stay on the reasoning lane", () => {
  assert.equal(classifyLane("hey", { introComplete: false }), "reasoning")
})

test("everyday follow-up uses the cheap lane after intro", () => {
  assert.equal(classifyLane("thanks, that helps", { introComplete: true }), "conversation")
})

test("plans and audits use reasoning", () => {
  assert.equal(classifyLane("draft a 30-day plan", { introComplete: true }), "reasoning")
})

test("visual language uses the media lane", () => {
  assert.equal(classifyLane("make an image of my public identity", { introComplete: true }), "media")
})

import assert from "node:assert/strict"
import test from "node:test"
import { classifyLane, lastUserText } from "./router"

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

test("file-only turns still produce a query", () => {
  assert.equal(
    lastUserText([
      {
        role: "user",
        parts: [{ type: "file", filename: "deck.pdf" }],
      },
    ]),
    "The user attached files: deck.pdf",
  )
})

import assert from "node:assert/strict"
import test from "node:test"
import { composeDailyPrompt } from "./daily-loop"

test("daily prompt names the next move", () => {
  const prompt = composeDailyPrompt({
    displayName: "Ada",
    northStar: "ship the studio",
    nextMove: "write the offer page",
  })
  assert.match(prompt, /Ada/)
  assert.match(prompt, /ship the studio/)
  assert.match(prompt, /write the offer page/)
})

import assert from "node:assert/strict"
import test from "node:test"
import { lastAssistantText, speakableText } from "./speakable"

test("strips roadmap headings and markdown for speech", () => {
  const spoken = speakableText("NORTHSTAR ROADMAP\n**Next** you should [call](https://x.test) Maya.")
  assert.equal(spoken, "Next you should call Maya.")
})

test("cuts long replies at a sentence", () => {
  const spoken = speakableText("First move. Second move that we can say. Then a long leftover.", 20)
  assert.equal(spoken, "First move.")
})

test("reads the latest assistant text part", () => {
  assert.equal(
    lastAssistantText([
      { role: "user", parts: [{ type: "text", text: "hi" }] },
      { role: "assistant", parts: [{ type: "text", text: "What's moving?" }] },
    ]),
    "What's moving?",
  )
})

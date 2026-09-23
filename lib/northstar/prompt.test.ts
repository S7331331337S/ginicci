import assert from "node:assert/strict"
import test from "node:test"
import { NORTHSTAR_INSTRUCTIONS } from "./prompt"

test("first meeting does not script a capabilities dump", () => {
  assert.match(NORTHSTAR_INSTRUCTIONS, /already in the room/)
  assert.match(NORTHSTAR_INSTRUCTIONS, /how we work/)
  assert.doesNotMatch(NORTHSTAR_INSTRUCTIONS, /Say who you are/)
  assert.doesNotMatch(NORTHSTAR_INSTRUCTIONS, /Say what you are here to do/)
  assert.doesNotMatch(NORTHSTAR_INSTRUCTIONS, /Say how you work/)
})

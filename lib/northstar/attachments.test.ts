import assert from "node:assert/strict"
import test from "node:test"
import {
  decodeDataUrl,
  extractTextPreview,
  isAllowedMediaType,
  parseAttachmentId,
  safeFilename,
  toDataUrl,
} from "./attachments"

test("allows photos, pdfs, and text", () => {
  assert.equal(isAllowedMediaType("image/jpeg"), true)
  assert.equal(isAllowedMediaType("image/heic"), true)
  assert.equal(isAllowedMediaType("application/pdf"), true)
  assert.equal(isAllowedMediaType("text/plain"), true)
  assert.equal(isAllowedMediaType("application/zip"), false)
})

test("parses hosted attachment ids", () => {
  assert.equal(parseAttachmentId("/api/files/file_abc"), "file_abc")
  assert.equal(parseAttachmentId("https://ginicci.com/api/files/file_abc?download=1"), "file_abc")
  assert.equal(parseAttachmentId("data:image/png;base64,xx"), null)
})

test("decodes data urls and extracts text", () => {
  const dataUrl = toDataUrl("text/plain", Buffer.from("hello northstar"))
  const decoded = decodeDataUrl(dataUrl)
  assert.ok(decoded)
  assert.equal(decoded.mediaType, "text/plain")
  assert.equal(extractTextPreview(decoded.mediaType, decoded.bytes), "hello northstar")
})

test("sanitizes filenames", () => {
  assert.equal(safeFilename("../../secret.png"), "..-..-secret.png")
  assert.equal(safeFilename(""), "upload")
})

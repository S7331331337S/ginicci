import { Resend } from "resend"

const from = process.env.RESEND_FROM_EMAIL || "Ginicci <hello@ginicci.com>"

export async function sendVerificationEmail(input: { email: string; name: string; url: string }) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured")

  const { error } = await new Resend(apiKey).emails.send({
    from,
    to: input.email,
    subject: "Confirm your Ginicci account",
    html: `<p>Hi ${escapeHtml(input.name || "there")},</p><p>Confirm your email address to start using Northstar.</p><p><a href="${input.url}">Confirm email address</a></p><p>If you did not create this account, you can ignore this email.</p>`,
  })

  if (error) throw new Error(`Resend failed to send verification email: ${error.message}`)
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  })[character] || character)
}

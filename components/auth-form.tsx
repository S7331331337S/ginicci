'use client'

import { FormEvent, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { completeAccountAccess } from '@/app/actions/member'
import { Button } from '@/components/ui/button'
import { BorderBeam } from '@/components/ui/border-beam'
import { continuePath, safeNextPath } from '@/lib/auth-redirect'
import { authClient } from '@/lib/auth-client'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const searchParams = useSearchParams()
  const next = useMemo(() => safeNextPath(searchParams.get('next')), [searchParams])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [emailForResend, setEmailForResend] = useState('')

  async function finishSignedIn() {
    await completeAccountAccess()
    window.location.assign(next)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError('')
    setNotice('')
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email'))
    setEmailForResend(email)
    const callbackURL = continuePath(next)
    const result = mode === 'sign-up'
      ? await authClient.signUp.email({
          email,
          password: String(data.get('password')),
          name: String(data.get('name')),
          callbackURL,
        })
      : await authClient.signIn.email({
          email,
          password: String(data.get('password')),
          callbackURL,
        })
    if (result.error) {
      const message = result.error.message || "We couldn't complete that request. Check your details and try again."
      setError(message)
    } else if (mode === 'sign-up') {
      setNotice('Check your inbox and confirm the email. That is what opens your workspace.')
    } else {
      await finishSignedIn()
    }
    setPending(false)
  }

  async function resend() {
    if (!emailForResend) return
    setPending(true)
    setError('')
    const result = await authClient.sendVerificationEmail({
      email: emailForResend,
      callbackURL: continuePath(next),
    })
    if (result.error) {
      setError(result.error.message || 'Could not resend that email just now.')
    } else {
      setNotice('We sent another confirmation email.')
    }
    setPending(false)
  }

  const unverified = /verif/i.test(error)

  return (
    <BorderBeam
      size="md"
      colorVariant="colorful"
      strength={0.7}
      theme="dark"
      borderRadius={0}
      className="mx-auto w-full max-w-md"
    >
      <form onSubmit={submit} className="flex w-full flex-col gap-5 border border-border bg-card p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Ginicci / Northstar</p>
        <h1 className="text-4xl font-display">{mode === 'sign-up' ? 'Create your free account.' : 'Welcome back.'}</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {mode === 'sign-up'
            ? 'Explorer is free. Confirm your email, then Northstar opens your workspace. Billing identity is created in the background so upgrades stay attached to this account.'
            : 'Sign in to your workspace, memory, and the work still waiting.'}
        </p>
        {mode === 'sign-up' && <input name="name" required autoComplete="name" enterKeyHint="next" placeholder="Your name" className="border border-border bg-background px-4 py-3 text-base" />}
        <input name="email" type="email" required autoComplete="email" inputMode="email" enterKeyHint="next" placeholder="Email address" className="border border-border bg-background px-4 py-3 text-base" />
        <input name="password" type="password" required minLength={8} autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} enterKeyHint="done" placeholder="Password" className="border border-border bg-background px-4 py-3 text-base" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
        {unverified ? (
          <Button type="button" variant="outline" disabled={pending} onClick={() => void resend()}>
            Resend confirmation email
          </Button>
        ) : null}
        <Button disabled={pending}>{pending ? 'Please wait...' : mode === 'sign-up' ? 'Create account' : 'Sign in'}</Button>
        <a href={mode === 'sign-up' ? `/sign-in?next=${encodeURIComponent(next)}` : `/sign-up?next=${encodeURIComponent(next)}`} className="text-center text-sm text-muted-foreground underline">
          {mode === 'sign-up' ? 'Already have an account? Sign in' : 'Need an account? Create one'}
        </a>
      </form>
    </BorderBeam>
  )
}

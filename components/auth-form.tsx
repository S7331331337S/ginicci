'use client'

import { FormEvent, useState } from 'react'
import { useRouter } from 'next/navigation'
import { seedCurrentMember } from '@/app/actions/member'
import { Button } from '@/components/ui/button'
import { BorderBeam } from '@/components/ui/border-beam'
import { authClient } from '@/lib/auth-client'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setError('')
    const data = new FormData(event.currentTarget)
    const result = mode === 'sign-up'
      ? await authClient.signUp.email({ email: String(data.get('email')), password: String(data.get('password')), name: String(data.get('name')) })
      : await authClient.signIn.email({ email: String(data.get('email')), password: String(data.get('password')) })
    if (result.error) {
      setError(result.error.message || "We couldn't complete that request. Check your details and try again.")
    } else if (mode === 'sign-up') {
      setError('Check your inbox to confirm your email address before signing in.')
    } else {
      await seedCurrentMember()
      router.push('/dashboard')
      router.refresh()
    }
    setPending(false)
  }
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
            ? 'Explorer is free. Sign up and Northstar starts with you immediately — no extra onboarding steps.'
            : 'Sign in to your workspace, memory, and the work still waiting.'}
        </p>
        {mode === 'sign-up' && <input name="name" required autoComplete="name" enterKeyHint="next" placeholder="Your name" className="border border-border bg-background px-4 py-3 text-base" />}
        <input name="email" type="email" required autoComplete="email" inputMode="email" enterKeyHint="next" placeholder="Email address" className="border border-border bg-background px-4 py-3 text-base" />
        <input name="password" type="password" required minLength={8} autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} enterKeyHint="done" placeholder="Password" className="border border-border bg-background px-4 py-3 text-base" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button disabled={pending}>{pending ? 'Please wait...' : mode === 'sign-up' ? 'Create account' : 'Sign in'}</Button>
        <a href={mode === 'sign-up' ? '/sign-in' : '/sign-up'} className="text-center text-sm text-muted-foreground underline">{mode === 'sign-up' ? 'Already have an account? Sign in' : 'Need an account? Create one'}</a>
      </form>
    </BorderBeam>
  )
}

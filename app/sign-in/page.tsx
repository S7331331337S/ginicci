import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { auth } from '@/lib/auth'

export default async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (session?.user?.id) redirect('/dashboard')
  return (
    <main className="keyboard-safe-page flex items-start justify-center bg-background px-6 pt-16 sm:items-center sm:pt-8">
      <AuthForm mode="sign-in" />
    </main>
  )
}

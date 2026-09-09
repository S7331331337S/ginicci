import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { auth } from '@/lib/auth'

export default async function SignUpPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  if (session?.user?.id) redirect('/dashboard')
  return <main className="flex min-h-screen items-center justify-center bg-background px-6"><AuthForm mode="sign-up" /></main>
}

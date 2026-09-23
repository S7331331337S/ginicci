import { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { auth } from '@/lib/auth'
import { safeNextPath } from '@/lib/auth-redirect'

export default async function SignUpPage({
  searchParams,
}: {
  searchParams?: Promise<{ next?: string }>
}) {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  const params = searchParams ? await searchParams : {}
  if (session?.user?.id) redirect(safeNextPath(params.next))
  return (
    <main className="keyboard-safe-page flex items-start justify-center bg-background px-6 pt-16 sm:items-center sm:pt-8">
      <Suspense>
        <AuthForm mode="sign-up" />
      </Suspense>
    </main>
  )
}

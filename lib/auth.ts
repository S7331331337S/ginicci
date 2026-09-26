import { betterAuth } from 'better-auth'
import { pool } from '@/lib/db'
import { seedMember } from '@/lib/northstar/members'
import { sendVerificationEmail } from '@/lib/email'

const originValues = [
  'https://ginicci.app',
  'https://www.ginicci.app',
  process.env.V0_RUNTIME_URL,
  process.env.V0_DEV_APP_URL,
  process.env.V0_BUILD_URL,
  process.env.V0_SANDBOX_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
].filter((value): value is string => Boolean(value))

export const auth = betterAuth({
  database: pool,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: { enabled: true, requireEmailVerification: true },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail({ email: user.email, name: user.name, url })
    },
  },
  baseURL: process.env.BETTER_AUTH_URL || originValues[0],
  trustedOrigins: ['http://localhost:3000', ...originValues],
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await seedMember(user.id, user.name)
        },
      },
    },
  },
  ...(process.env.NODE_ENV === 'development'
    ? { advanced: { defaultCookieAttributes: { sameSite: 'none' as const, secure: true } } }
    : {}),
})

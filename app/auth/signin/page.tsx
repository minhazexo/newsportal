import Link from 'next/link'
import { SignInForm } from '@/components/SignInForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Sign In · News Portal',
}

export default function SignInPage() {
  const oauthProviders = [
    process.env.GOOGLE_CLIENT_ID ? 'google' : null,
    process.env.GITHUB_ID ? 'github' : null,
  ].filter(Boolean) as string[]

  return (
    <div className="mx-auto max-w-[440px] py-14">
      <Link href="/" className="block text-center font-serif text-3xl font-black tracking-tight text-ink">
        News Portal
      </Link>
      <p className="mt-2 text-center font-serif text-[16px] text-ink-muted">
        Welcome back — sign in to continue reading.
      </p>

      <div className="mt-8 border border-rule bg-paper p-7 shadow-[0_1px_4px_var(--col-shadow)]">
        <SignInForm oauthProviders={oauthProviders} />
      </div>
    </div>
  )
}

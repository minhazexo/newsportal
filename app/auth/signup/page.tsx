import Link from 'next/link'
import { SignUpForm } from '@/components/SignUpForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Create Account · News Portal',
}

export default function SignUpPage() {
  return (
    <div className="mx-auto max-w-[440px] py-14">
      <Link href="/" className="block text-center font-serif text-3xl font-black tracking-tight text-ink">
        News Portal
      </Link>
      <p className="mt-2 text-center font-serif text-[16px] text-ink-muted">
        Create a free account to save articles and personalize your newsroom.
      </p>

      <div className="mt-8 border border-rule bg-paper p-7 shadow-[0_1px_4px_var(--col-shadow)]">
        <SignUpForm />
      </div>
    </div>
  )
}

import { Suspense } from 'react'
import { Skeleton } from '@/components/layouts/loading-skeleton'
import { BightSignIn, AuthLayout } from '@/features/auth'

export default function SignInPage() {
  return (
    <AuthLayout title="Sign In">
      <Suspense fallback={<Skeleton className="h-[360px] w-full rounded-2xl" />}>
        <BightSignIn />
      </Suspense>
    </AuthLayout>
  )
}

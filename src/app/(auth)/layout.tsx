import type { ReactNode } from 'react'
import ConvexClientProvider from '@/providers/convex-client-provider'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <ConvexClientProvider>{children}</ConvexClientProvider>
}

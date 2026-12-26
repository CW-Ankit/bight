'use client'

import { useState, type ComponentProps } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Logo } from '@/components/ui/logo'

const ConvexFeedbackDialog = dynamic(
  () =>
    Promise.all([
      import('@/providers/convex-client-provider'),
      import('@/components/layouts/feedback-dialog'),
    ]).then(([providerMod, dialogMod]) => {
      const Provider = providerMod.default
      const Dialog = dialogMod.FeedbackDialog
      return function LazyFeedbackDialog(
        props: ComponentProps<typeof dialogMod.FeedbackDialog>
      ) {
        return (
          <Provider>
            <Dialog {...props} />
          </Provider>
        )
      }
    }),
  { ssr: false }
)

export function LandingFooter() {
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  return (
    <footer className="mx-auto w-full max-w-6xl px-6 pb-28 pt-8 border-t border-border-default">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-text-secondary">
          <Logo size={18} className="text-accent-primary-text" />
          <span className="font-heading text-sm font-semibold tracking-tight text-text-primary">
            Ghost AI
          </span>
          <span className="text-xs text-text-faint">Public beta</span>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-muted"
        >
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="cursor-pointer transition-colors hover:text-text-primary"
          >
            Send feedback
          </button>
          <Link href="/privacy" className="transition-colors hover:text-text-primary">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-text-primary">
            Terms
          </Link>
        </nav>
      </div>

      {feedbackOpen && (
        <ConvexFeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      )}
    </footer>
  )
}

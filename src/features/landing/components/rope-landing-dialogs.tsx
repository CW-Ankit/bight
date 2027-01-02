'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useMutation } from 'convex/react'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { api } from '@/convex/_generated/api'

export type RopeWaitlistPlan = 'pro' | 'team' | 'general'
export type RopeFeedbackCategory = 'bug' | 'feature' | 'general'

interface RopeWaitlistDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultPlan: RopeWaitlistPlan
  source: string
}

interface RopeFeedbackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  )
}

export function RopeWaitlistDialog({
  open,
  onOpenChange,
  defaultPlan,
  source,
}: RopeWaitlistDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const { user } = useUser()
  const joinWaitlist = useMutation(api.beta.joinWaitlist)

  const [email, setEmail] = useState(() => user?.primaryEmailAddress?.emailAddress ?? '')
  const [plan, setPlan] = useState<RopeWaitlistPlan>(defaultPlan)
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{ text: string; isError?: boolean }>({ text: '' })
  const [prevOpen, setPrevOpen] = useState(open)

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setPlan(defaultPlan)
      setStatus({ text: '' })
      const userEmail = user?.primaryEmailAddress?.emailAddress
      if (userEmail && !email) {
        setEmail(userEmail)
      }
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      emailRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setStatus({ text: 'Enter your email address.', isError: true })
      return
    }

    setIsSubmitting(true)
    setStatus({ text: '' })
    try {
      const result = await joinWaitlist({
        email: trimmedEmail,
        planInterest: plan,
        source,
        ...(note.trim() ? { note: note.trim() } : {}),
      })
      const label = plan === 'general' ? 'Early access' : plan === 'team' ? 'Team' : 'Pro'
      const msg = result.alreadyJoined
        ? `Updated your waitlist preference for ${label}.`
        : `You’re on the list for ${label}. We’ll email you before paid plans open.`
      setStatus({ text: msg })
      toast.success(result.alreadyJoined ? 'Waitlist preferences updated.' : 'You are on the waitlist.')
    } catch (error: unknown) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : 'Could not join the waitlist. Try again.'
      setStatus({ text: msg, isError: true })
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="d-wait"
      className="bight-rope-dialog"
      aria-labelledby="dw-h"
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onOpenChange(false)
      }}
    >
      <form onSubmit={handleSubmit}>
        <button
          className="icon x"
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
        >
          <CloseIcon />
        </button>
        <h2 id="dw-h">Join the waitlist</h2>
        <p>
          Bight is in free public beta. Paid plans with persistent AI chat history, version
          history, and higher limits are next.
        </p>
        <label>
          Work or personal email
          <input
            ref={emailRef}
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <fieldset>
          <legend>Interested in</legend>
          <label>
            <input
              type="radio"
              name="plan"
              value="pro"
              checked={plan === 'pro'}
              onChange={() => setPlan('pro')}
            />
            <span>Pro</span>
          </label>
          <label>
            <input
              type="radio"
              name="plan"
              value="team"
              checked={plan === 'team'}
              onChange={() => setPlan('team')}
            />
            <span>Team</span>
          </label>
          <label>
            <input
              type="radio"
              name="plan"
              value="general"
              checked={plan === 'general'}
              onChange={() => setPlan('general')}
            />
            <span>Early access</span>
          </label>
        </fieldset>
        <label>
          What are you designing? (optional)
          <input
            type="text"
            name="note"
            maxLength={500}
            placeholder="Team size, workflow, or feature request"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button className="btn big" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Joining…' : 'Join waitlist'}
        </button>
        <p className={status.isError ? 'status error' : 'status'} role="status">
          {status.text}
        </p>
      </form>
    </dialog>
  )
}

export function RopeFeedbackDialog({ open, onOpenChange }: RopeFeedbackDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { user } = useUser()
  const submitFeedback = useMutation(api.beta.submitFeedback)

  const [category, setCategory] = useState<RopeFeedbackCategory>('bug')
  const [details, setDetails] = useState('')
  const [email, setEmail] = useState(() => user?.primaryEmailAddress?.emailAddress ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{ text: string; isError?: boolean }>({ text: '' })
  const [prevOpen, setPrevOpen] = useState(open)

  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setStatus({ text: '' })
      const userEmail = user?.primaryEmailAddress?.emailAddress
      if (userEmail && !email) {
        setEmail(userEmail)
      }
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      textareaRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = details.trim()
    if (trimmed.length < 5) {
      setStatus({ text: 'Please share at least 5 characters.', isError: true })
      return
    }

    setIsSubmitting(true)
    setStatus({ text: '' })
    try {
      await submitFeedback({
        category,
        message: trimmed,
        ...(email.trim() ? { email: email.trim() } : {}),
        ...(typeof window !== 'undefined'
          ? {
              pagePath: window.location.pathname,
              userAgent: navigator.userAgent.slice(0, 300),
            }
          : {}),
      })
      setDetails('')
      setStatus({ text: 'Feedback sent. Thanks for helping improve Bight.' })
      toast.success('Feedback sent. Thanks for helping improve Bight.')
    } catch (error: unknown) {
      const msg =
        error instanceof Error && error.message
          ? error.message
          : 'Could not send feedback. Try again.'
      setStatus({ text: msg, isError: true })
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="d-feed"
      className="bight-rope-dialog"
      aria-labelledby="df-h"
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onOpenChange(false)
      }}
    >
      <form onSubmit={handleSubmit}>
        <button
          className="icon x"
          type="button"
          aria-label="Close"
          onClick={() => onOpenChange(false)}
        >
          <CloseIcon />
        </button>
        <h2 id="df-h">Send beta feedback</h2>
        <p>Report a bug, request a feature, or tell us what felt rough.</p>
        <fieldset>
          <legend>Type</legend>
          <label>
            <input
              type="radio"
              name="type"
              value="bug"
              checked={category === 'bug'}
              onChange={() => setCategory('bug')}
            />
            <span>Bug</span>
          </label>
          <label>
            <input
              type="radio"
              name="type"
              value="feature"
              checked={category === 'feature'}
              onChange={() => setCategory('feature')}
            />
            <span>Idea</span>
          </label>
          <label>
            <input
              type="radio"
              name="type"
              value="general"
              checked={category === 'general'}
              onChange={() => setCategory('general')}
            />
            <span>General</span>
          </label>
        </fieldset>
        <label>
          Details
          <textarea
            ref={textareaRef}
            name="details"
            rows={3}
            required
            minLength={5}
            maxLength={2000}
            placeholder="What happened, and what did you expect to happen?"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>
        <label>
          Reply email (optional)
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="btn big" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send feedback'}
        </button>
        <p className={status.isError ? 'status error' : 'status'} role="status">
          {status.text}
        </p>
      </form>
    </dialog>
  )
}

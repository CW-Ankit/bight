'use client'

import React, { useId, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useClerk, useOrganization, useUser } from '@clerk/nextjs'
import {
  Check,
  ChevronsUpDown,
  Loader2,
  LogOut,
  type LucideIcon,
  MessageSquare,
  Plus,
  Settings,
  SlidersHorizontal,
  User as UserIcon,
  UserPlus,
} from 'lucide-react'
import { AnchoredPopup } from '@/components/ui/anchored-popup'
import { BightScrollArea } from '@/components/ui/bight-scroll-area'
import { EditorButton } from '@/components/ui/editor-button'
import { editorButtonClass } from '@/components/ui/editor-button-styles'
import { FeedbackDialog } from '@/components/layouts/feedback-dialog'
import { Skeleton } from '@/components/layouts/loading-skeleton'
import { useOrgInviteAcceptance } from '@/hooks/use-org-invite-acceptance'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { BightAvatar, extractClerkError, formatOrgRole } from './clerk-shared'
import { BightCreateOrgDialog } from './org-dialogs'
import { useOrganizationModal } from './org-profile-dialog'
import { BightWorkspaceSettingsDialog } from './settings-dialog'

interface BightUserButtonProps {
  /** `sidebar` renders a full-width card matching BightOrgSwitcher; `header` renders a tactile button; `compact` renders an avatar ring. */
  variant?: 'header' | 'sidebar' | 'compact'
  className?: string
}

interface MenuActionRowProps {
  icon: LucideIcon
  label: string
  hint?: string
  onClick: () => void
  iconClassName?: string
}

function MenuActionRow({
  icon: Icon,
  label,
  hint,
  onClick,
  iconClassName,
}: MenuActionRowProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.06] focus-visible:outline-none cursor-pointer"
    >
      <Icon className={cn('h-4 w-4 shrink-0 text-text-secondary', iconClassName)} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-medium text-text-primary">{label}</div>
        {hint && <div className="truncate text-[11px] text-text-muted">{hint}</div>}
      </div>
    </button>
  )
}

export function BightUserButton({ variant = 'header', className }: BightUserButtonProps) {
  const router = useRouter()
  const { user, isLoaded, isSignedIn } = useUser()
  const { organization, membership } = useOrganization()
  const clerk = useClerk()

  const [open, setOpen] = useState(false)
  const [workspaceOpen, setWorkspaceOpen] = useState(false)
  const [createOrgOpen, setCreateOrgOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [switchingId, setSwitchingId] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const { openOrganizationModal, orgModalPortals } = useOrganizationModal()
  const {
    isLoaded: isOrgsLoaded,
    pendingInvites,
    acceptingKey,
    acceptPendingInvite,
    userMemberships,
    setActive,
  } = useOrgInviteAcceptance({
    loadPending: Boolean(isSignedIn),
    onAccepted: () => setOpen(false),
  })

  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  const triggerId = useId()

  if (!isLoaded) {
    return (
      <Skeleton
        className={cn(
          variant === 'sidebar'
            ? 'h-10 w-full rounded-xl'
            : variant === 'compact'
              ? 'h-8 w-8 rounded-full'
              : 'h-9 w-9 rounded-xl sm:w-28',
          className
        )}
      />
    )
  }

  if (!isSignedIn || !user) {
    return (
      <Link
        href="/sign-in"
        className={editorButtonClass({ tone: 'surface', size: 'sm' })}
      >
        Sign in
      </Link>
    )
  }

  const displayName =
    user.fullName ||
    user.firstName ||
    user.username ||
    user.primaryEmailAddress?.emailAddress ||
    'User'
  const shortName = user.firstName || user.username || displayName.split(' ')[0]
  const email = user.primaryEmailAddress?.emailAddress || ''
  const personalLabel = user.fullName || user.firstName || user.username || 'Personal workspace'
  const orgMemberships = userMemberships.data || []
  const isOrgAdmin = membership?.role === 'org:admin'
  const activeWorkspaceLabel = organization ? organization.name : 'Personal workspace'

  const handleSelectWorkspace = async (orgId: string | null) => {
    if (!setActive) return
    const targetKey = orgId ?? '__personal__'
    setSwitchingId(targetKey)
    try {
      await setActive({ organization: orgId })
      setOpen(false)
      router.push('/editor')
    } catch (err) {
      toast.error(extractClerkError(err, 'Could not switch workspace'))
    } finally {
      setSwitchingId(null)
    }
  }

  const openWorkspaceSettings = () => {
    setOpen(false)
    setWorkspaceOpen(true)
  }

  const openAccountSettings = () => {
    setOpen(false)
    clerk.openUserProfile()
  }

  const openOrganizationSettings = () => {
    setOpen(false)
    openOrganizationModal('default')
  }

  const openFeedback = () => {
    setOpen(false)
    setFeedbackOpen(true)
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await clerk.signOut({ redirectUrl: '/' })
    } finally {
      setSigningOut(false)
      setOpen(false)
    }
  }

  return (
    <div
      className={cn(
        'relative inline-flex items-center',
        variant === 'sidebar' && 'w-full',
        className
      )}
    >
      {variant === 'sidebar' ? (
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Open account and workspace menu"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer',
            'hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-primary-text',
            open && 'bg-white/[0.07]'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BightAvatar
              imageUrl={user.imageUrl}
              hasImage={user.hasImage}
              name={displayName}
              size="sm"
              shape="rounded"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-text-primary truncate">{displayName}</div>
              <div className="text-[11px] text-text-muted truncate">{activeWorkspaceLabel}</div>
            </div>
          </div>
          <ChevronsUpDown className="h-3.5 w-3.5 text-text-muted shrink-0" />
        </button>
      ) : variant === 'compact' ? (
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Open account and workspace menu"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'relative rounded-full transition-transform cursor-pointer hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary-text',
            open && 'ring-2 ring-accent-primary-text/60'
          )}
        >
          <BightAvatar
            imageUrl={user.imageUrl}
            hasImage={user.hasImage}
            name={displayName}
            size="md"
            shape="circle"
            className="ring-2 ring-border-subtle"
          />
        </button>
      ) : (
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Open account and workspace menu"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded-xl px-1.5 sm:pr-2.5 select-none cursor-pointer transition-all',
            'bg-[linear-gradient(180deg,var(--bg-shell-surface)_0%,var(--bg-shell)_100%)] hover:brightness-110',
            'shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_14px_-4px_rgba(0,0,0,0.85)]',
            open && 'ring-1 ring-accent-primary-text/50'
          )}
        >
          <BightAvatar
            imageUrl={user.imageUrl}
            hasImage={user.hasImage}
            name={displayName}
            size="xs"
            shape="rounded"
          />
          <span className="hidden max-w-[104px] truncate text-xs font-medium text-text-primary md:inline">
            {shortName}
          </span>
          <ChevronsUpDown
            className={cn(
              'hidden h-3.5 w-3.5 shrink-0 transition-colors duration-150 md:block',
              open ? 'text-text-primary' : 'text-text-muted'
            )}
          />
        </button>
      )}

      <AnchoredPopup
        open={open}
        onOpenChange={setOpen}
        anchorRef={triggerRef}
        align={variant === 'sidebar' ? 'start' : 'end'}
        minWidth={variant === 'sidebar' ? 256 : 280}
        maxWidth={312}
        matchAnchorWidth={variant === 'sidebar'}
        enableArrowNavigation
        id={menuId}
        role="menu"
        ariaLabelledBy={triggerId}
        className="p-2"
      >
        <div className="space-y-2">
          {/* Identity summary */}
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] px-2.5 py-2">
            <BightAvatar
              imageUrl={user.imageUrl}
              hasImage={user.hasImage}
              name={displayName}
              size="sm"
              shape="circle"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-text-primary">{displayName}</div>
              {email && <div className="truncate text-[11px] text-text-muted">{email}</div>}
            </div>
          </div>

          {/* Workspaces / Org Switcher */}
          <div className="space-y-0.5">
            <div className="px-2 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Workspaces
            </div>

            <button
              type="button"
              role="menuitem"
              disabled={Boolean(switchingId) || !isOrgsLoaded}
              onClick={() => void handleSelectWorkspace(null)}
              className={cn(
                'w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer disabled:opacity-60',
                !organization
                  ? 'bg-white/[0.08] text-text-primary'
                  : 'text-text-secondary hover:bg-white/[0.05] hover:text-text-primary'
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <BightAvatar
                  imageUrl={user.imageUrl}
                  hasImage={user.hasImage}
                  name={personalLabel}
                  size="xs"
                  shape="rounded"
                />
                <div className="min-w-0">
                  <div className="text-xs font-medium truncate">Personal workspace</div>
                </div>
              </div>
              {switchingId === '__personal__' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-primary-text shrink-0" />
              ) : (
                !organization && <Check className="h-3.5 w-3.5 text-accent-primary-text shrink-0" />
              )}
            </button>

            {orgMemberships.length > 0 && (
              <BightScrollArea
                orientation="vertical"
                className="max-h-40"
                viewportClassName="max-h-40 pr-1"
              >
                <div className="space-y-0.5">
                  {orgMemberships.map((mem) => {
                    const org = mem.organization
                    const isCurrent = organization?.id === org.id
                    return (
                      <button
                        key={mem.id}
                        type="button"
                        role="menuitem"
                        disabled={Boolean(switchingId)}
                        onClick={() => void handleSelectWorkspace(org.id)}
                        className={cn(
                          'w-full flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer disabled:opacity-60',
                          isCurrent
                            ? 'bg-white/[0.08] text-text-primary'
                            : 'text-text-secondary hover:bg-white/[0.05] hover:text-text-primary'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BightAvatar
                            imageUrl={org.imageUrl}
                            hasImage={org.hasImage}
                            name={org.name}
                            size="xs"
                            shape="rounded"
                            isOrg
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{org.name}</div>
                            <div className="text-[10px] text-text-muted truncate">
                              {mem.roleName || formatOrgRole(mem.role)}
                            </div>
                          </div>
                        </div>
                        {switchingId === org.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-primary-text shrink-0" />
                        ) : (
                          isCurrent && (
                            <Check className="h-3.5 w-3.5 text-accent-primary-text shrink-0" />
                          )
                        )}
                      </button>
                    )
                  })}
                  {userMemberships.hasNextPage && (
                    <button
                      type="button"
                      onClick={() => userMemberships.fetchNext?.()}
                      className="w-full py-1.5 text-center text-[11px] font-medium text-accent-primary-text hover:underline cursor-pointer"
                    >
                      Load more workspaces
                    </button>
                  )}
                </div>
              </BightScrollArea>
            )}

            {pendingInvites.length > 0 && (
              <div className="pt-1 space-y-1">
                <div className="px-2 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-text-muted">
                  Invitations
                </div>
                <div className="space-y-1">
                  {pendingInvites.map((inv) => (
                    <div
                      key={inv.key}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-2.5 py-1.5"
                    >
                      <span className="text-xs text-text-primary truncate">{inv.orgName}</span>
                      <EditorButton
                        type="button"
                        tone="primarySoft"
                        size="xs"
                        disabled={acceptingKey === inv.key}
                        onClick={() => void acceptPendingInvite(inv)}
                        className="h-6 px-2 text-[11px]"
                      >
                        {acceptingKey === inv.key ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          'Join'
                        )}
                      </EditorButton>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {organization && isOrgAdmin && (
              <MenuActionRow
                icon={UserPlus}
                label="Invite members"
                onClick={() => {
                  setOpen(false)
                  openOrganizationModal('invite')
                }}
              />
            )}
            {organization && (
              <MenuActionRow
                icon={Settings}
                label="Manage workspace"
                onClick={openOrganizationSettings}
              />
            )}
            <MenuActionRow
              icon={Plus}
              label="Create organization"
              onClick={() => {
                setOpen(false)
                setCreateOrgOpen(true)
              }}
            />
          </div>

          <div className="border-t border-white/[0.06] pt-1.5 space-y-0.5">
            <MenuActionRow
              icon={SlidersHorizontal}
              label="Settings"
              iconClassName="text-text-secondary"
              onClick={openWorkspaceSettings}
            />
            <MenuActionRow
              icon={UserIcon}
              label="Manage account"
              onClick={openAccountSettings}
            />
            <MenuActionRow
              icon={MessageSquare}
              label="Send feedback"
              onClick={openFeedback}
            />
          </div>

          <div className="border-t border-white/[0.06] pt-1.5">
            {/* Sign Out */}
            <button
              type="button"
              role="menuitem"
              disabled={signingOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-state-error/90 transition-colors hover:bg-state-error/10 hover:text-state-error focus-visible:bg-state-error/10 focus-visible:outline-none disabled:opacity-50 cursor-pointer"
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4 shrink-0" />
              )}
              <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </AnchoredPopup>

      <BightCreateOrgDialog open={createOrgOpen} onOpenChange={setCreateOrgOpen} />
      <BightWorkspaceSettingsDialog
        open={workspaceOpen}
        onOpenChange={setWorkspaceOpen}
      />
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      {orgModalPortals}
    </div>
  )
}

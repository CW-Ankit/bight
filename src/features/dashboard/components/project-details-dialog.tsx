'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@/components/ui/avatar'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { EditorButton } from '@/components/ui/editor-button'
import { Skeleton } from '@/components/layouts/loading-skeleton'
import type { ProjectActionTarget } from '@/hooks/use-project-actions'
import type { ProjectAccessPerson, ProjectAccessSummary } from '@/lib/project-access-types'
import { cn, formatRelativeTime } from '@/lib/utils'
import { toast } from 'sonner'
import { Check, Copy, Globe, Info, Lock } from 'lucide-react'

const MAX_VISIBLE_ACCESS_AVATARS = 5

function getInitials(name: string): string {
  const cleaned = name.trim()
  if (!cleaned) return '?'
  if (cleaned.includes('@')) return cleaned[0]!.toUpperCase()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]![0]!}${parts[parts.length - 1]![0]!}`.toUpperCase()
  }
  return cleaned.slice(0, 2).toUpperCase()
}

function formatSlugFallback(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join(' ')
}

function PersonAvatarTooltip({
  person,
  badgeLabel,
  className,
}: {
  person: ProjectAccessPerson
  badgeLabel?: string
  className?: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label={badgeLabel ? `${person.name} (${badgeLabel})` : person.name}
        className={cn(
          'rounded-full outline-none transition-transform duration-150 hover:scale-105 hover:z-10 focus-visible:ring-2 focus-visible:ring-accent-primary-text/70 focus-visible:z-10 cursor-default',
          className
        )}
      >
        <Avatar className="size-9 ring-2 ring-bg-surface">
          <AvatarImage
            src={person.avatarUrl ?? undefined}
            alt={person.name}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <AvatarFallback className="bg-bg-subtle text-xs font-semibold text-text-primary">
            {getInitials(person.name)}
          </AvatarFallback>
        </Avatar>
      </TooltipTrigger>
      <TooltipContent>
        <span className="font-semibold text-text-primary">{person.name}</span>
        {badgeLabel && <span className="ml-1.5 text-text-muted font-medium">{badgeLabel}</span>}
      </TooltipContent>
    </Tooltip>
  )
}

interface ProjectDetailsDialogProps {
  project: ProjectActionTarget
  onClose: () => void
}

export function ProjectDetailsDialog({ project, onClose }: ProjectDetailsDialogProps) {
  const router = useRouter()
  const { user } = useUser()
  const [copiedRoomId, setCopiedRoomId] = useState(false)
  const [accessState, setAccessState] = useState<{
    projectId: string
    data: ProjectAccessSummary | null
    loaded: boolean
  }>({ projectId: '', data: null, loaded: false })

  const templateMeta = useQuery(
    api.templates.getBySlug,
    project.templateSlug ? { slug: project.templateSlug } : 'skip'
  )

  useEffect(() => {
    let active = true
    const projectId = project._id
    fetch(`/api/projects/${projectId}/access`)
      .then(async (res) => {
        if (!res.ok) return null
        return (await res.json()) as ProjectAccessSummary
      })
      .then((data) => {
        if (!active) return
        setAccessState({ projectId, data, loaded: true })
      })
      .catch(() => {
        if (!active) return
        setAccessState({ projectId, data: null, loaded: true })
      })

    return () => {
      active = false
    }
  }, [project._id])

  const isAccessLoading = !accessState.loaded || accessState.projectId !== project._id
  const accessData = accessState.projectId === project._id ? accessState.data : null

  // If the current signed-in user owns the project, show their face immediately
  // while the full access payload finishes loading.
  const isCurrentUserOwner = Boolean(
    user?.id &&
      project.ownerId &&
      (project.ownerId === user.id || project.ownerId.endsWith(`|${user.id}`))
  )
  const fallbackOwner: ProjectAccessPerson | null = isCurrentUserOwner && user
    ? {
        id: user.id,
        name:
          [user.firstName, user.lastName].filter(Boolean).join(' ').trim() ||
          user.username ||
          user.primaryEmailAddress?.emailAddress ||
          'You',
        avatarUrl: user.imageUrl || null,
        role: 'owner',
      }
    : null

  const owner = accessData?.owner ?? fallbackOwner
  const members = accessData?.members ?? []
  const visibleMembers = members.slice(0, MAX_VISIBLE_ACCESS_AVATARS)
  const hiddenMembers = members.slice(MAX_VISIBLE_ACCESS_AVATARS)
  const isPublicViewOnly = project.publicAccess === 'VIEW_ONLY'

  const isTrashed = Boolean(project.trashedAt)
  const statusLabel = isTrashed
    ? 'Trashed'
    : project.status === 'REVIEW'
      ? 'In review'
      : project.status === 'ARCHIVED'
        ? 'Archived'
        : 'Draft'

  const handleCopyRoomId = () => {
    void navigator.clipboard.writeText(project.roomId)
    setCopiedRoomId(true)
    toast.success('Room ID copied')
    setTimeout(() => setCopiedRoomId(false), 1800)
  }

  const relativeUpdated = project.updatedAt ? formatRelativeTime(project.updatedAt) : null
  const exactUpdated = project.updatedAt ? new Date(project.updatedAt).toLocaleString() : '—'
  const createdLabel = project.createdAt ? new Date(project.createdAt).toLocaleString() : '—'
  const templateLabel = project.templateSlug
    ? templateMeta?.name ?? formatSlugFallback(project.templateSlug)
    : null

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent showCloseButton className="sm:max-w-[480px]">
        <DialogHeader className="flex-row items-center gap-3 pr-10">
          <Info className="h-5 w-5 shrink-0 text-text-secondary" />
          <div className="min-w-0">
            <DialogTitle className="text-lg font-bold tracking-tight text-text-primary truncate">
              {project.name}
            </DialogTitle>
            <DialogDescription className="sr-only">Project details</DialogDescription>
          </div>
        </DialogHeader>

        <TooltipProvider delay={100}>
          <div className="space-y-3.5 py-1">
            {/* Primary People Row: Owner & Who Has Access */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-white/[0.05] p-3.5 flex flex-col justify-between gap-2.5 min-h-[92px]">
                <div className="text-xs font-semibold text-text-secondary">Owner</div>
                <div className="flex items-center min-h-[36px]">
                  {owner ? (
                    <PersonAvatarTooltip
                      person={owner}
                      badgeLabel={owner.id === user?.id ? 'You' : undefined}
                    />
                  ) : isAccessLoading ? (
                    <Skeleton className="size-9 rounded-full" />
                  ) : (
                    <span className="text-sm font-semibold text-text-muted">Unknown</span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-white/[0.05] p-3.5 flex flex-col justify-between gap-2.5 min-h-[92px]">
                <div className="text-xs font-semibold text-text-secondary">Who has access</div>
                <div className="flex items-center min-h-[36px]">
                  {isAccessLoading ? (
                    <div className="flex -space-x-2">
                      <Skeleton className="size-9 rounded-full" />
                      <Skeleton className="size-9 rounded-full" />
                    </div>
                  ) : members.length > 0 ? (
                    <AvatarGroup className="-space-x-2.5 *:data-[slot=avatar]:ring-0">
                      {visibleMembers.map((person) => (
                        <PersonAvatarTooltip
                          key={person.id}
                          person={person}
                          badgeLabel={
                            person.pending
                              ? 'Invited'
                              : person.role === 'admin'
                                ? 'Admin'
                                : undefined
                          }
                        />
                      ))}
                      {hiddenMembers.length > 0 && (
                        <Tooltip>
                          <TooltipTrigger
                            type="button"
                            aria-label={`${hiddenMembers.length} more people with access`}
                            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-text/70 cursor-default"
                          >
                            <AvatarGroupCount className="size-9 bg-bg-subtle text-xs font-bold text-text-primary ring-2 ring-bg-surface">
                              +{hiddenMembers.length}
                            </AvatarGroupCount>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[220px]">
                            <span className="font-semibold text-text-primary">
                              {hiddenMembers.map((p) => p.name).join(', ')}
                            </span>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </AvatarGroup>
                  ) : isPublicViewOnly ? (
                    <div className="flex items-center gap-2 text-text-primary">
                      <Globe className="h-4 w-4 shrink-0 text-accent-primary-text" />
                      <span className="text-sm font-semibold leading-tight">Anyone with link</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <Lock className="h-4 w-4 shrink-0 text-text-muted" />
                      <span className="text-sm font-semibold">
                        {isCurrentUserOwner ? 'Only you' : 'Restricted'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Rows (color-shaded by reading priority, zero monospace) */}
            <div className="rounded-2xl bg-white/[0.03] divide-y divide-white/[0.05]">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[13px] font-medium text-text-muted">Status</span>
                <span
                  className={cn(
                    'text-[13px] font-bold',
                    isTrashed
                      ? 'text-state-error'
                      : project.status === 'ARCHIVED'
                        ? 'text-text-secondary'
                        : 'text-text-primary'
                  )}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[13px] font-medium text-text-muted">Visibility</span>
                <span
                  className={cn(
                    'text-[13px] font-bold',
                    isPublicViewOnly ? 'text-accent-primary-text' : 'text-text-primary'
                  )}
                >
                  {isPublicViewOnly ? 'Public link (view only)' : 'Restricted'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[13px] font-medium text-text-muted">Last edited</span>
                <span className="text-right text-[13px]">
                  {relativeUpdated ? (
                    <>
                      <span className="font-bold text-text-primary">{relativeUpdated}</span>
                      <span className="ml-1.5 font-medium text-text-faint tabular-nums">
                        {exactUpdated}
                      </span>
                    </>
                  ) : (
                    <span className="text-text-faint">—</span>
                  )}
                </span>
              </div>

              {templateLabel && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-[13px] font-medium text-text-muted">Template</span>
                  <span className="text-[13px] font-semibold text-text-secondary text-right truncate max-w-[260px]">
                    {templateLabel}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[13px] font-medium text-text-muted">Created</span>
                <span className="text-[13px] font-medium text-text-muted text-right tabular-nums">
                  {createdLabel}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <span className="text-[13px] font-medium text-text-muted">Room ID</span>
                <button
                  type="button"
                  onClick={handleCopyRoomId}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-faint hover:text-text-secondary transition-colors cursor-pointer"
                  title="Copy room ID"
                >
                  <span className="truncate max-w-[230px]">{project.roomId}</span>
                  {copiedRoomId ? (
                    <Check className="h-3.5 w-3.5 text-state-success shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                  )}
                </button>
              </div>

              {project.trashExpiresAt && (
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="text-[13px] font-medium text-text-muted">Scheduled deletion</span>
                  <span className="text-[13px] font-bold text-state-error text-right tabular-nums">
                    {new Date(project.trashExpiresAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-text-secondary"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </TooltipProvider>

        {!isTrashed && (
          <DialogFooter>
            <EditorButton
              tone="primary"
              size="md"
              className="font-semibold"
              onClick={() => {
                const roomId = project.roomId
                onClose()
                router.push(`/editor/${roomId}`)
              }}
            >
              Open canvas
            </EditorButton>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

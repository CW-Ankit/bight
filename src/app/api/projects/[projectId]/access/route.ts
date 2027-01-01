import { clerkClient } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { api } from '@/convex/_generated/api'
import type { Id } from '@/convex/_generated/dataModel'
import { getAuthenticatedConvex, handleApiError } from '@/lib/server/api-auth'
import type { ProjectAccessPerson, ProjectAccessSummary } from '@/lib/project-access-types'

function formatDisplayName(
  user: {
    firstName?: string | null
    lastName?: string | null
    username?: string | null
  },
  fallback: string
): string {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  return fullName || user.username?.trim() || fallback
}

function extractClerkUserId(rawId: string): string {
  const trimmed = rawId.trim()
  const pipeIndex = trimmed.lastIndexOf('|')
  return pipeIndex >= 0 ? trimmed.slice(pipeIndex + 1) : trimmed
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const authResult = await getAuthenticatedConvex()
  if (!authResult.ok) return authResult.response

  try {
    const { projectId } = await params
    const typedId = projectId as Id<'projects'>
    const project = await authResult.ctx.convex.query(api.projects.getById, {
      projectId: typedId,
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found or unauthorized' }, { status: 404 })
    }

    const canViewMembers = !project.isReadOnly
    const isPublicViewOnly = project.publicAccess === 'VIEW_ONLY'

    const clerkOwnerId = extractClerkUserId(project.ownerId)
    let owner: ProjectAccessPerson | null = null
    const members: ProjectAccessPerson[] = []
    const seenUserIds = new Set<string>()
    const seenEmails = new Set<string>()

    let client: Awaited<ReturnType<typeof clerkClient>> | null = null
    try {
      client = await clerkClient()
    } catch (clerkInitErr) {
      console.warn('Could not initialize Clerk client for project access lookup:', clerkInitErr)
    }

    // Fetch owner profile, collaborators list, and org memberships in parallel.
    const [ownerUser, collabRows, orgMemberships] = await Promise.all([
      client && clerkOwnerId.startsWith('user_')
        ? client.users.getUser(clerkOwnerId).catch(() => null)
        : Promise.resolve(null),
      canViewMembers
        ? authResult.ctx.convex
            .query(api.projects.getCollaborators, { projectId: typedId })
            .catch(() => null)
        : Promise.resolve(null),
      client && canViewMembers && project.orgId
        ? client.organizations
            .getOrganizationMembershipList({ organizationId: project.orgId, limit: 50 })
            .catch(() => null)
        : Promise.resolve(null),
    ])

    if (ownerUser) {
      const ownerPrimaryEmail = ownerUser.emailAddresses.find(
        (e) => e.id === ownerUser.primaryEmailAddressId
      )?.emailAddress
      owner = {
        id: ownerUser.id,
        name: formatDisplayName(ownerUser, ownerPrimaryEmail ?? 'Owner'),
        avatarUrl: ownerUser.imageUrl || null,
        role: 'owner',
      }
      seenUserIds.add(ownerUser.id)
      for (const emailObj of ownerUser.emailAddresses) {
        seenEmails.add(emailObj.emailAddress.toLowerCase())
      }
    } else if (clerkOwnerId) {
      seenUserIds.add(clerkOwnerId)
    }

    // Organization members (for team workspaces)
    if (orgMemberships?.data) {
      for (const membership of orgMemberships.data) {
        const publicData = membership.publicUserData
        const memberId = publicData?.userId
        if (!memberId || seenUserIds.has(memberId)) continue

        const identifier = publicData?.identifier?.trim() || ''
        if (identifier && seenEmails.has(identifier.toLowerCase())) continue

        seenUserIds.add(memberId)
        if (identifier) seenEmails.add(identifier.toLowerCase())

        members.push({
          id: memberId,
          name: formatDisplayName(
            {
              firstName: publicData?.firstName,
              lastName: publicData?.lastName,
              username: null,
            },
            identifier || 'Team member'
          ),
          avatarUrl: publicData?.imageUrl || null,
          role: membership.role === 'org:admin' ? 'admin' : 'member',
        })
      }
    }

    // Explicitly invited collaborators
    if (collabRows && collabRows.length > 0) {
      const emails = collabRows.map((c) => c.email.toLowerCase())
      const usersByEmail = new Map<
        string,
        { id: string; name: string; avatarUrl: string | null }
      >()

      if (client && emails.length > 0) {
        try {
          const users = await client.users.getUserList({
            emailAddress: emails,
            limit: Math.min(emails.length, 100),
          })
          for (const user of users.data) {
            const profile = {
              id: user.id,
              name: formatDisplayName(user, user.emailAddresses[0]?.emailAddress ?? 'Collaborator'),
              avatarUrl: user.imageUrl || null,
            }
            for (const emailObj of user.emailAddresses) {
              usersByEmail.set(emailObj.emailAddress.toLowerCase(), profile)
            }
          }
        } catch (clerkErr) {
          console.warn('Clerk collaborator enrichment failed for access summary:', clerkErr)
        }
      }

      for (const collab of collabRows) {
        const normalizedEmail = collab.email.toLowerCase()
        if (seenEmails.has(normalizedEmail)) continue

        const profile = usersByEmail.get(normalizedEmail)
        if (profile && seenUserIds.has(profile.id)) continue

        seenEmails.add(normalizedEmail)
        if (profile) {
          seenUserIds.add(profile.id)
          members.push({
            id: profile.id,
            name: profile.name,
            avatarUrl: profile.avatarUrl,
            role: 'editor',
          })
        } else {
          members.push({
            id: normalizedEmail,
            name: collab.email,
            avatarUrl: null,
            role: 'editor',
            pending: true,
          })
        }
      }
    }

    const payload: ProjectAccessSummary = {
      owner,
      members,
      isPublicViewOnly,
      canViewMembers,
    }

    return NextResponse.json(payload)
  } catch (error) {
    return handleApiError(error, 'Failed to load project access details')
  }
}

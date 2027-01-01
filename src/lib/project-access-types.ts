export interface ProjectAccessPerson {
  id: string
  name: string
  avatarUrl: string | null
  role: 'owner' | 'admin' | 'member' | 'editor'
  pending?: boolean
}

export interface ProjectAccessSummary {
  owner: ProjectAccessPerson | null
  members: ProjectAccessPerson[]
  isPublicViewOnly: boolean
  canViewMembers: boolean
}

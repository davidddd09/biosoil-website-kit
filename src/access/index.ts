import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor'

type UserWithRole = { id: number | string; role?: Role | null }

const userOf = (req: PayloadRequest) => req.user as UserWithRole | null | undefined

export const hasRole = (req: PayloadRequest, role: Role) => userOf(req)?.role === role

export const anyone: Access = () => true
export const nobody: Access = () => false
export const authenticated: Access = ({ req }) => Boolean(req.user)
export const isAdmin: Access = ({ req }) => hasRole(req, 'admin')

/** Admin melihat semua user; editor hanya dirinya sendiri. */
export const isAdminOrSelf: Access = ({ req }) => {
  const user = userOf(req)
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

export const isAdminField: FieldAccess = ({ req }) => hasRole(req, 'admin')

/** Pengunjung publik hanya boleh membaca versi yang sudah dipublikasikan (bukan draf). */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

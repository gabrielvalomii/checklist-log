// The logged-in person, as the API sees it: put in request.user by
// requireAuth and returned by the login routes and /auth/me.
export interface SessionUser {
  // Employee number: digits, no leading zeros (core.[User] key and the
  // portal identity_key)
  employeeNumber: string
  // Name from MyHD / Active Directory at login
  displayName: string
  // CheckList roles: those in portal.AppUserRole, or just USER when there is
  // none (any person with a valid company login may use the CheckList)
  roles: string[]
  isAdmin: boolean
}

export const DEFAULT_ROLE = 'USER'

export function toSessionUser({
  employeeNumber,
  name,
  portalRoles,
}: {
  employeeNumber: string
  name: string
  portalRoles: string[]
}): SessionUser {
  const roles = portalRoles.length > 0 ? portalRoles : [DEFAULT_ROLE]

  return {
    employeeNumber,
    displayName: name,
    roles,
    isAdmin: roles.some((role) => role.toUpperCase() === 'ADMIN'),
  }
}

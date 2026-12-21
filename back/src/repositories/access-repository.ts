// What a person may do in the CheckList, beyond being a USER (any valid
// company login is a USER). Source, only read here: the shared [portal]
// schema (portal.App + portal.AppUserRole, app_id = PORTAL_APP_ID). Role in
// use: ADMIN.

export interface AccessRepository {
  // Active portal roles of an employee number in the CheckList. Empty =
  // plain USER. The employee number is already normalized (digits, no
  // leading zeros), the format of portal.AppUserRole.identity_key.
  findActiveRoles(employeeNumber: string): Promise<string[]>
}

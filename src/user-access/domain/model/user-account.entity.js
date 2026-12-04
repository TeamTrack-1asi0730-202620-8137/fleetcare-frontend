export class UserAccount {
  constructor(resource = {}) {
    this.id = resource.id ?? null
    this.username = resource.username ?? resource.email ?? ''
    this.email = resource.email ?? resource.username ?? ''
    this.firstName = resource.firstName ?? ''
    this.lastName = resource.lastName ?? ''
    this.fleetId = resource.fleetId ?? null
    this.role = resource.role ?? ''
    this.roleId =
      resource.roleId ?? (this.role === 'fleet_manager' ? 1 : this.role === 'driver' ? 2 : null)
    this.isActive = resource.isActive ?? false
  }
}

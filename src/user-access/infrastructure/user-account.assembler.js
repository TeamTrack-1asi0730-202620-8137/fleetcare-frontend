import { UserAccount } from '../domain/model/user-account.entity.js'

export class UserAccountAssembler {
  static toEntity(resource) {
    return new UserAccount(resource)
  }

  static toEntities(response) {
    return (response?.data ?? []).map((resource) => this.toEntity(resource))
  }
}

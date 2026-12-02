import { BaseApi } from '@/shared/infrastructure/base-api.js'
import { BaseEndpoint } from '@/shared/infrastructure/base-endpoint.js'

export class UserAccessApi extends BaseApi {
  #users
  #fleets

  constructor() {
    super()
    this.#users = new BaseEndpoint(this, '/users')
    this.#fleets = new BaseEndpoint(this, '/fleets')
  }

  signIn(resource) {
    return this.http.post('/authentication/sign-in', resource)
  }

  signUp(resource) {
    return this.http.post('/authentication/sign-up', resource)
  }

  getCurrentUser() {
    return this.http.get('/authentication/me')
  }

  requestPasswordReset(resource) {
    return this.http.post('/authentication/password-reset/request', resource)
  }

  confirmPasswordReset(resource) {
    return this.http.post('/authentication/password-reset/confirm', resource)
  }

  getUsers() {
    return this.#users.getAll()
  }

  getUser(id) {
    return this.#users.getById(id)
  }

  createFleet(resource) {
    return this.#fleets.create(resource)
  }
}

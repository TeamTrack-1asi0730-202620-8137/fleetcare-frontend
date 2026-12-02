import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { UserAccessApi } from '../infrastructure/user-access-api.js'
import { UserAccountAssembler } from '../infrastructure/user-account.assembler.js'

const api = new UserAccessApi()
const TOKEN_KEY = 'fleetcare.token'
const USER_KEY = 'fleetcare.user'

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

function extractApiMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback
}

export const useUserAccessStore = defineStore('user-access', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref(readJson(USER_KEY))
  const users = ref([])
  const loading = ref(false)
  const sessionInitialized = ref(false)

  const roleName = computed(() => user.value?.role || '')
  const role = computed(() =>
    roleName.value
      ? {
          name: roleName.value,
          description: roleName.value === 'fleet_manager' ? 'Fleet Manager' : 'Driver'
        }
      : null
  )
  const roles = computed(() => [
    { id: 1, name: 'fleet_manager', description: 'Fleet Manager' },
    { id: 2, name: 'driver', description: 'Driver' }
  ])
  const isAuthenticated = computed(() => Boolean(token.value && user.value))

  function persistUser(value) {
    user.value = value
    if (value) localStorage.setItem(USER_KEY, JSON.stringify(value))
    else localStorage.removeItem(USER_KEY)
  }

  function setToken(value) {
    token.value = value || ''
    if (value) localStorage.setItem(TOKEN_KEY, value)
    else localStorage.removeItem(TOKEN_KEY)
  }

  async function fetchCurrentUser() {
    if (!token.value) return null

    const response = await api.getCurrentUser()
    const currentUser = UserAccountAssembler.toEntity(response.data)
    persistUser(currentUser)
    return currentUser
  }

  async function restoreSession() {
    if (sessionInitialized.value) return user.value
    sessionInitialized.value = true

    if (!token.value) {
      persistUser(null)
      return null
    }

    try {
      return await fetchCurrentUser()
    } catch {
      logout()
      return null
    }
  }

  async function login(email, password) {
    const response = await api.signIn({
      username: email.trim().toLowerCase(),
      password
    })

    setToken(response.data.token)

    try {
      return await fetchCurrentUser()
    } catch (error) {
      logout()
      throw error
    }
  }

  function logout() {
    setToken('')
    persistUser(null)
    users.value = []
  }

  async function registerFleetManager(data) {
    const now = new Date().toISOString()

    let fleet
    try {
      fleet = (
        await api.createFleet({
          name: data.fleetName.trim(),
          createdAt: now,
          updatedAt: now
        })
      ).data
    } catch (error) {
      throw new Error(extractApiMessage(error, 'No se pudo crear la flota.'))
    }

    try {
      return (
        await api.signUp({
          username: data.email.trim().toLowerCase(),
          password: data.password,
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          fleetId: fleet.id,
          role: 'fleet_manager'
        })
      ).data
    } catch (error) {
      if (error.response?.status === 409) throw new Error('EMAIL_ALREADY_EXISTS')
      throw new Error(extractApiMessage(error, 'No se pudo crear la cuenta.'))
    }
  }

  async function fetchUsers() {
    loading.value = true
    try {
      const allUsers = UserAccountAssembler.toEntities(await api.getUsers())
      users.value = user.value?.fleetId
        ? allUsers.filter((account) => account.fleetId === user.value.fleetId)
        : allUsers
      return users.value
    } finally {
      loading.value = false
    }
  }

  async function addUser(data) {
    if (!user.value?.fleetId) throw new Error('FLEET_REQUIRED')

    try {
      const response = await api.signUp({
        username: data.email.trim().toLowerCase(),
        password: data.password,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        fleetId: user.value.fleetId,
        role: data.role || 'driver'
      })

      const entity = UserAccountAssembler.toEntity(response.data)
      users.value.push(entity)
      return entity
    } catch (error) {
      if (error.response?.status === 409) throw new Error('EMAIL_ALREADY_EXISTS')
      throw new Error(extractApiMessage(error, 'No se pudo crear el usuario.'))
    }
  }

  // Compatibility alias for old callers. Operational Drivers now live in Administration.
  async function addDriver(data) {
    return addUser({ ...data, role: 'driver' })
  }

  async function requestPasswordReset(email) {
    const response = await api.requestPasswordReset({
      username: email.trim().toLowerCase()
    })

    return response.data?.resetToken || null
  }

  async function resetPassword(resetToken, password) {
    try {
      await api.confirmPasswordReset({
        token: resetToken,
        newPassword: password
      })
    } catch (error) {
      throw new Error(extractApiMessage(error, 'INVALID_RESET_TOKEN'))
    }
  }

  return {
    token,
    user,
    users,
    loading,
    sessionInitialized,
    role,
    roles,
    roleName,
    isAuthenticated,
    login,
    logout,
    restoreSession,
    fetchCurrentUser,
    registerFleetManager,
    fetchUsers,
    addUser,
    addDriver,
    requestPasswordReset,
    resetPassword
  }
})

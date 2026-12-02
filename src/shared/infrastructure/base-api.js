import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

export class BaseApi {
  #http

  constructor() {
    this.#http = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    this.#http.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('fleetcare.token')

        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }

        return config
      },
      (error) => Promise.reject(error)
    )
  }

  get http() {
    return this.#http
  }
}

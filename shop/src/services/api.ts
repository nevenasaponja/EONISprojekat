import axios, { AxiosHeaders } from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:5136',
  withCredentials: false,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    const headers = (config.headers ||= new AxiosHeaders(config.headers))
    headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

export { api }

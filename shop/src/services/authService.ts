import { api } from './api'

const basePath = '/api/Auth'

export type RegisterDto = {
  Email: string
  Lozinka: string
  PotvrdaLozinke: string
  KorisnickoIme?: string
  Ime?: string
  Prezime?: string
}

export type LoginDto = {
  Email: string 
  Lozinka: string
}

export type AuthResponseDto = {
  token: string
  user?: Record<string, unknown>
  [k: string]: unknown
}

export async function register(dto: RegisterDto) {
  const { data } = await api.post<AuthResponseDto>(`${basePath}/register`, dto)
  return data
}

export async function login(dto: LoginDto) {
  const { data } = await api.post<AuthResponseDto>(`${basePath}/login`, dto)
  return data
}

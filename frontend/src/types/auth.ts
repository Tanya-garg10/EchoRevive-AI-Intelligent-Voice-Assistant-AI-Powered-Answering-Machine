export interface User {
  id: string
  email: string
  name: string
  createdAt: string
  avatar?: string
  phoneNumber?: string
  timezone?: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials extends LoginCredentials {
  name: string
  confirmPassword: string
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken: string
  expiresAt: string
}
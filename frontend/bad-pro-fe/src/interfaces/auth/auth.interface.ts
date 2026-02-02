export type Role = 'ADMIN' | 'CUSTOMER'

export interface LoginDto {
    email: string
    password: string
}

export interface LoginResult {
    refresh: string
    access: string
}

export interface LogoutDto {
    refresh: string
}

export interface LogoutResult {
    message: string
}

export interface RegisterDto {
    fullname: string
    email: string
    phone: string
    password: string
}

export interface RegisterResult {
    message: string
}

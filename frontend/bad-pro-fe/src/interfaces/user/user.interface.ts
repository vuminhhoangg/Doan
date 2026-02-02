import type { Role } from '@/interfaces/auth/auth.interface'

export interface UserState {
    id: string
    username: string
    fullname: string
    email: string
    role: Role
    phone: string
    avatar_urls: string | null
    is_active: boolean
    is_staff: boolean
    created_at: string
}

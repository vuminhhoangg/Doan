import { AxiosResponse } from 'axios'

import { AUTH_API } from '@/constants/api'
import {
    LoginDto,
    LoginResult,
    LogoutDto,
    LogoutResult,
    RegisterDto,
    RegisterResult,
} from '@/interfaces/auth/auth.interface'
import http from '@/services/http'

export class AuthService {
    async login(payload: LoginDto): Promise<AxiosResponse<LoginResult>> {
        return await http.post(AUTH_API.LOGIN, payload)
    }

    async register(
        payload: RegisterDto
    ): Promise<AxiosResponse<RegisterResult>> {
        return await http.post(AUTH_API.REGISTER, payload)
    }

    async logout(payload: LogoutDto): Promise<AxiosResponse<LogoutResult>> {
        return await http.post(AUTH_API.LOGOUT, payload)
    }

    async confirmRegistration(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(AUTH_API.CONFIRM_REGISTRATION, payload)
    }

    async sendOtp(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(AUTH_API.SEND_OTP, payload)
    }
}

export default new AuthService()

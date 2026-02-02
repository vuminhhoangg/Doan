import { AxiosResponse } from 'axios'

import { USER_API } from '@/constants/api'
import { UserState } from '@/interfaces/user/user.interface'
import http from '@/services/http'

export class UserService {
    async getCurrentUser(): Promise<AxiosResponse<UserState>> {
        return await http.get(USER_API.CURRENT_USER)
    }

    async updateProfile(payload: any): Promise<AxiosResponse<any>> {
        return await http.patch(USER_API.UPDATE_PROFILE, payload)
    }

    async changeEmail(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(USER_API.CHANGE_EMAIL, payload)
    }

    async changeEmailConfirm(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(USER_API.CHANGE_EMAIL_CONFIRM, payload)
    }

    async changePassword(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(USER_API.CHANGE_PASSWORD, payload)
    }

    async resetPassword(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(USER_API.RESET_PASSWORD, payload)
    }
}

export default new UserService()

import { AxiosResponse } from 'axios'

import { CONTACT_API } from '@/constants/api'
import http from '@/services/http'

class ContactService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(CONTACT_API.LIST(params))
    }

    async create(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(CONTACT_API.CREATE, payload)
    }
}

export default new ContactService()

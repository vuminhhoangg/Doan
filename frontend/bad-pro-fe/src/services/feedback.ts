import { AxiosResponse } from 'axios'

import { FEEDBACK_API } from '@/constants/api'
import http from '@/services/http'

export class FeedbackService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(FEEDBACK_API.LIST(params))
    }

    async getById(id: string): Promise<AxiosResponse<any>> {
        return await http.get(FEEDBACK_API.GET_BY_ID(id))
    }

    async create(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(FEEDBACK_API.CREATE, payload)
    }

    async update(id: any, payload: any): Promise<AxiosResponse<any>> {
        return await http.put(FEEDBACK_API.UPDATE(id), payload)
    }

    async delete(id: any): Promise<AxiosResponse<any>> {
        return await http.delete(FEEDBACK_API.DELETE(id))
    }
}

export default new FeedbackService()

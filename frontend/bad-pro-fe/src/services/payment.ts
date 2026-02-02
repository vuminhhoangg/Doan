import { AxiosResponse } from 'axios'

import { PAYMENTS_API } from '@/constants/api'
import http from '@/services/http'

export class PaymentService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(PAYMENTS_API.LIST(params))
    }

    async getById(id: string): Promise<AxiosResponse<any>> {
        return await http.get(PAYMENTS_API.GET_BY_ID(id))
    }

    async create(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(PAYMENTS_API.CREATE, payload)
    }

    async createQr(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(PAYMENTS_API.CREATE_QR, payload)
    }

    async update(id: any, payload: any): Promise<AxiosResponse<any>> {
        return await http.put(PAYMENTS_API.UPDATE(id), payload)
    }
}

export default new PaymentService()

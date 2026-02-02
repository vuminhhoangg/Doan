import { AxiosResponse } from 'axios'

import { ORDER_API } from '@/constants/api'
import http from '@/services/http'

export class OrderService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(ORDER_API.LIST(params))
    }

    async getById(id: string): Promise<AxiosResponse<any>> {
        return await http.get(ORDER_API.GET_BY_ID(id))
    }

    async create(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(ORDER_API.CREATE, payload)
    }

    async checkStatus(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(ORDER_API.CHECK_STATUS, payload)
    }

    async update(id: any, payload: any): Promise<AxiosResponse<any>> {
        return await http.put(ORDER_API.UPDATE(id), payload)
    }

    async delete(id: any): Promise<AxiosResponse<any>> {
        return await http.delete(ORDER_API.DELETE(id))
    }
}

export default new OrderService()

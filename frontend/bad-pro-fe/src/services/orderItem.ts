import { AxiosResponse } from 'axios'

import { ORDER_ITEM_API } from '@/constants/api'
import http from '@/services/http'

export class OrderItemService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(ORDER_ITEM_API.LIST(params))
    }

    async getById(id: string): Promise<AxiosResponse<any>> {
        return await http.get(ORDER_ITEM_API.GET_BY_ID(id))
    }

    async create(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(ORDER_ITEM_API.CREATE, payload)
    }

    async update(id: any, payload: any): Promise<AxiosResponse<any>> {
        return await http.put(ORDER_ITEM_API.UPDATE(id), payload)
    }

    async delete(id: any): Promise<AxiosResponse<any>> {
        return await http.delete(ORDER_ITEM_API.DELETE(id))
    }
}

export default new OrderItemService()

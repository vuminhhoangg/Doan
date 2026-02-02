import { AxiosResponse } from 'axios'

import { PRODUCT_API } from '@/constants/api'
import http from '@/services/http'

export class ProductService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(PRODUCT_API.LIST(params))
    }

    async getById(id: string): Promise<AxiosResponse<any>> {
        return await http.get(PRODUCT_API.GET_BY_ID(id))
    }
}

export default new ProductService()

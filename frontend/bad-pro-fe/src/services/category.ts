import { AxiosResponse } from 'axios'

import { CATEGORY_API } from '@/constants/api'
import http from '@/services/http'

export class CategoryService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(CATEGORY_API.LIST(params))
    }
}

export default new CategoryService()

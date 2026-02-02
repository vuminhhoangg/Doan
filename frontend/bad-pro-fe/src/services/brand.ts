import { AxiosResponse } from 'axios'

import { BRAND_API } from '@/constants/api'
import http from '@/services/http'

export class BrandService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(BRAND_API.LIST(params))
    }
}

export default new BrandService()

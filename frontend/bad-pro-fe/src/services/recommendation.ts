import { AxiosResponse } from 'axios'

import { RECOMMENDATION_API } from '@/constants/api'
import http from '@/services/http'

export class RecommendationService {
    async send(payload: any): Promise<AxiosResponse<any>> {
        return await http.post(RECOMMENDATION_API.SEND, payload)
    }
}

export default new RecommendationService()

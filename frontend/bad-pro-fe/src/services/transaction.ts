import { AxiosResponse } from 'axios'

import { TRANSACTION_API } from '@/constants/api'
import http from '@/services/http'

class TransactionService {
    async list(params: any): Promise<AxiosResponse<any>> {
        return await http.get(TRANSACTION_API.LIST(params))
    }
}

export default new TransactionService()

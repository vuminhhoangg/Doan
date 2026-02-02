import { createAsyncThunk } from '@reduxjs/toolkit'

import { ORDER_API } from '@/constants/api'
import OrderItemService from '@/services/orderItem'
import { getLocalStorage } from '@/utils/storage'
import { CREDENTIALS } from '@/constants/storage'

export const getCurrentCartAction: any = createAsyncThunk(
    ORDER_API.LIST({}),
    async (credentials: any, { rejectWithValue }) => {
        const user = JSON.parse(<string>getLocalStorage(CREDENTIALS.USER_INFO))
        const res = await OrderItemService.list({
            user_id: user?.id || '',
            limit: 100,
            status: 'PENDING',
        })
        return res.data
    }
)

import { createSlice } from '@reduxjs/toolkit'

import { CREDENTIALS } from '@/constants/storage'
import { AuthSliceState } from '@/interfaces/store/auth.interface'
import { UserState } from '@/interfaces/user/user.interface'
import {
    getLocalStorage,
    putLocalStorage,
    removeLocalStorage,
} from '@/utils/storage'

import { getCurrentUserAction, loginAction, logoutAction } from './authAction'

const initialUserState: UserState = {
    id: '',
    username: '',
    fullname: '',
    email: '',
    role: 'CUSTOMER',
    phone: '',
    avatar_urls: null,
    is_active: false,
    is_staff: false,
    created_at: '',
}

const initialState: AuthSliceState = {
    isAuthenticated: Boolean(getLocalStorage(CREDENTIALS.IS_LOGIN)) || false,
    user: getLocalStorage(CREDENTIALS.USER_INFO)
        ? JSON.parse(getLocalStorage(CREDENTIALS.USER_INFO) as string)
        : initialUserState,
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.isAuthenticated = false
            state.user = null
            removeLocalStorage(CREDENTIALS.IS_LOGIN)
            removeLocalStorage(CREDENTIALS.AUTHENTICATION_TOKEN)
            removeLocalStorage(CREDENTIALS.USER_INFO)
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginAction.fulfilled, (state, action: any) => {
                putLocalStorage(
                    CREDENTIALS.AUTHENTICATION_TOKEN,
                    action.payload.access
                )
            })
            .addCase(getCurrentUserAction.fulfilled, (state, action) => {
                state.isAuthenticated = true
                putLocalStorage(CREDENTIALS.IS_LOGIN, 'true')
                putLocalStorage(
                    CREDENTIALS.USER_INFO,
                    JSON.stringify(action.payload)
                )
                state.user = action.payload
            })
            .addCase(getCurrentUserAction.rejected, (state, action) => {
                state.isAuthenticated = false
                state.user = null
            })
            .addCase(logoutAction.fulfilled, (state, action) => {
                state.isAuthenticated = false
                state.user = null
                removeLocalStorage(CREDENTIALS.IS_LOGIN)
                removeLocalStorage(CREDENTIALS.AUTHENTICATION_TOKEN)
                removeLocalStorage(CREDENTIALS.USER_INFO)
            })
            .addCase(logoutAction.rejected, (state, action) => {})
    },
})

export const { logout } = authSlice.actions

export default authSlice.reducer

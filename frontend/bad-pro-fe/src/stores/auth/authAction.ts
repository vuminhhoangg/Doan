import { createAsyncThunk } from '@reduxjs/toolkit'

import { AUTH_API, USER_API } from '@/constants/api'
import { LoginDto, LogoutDto } from '@/interfaces/auth/auth.interface'
import AuthService from '@/services/auth'
import UserService from '@/services/user'

export const loginAction = createAsyncThunk(
    AUTH_API.LOGIN,
    async (credentials: LoginDto, { rejectWithValue }) => {
        try {
            const res = await AuthService.login(credentials)
            return res.data
        } catch (error: any) {
            return rejectWithValue(error.response?.data)
        }
    }
)

export const getCurrentUserAction = createAsyncThunk(
    USER_API.CURRENT_USER,
    async (credentials, { rejectWithValue }) => {
        const res = await UserService.getCurrentUser()
        return res.data
    }
)

export const logoutAction = createAsyncThunk(
    AUTH_API.LOGOUT,
    async (credentials: LogoutDto, { rejectWithValue }) => {
        const res = await AuthService.logout(credentials)
        return res.data
    }
)

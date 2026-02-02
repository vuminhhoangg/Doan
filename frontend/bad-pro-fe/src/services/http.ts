import axios from 'axios'

import { CREDENTIALS } from '@/constants/storage'
import { getLocalStorage } from '@/utils/storage'

const http = axios.create({
    withCredentials: false,
    // @ts-ignore
    baseURL: import.meta.env.VITE_APP_ROOT_API,
})

http.interceptors.request.use(
    (config) => {
        const accessToken = getLocalStorage(CREDENTIALS.AUTHENTICATION_TOKEN)
        if (accessToken && config.headers) {
            config.headers['Authorization'] = `Bearer ${accessToken}`
        }

        if (config.data instanceof FormData) {
            delete config.headers['Content-Type']
        } else {
            config.headers['Content-Type'] = 'application/json'
        }

        return config
    },
    (error) => Promise.reject(error)
)

http.interceptors.response.use(
    (config: any) => {
        return config
    },
    (error: any) => {
        if ([401, 403].includes(error?.response?.status)) {
            // logout().then((r) => {console.log(r)})
        }
        return Promise.reject(error)
    }
)

export default http

export const AUTH_API = {
    LOGIN: 'login/',
    LOGOUT: 'logout/',
    REGISTER: 'register/',
    FORGOT_PASSWORD: 'forgot-password/',
    RESET_PASSWORD: 'reset-password/',
    SEND_OTP: 'send-otp/',
    VERIFY_OTP: 'verify-otp/',
    CONFIRM_REGISTRATION: 'register/confirm/',
    REFRESH_TOKEN: 'token/refresh/',
    VERIFY_TOKEN: 'token/verify/',
}

export const USER_API = {
    CURRENT_USER: 'me/',
    CHANGE_EMAIL: 'me/change-email/',
    CHANGE_EMAIL_CONFIRM: 'me/change-email-confirm/',
    CHANGE_PASSWORD: 'me/change-password/',
    RESET_PASSWORD: 'me/reset-password/',
    UPDATE_PROFILE: 'me/update-profile/',
}

export const CONTACT_API = {
    CREATE: 'contacts/',
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/contacts/${query ? '?' + query : ''}`
    },
}

export const BRAND_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/brands/${query ? '?' + query : ''}`
    },
}

export const RECOMMENDATION_API = {
    SEND: '/recommendations/',
}

export const CATEGORY_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/categories/${query ? '?' + query : ''}`
    },
}

export const FEEDBACK_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/feedbacks/${query ? '?' + query : ''}`
    },
    CREATE: 'feedbacks/',
    GET_BY_ID: (id: string) => `feedbacks/${id}/`,
    UPDATE: (id: string) => `feedbacks/${id}/`,
    DELETE: (id: string) => `feedbacks/${id}/`,
}

export const ORDER_ITEM_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/order-items/${query ? '?' + query : ''}`
    },
    CREATE: 'order-items/',
    GET_BY_ID: (id: string) => `order-items/${id}/`,
    UPDATE: (id: string) => `order-items/${id}/`,
    DELETE: (id: string) => `order-items/${id}/`,
}

export const ORDER_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/orders/${query ? '?' + query : ''}`
    },
    CREATE: 'orders/',
    HOOKS: 'order/webhook/',
    CHECK_STATUS: 'order/status/',
    GET_BY_ID: (id: string) => `orders/${id}/`,
    UPDATE: (id: string) => `orders/${id}/`,
    DELETE: (id: string) => `orders/${id}/`,
}

export const PAYMENTS_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/payments/${query ? '?' + query : ''}`
    },
    CREATE: 'payments/',
    CREATE_QR: 'payment/create-qr/',
    GET_BY_ID: (id: string) => `payments/${id}/`,
    UPDATE: (id: string) => `payments/${id}/`,
}

export const PRODUCT_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/products/${query ? '?' + query : ''}`
    },
    GET_BY_ID: (id: string) => `products/${id}/`,
}

export const RACKET_STRING_API = {
    LIST: 'racket-strings/',
    GET_BY_ID: (id: string) => `racket-strings/${id}/`,
}

export const RACKET_API = {
    LIST: 'rackets/',
    GET_BY_ID: (id: string) => `rackets/${id}/`,
}

export const SHOE_API = {
    LIST: 'shoes/',
    GET_BY_ID: (id: string) => `shoes/${id}/`,
}

export const SHUTTLE_COCK_API = {
    LIST: 'shuttlecocks/',
    GET_BY_ID: (id: string) => `shuttlecocks/${id}/`,
}

export const SOCK_API = {
    LIST: 'socks/',
    GET_BY_ID: (id: string) => `socks/${id}/`,
}

export const TRANSACTION_API = {
    LIST: (params: any) => {
        const query = Object.keys(params)
            .filter(
                (key) =>
                    params[key] !== undefined &&
                    params[key] !== null &&
                    params[key] !== ''
            )
            .map((key) => `${key}=${params[key]}`)
            .join('&')
        return `/transactions/${query ? '?' + query : ''}`
    },
}

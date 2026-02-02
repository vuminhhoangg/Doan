import { configureStore } from '@reduxjs/toolkit'

import authReducer from './auth/authSlice'
import cartReducer from './cart/cartSlice'
import themeReducer from './global/themeSlice'

const store = configureStore({
    reducer: {
        auth: authReducer,
        theme: themeReducer,
        cart: cartReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false }),
})

export default store

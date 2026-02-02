import { Route } from 'react-router-dom'

import RouteGuard from '@/components/guards/RouteGuard'
import MainLayout from '@/layouts/MainLayout'
import ManageLayout from '@/layouts/ManageLayout'
import NotAuthenticatedLayout from '@/layouts/NotAuthenticatedLayout'
import AboutPage from '@/pages/commons/AboutPage'
import AuthPage from '@/pages/commons/AuthPage'
import ConfirmRegistrationPage from '@/pages/commons/ConfirmRegistrationPage'
import ContactPage from '@/pages/commons/ContactPage'
import HomePage from '@/pages/commons/HomePage'
import ProductDetail from '@/pages/commons/ProductDetail'
import ProductPage from '@/pages/commons/ProductPage'
import RegisterPage from '@/pages/commons/RegisterPage'
import SettingsPage from '@/pages/commons/SettingsPage'
import CartPage from '@/pages/manage/CartPage'
import DashboardPage from '@/pages/manage/DashboardPage'
import OrderPage from '@/pages/manage/OrderPage'
import PaymentProcessPage from '@/pages/manage/PaymentProcessPage'
import ProfilePage from '@/pages/manage/ProfilePage'

import { MANAGE_PATHS, PATHS } from './path'

const AppRouter = [
    <Route element={<NotAuthenticatedLayout />} key="not-auth">
        <Route path={PATHS.REGISTER} element={<RegisterPage />} />
    </Route>,
    <Route
        element={
            <RouteGuard>
                <MainLayout />
            </RouteGuard>
        }
        key="public"
    >
        <Route path={PATHS.HOME} element={<HomePage />} />
        <Route path={PATHS.SETTINGS} element={<SettingsPage />} />
        <Route path={PATHS.PRODUCT} element={<ProductPage />} />
        <Route path={PATHS.PRODUCT_DETAIL} element={<ProductDetail />} />
        <Route path={PATHS.AUTH} element={<AuthPage />} />
        <Route path={PATHS.ABOUT} element={<AboutPage />} />
        <Route path={PATHS.CONTACT} element={<ContactPage />} />
        <Route
            path={PATHS.REGISTER_CONFIRM}
            element={<ConfirmRegistrationPage />}
        />
    </Route>,
    <Route
        element={
            <RouteGuard>
                <ManageLayout />
            </RouteGuard>
        }
        key="manage"
    >
        <Route path={MANAGE_PATHS.DASHBOARD} element={<DashboardPage />} />
        <Route path={MANAGE_PATHS.PROFILE} element={<ProfilePage />} />
        <Route path={MANAGE_PATHS.CART} element={<CartPage />} />
        <Route path={MANAGE_PATHS.ORDERS} element={<OrderPage />} />
    </Route>,
    <Route
        element={
            <RouteGuard>
                <NotAuthenticatedLayout />
            </RouteGuard>
        }
        key="checkout"
    >
        <Route path={MANAGE_PATHS.CHECKOUT} element={<PaymentProcessPage />} />
    </Route>,
]

export default AppRouter

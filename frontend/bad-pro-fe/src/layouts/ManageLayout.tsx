'use client'

import React, { useEffect } from 'react'
import { useState } from 'react'

import {
    Avatar,
    Badge,
    Button,
    Drawer,
    Dropdown,
    Layout,
    Menu,
    Typography,
} from 'antd'

import {
    DashboardOutlined,
    DollarCircleOutlined,
    FileDoneOutlined,
    HomeOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuOutlined,
    MenuUnfoldOutlined,
    ShoppingCartOutlined,
    UserOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { useWindowSize } from '@/hooks/useWindowSize'
import { MANAGE_PATHS, PATHS } from '@/routers/path'
import { logout } from '@/stores/auth/authSlice'
import { getCurrentCartAction } from '@/stores/cart/cartAction'
import { setCart } from '@/stores/cart/cartSlice'

const { Header, Sider, Content } = Layout
const { Title } = Typography

const ManageLayout: React.FC = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const countCart = useSelector((store: any) => store.cart.count)
    const user = useSelector((store: any) => store.auth.user)
    const [collapsed, setCollapsed] = useState(false)
    const { pathname } = useLocation()
    const { innerWidth, innerHeight } = useWindowSize()
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)

    useEffect(() => {
        dispatch(getCurrentCartAction())
    }, [countCart])

    const menuItems = [
        {
            key: MANAGE_PATHS.DASHBOARD,
            icon: <DashboardOutlined />,
            label: (
                <Link
                    to={MANAGE_PATHS.DASHBOARD}
                    onClick={() => setIsDrawerVisible(false)}
                >
                    Bảng điều khiển
                </Link>
            ),
        },
        {
            key: MANAGE_PATHS.CART,
            icon: <ShoppingCartOutlined />,
            label: (
                <Link
                    to={MANAGE_PATHS.CART}
                    onClick={() => setIsDrawerVisible(false)}
                >
                    Giỏ hàng
                </Link>
            ),
        },
        {
            key: MANAGE_PATHS.ORDERS,
            icon: <FileDoneOutlined />,
            label: (
                <Link
                    to={MANAGE_PATHS.ORDERS}
                    onClick={() => setIsDrawerVisible(false)}
                >
                    Đơn hàng
                </Link>
            ),
        },
    ]
    const userMenuItems = [
        {
            key: MANAGE_PATHS.PROFILE,
            icon: <UserOutlined />,
            label: <Link to={MANAGE_PATHS.PROFILE}>Thông tin cá nhân</Link>,
        },
        {
            key: PATHS.HOME,
            icon: <HomeOutlined />,
            label: <Link to={PATHS.HOME}>Trang chủ</Link>,
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: (
                <div
                    onClick={() => {
                        dispatch(logout())
                        dispatch(setCart())
                        navigate(PATHS.AUTH)
                    }}
                >
                    Đăng xuất
                </div>
            ),
        },
    ]

    const handleClickMenu = () => {
        setCollapsed(!collapsed)
        if (innerWidth < 480) {
            setIsDrawerVisible(true)
        }
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            {innerWidth >= 480 && (
                <Sider
                    trigger={null}
                    collapsible
                    collapsed={collapsed}
                    style={{
                        background: '#fff',
                        boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
                        position: 'fixed',
                        height: '100%',
                        left: 0,
                        top: 0,
                        zIndex: 100,
                    }}
                >
                    <div
                        style={{
                            padding: '18px',
                            textAlign: 'center',
                            borderBottom: '1px solid #f0f0f0',
                            cursor: 'pointer',
                        }}
                        onClick={() => navigate(PATHS.HOME)}
                    >
                        <Title
                            level={4}
                            style={{
                                margin: 0,
                                color: '#20B2AA',
                                fontSize: '20px',
                            }}
                        >
                            {collapsed ? 'B' : 'BadPro'}
                        </Title>
                    </div>
                    <Menu
                        mode="inline"
                        selectedKeys={[pathname]}
                        items={menuItems}
                        style={{ border: 'none', marginTop: '16px' }}
                    />
                </Sider>
            )}

            <Layout
                style={{
                    transition: 'margin-left 0.3s',
                    marginLeft: innerWidth < 480 ? 0 : collapsed ? 80 : 200,
                }}
            >
                <Header
                    style={{
                        padding: '0 24px',
                        background: '#fff',
                        display: 'flex !important',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        position: 'fixed',
                        top: 0,
                        left: innerWidth < 480 ? 0 : collapsed ? 80 : 200,
                        right: 0,
                        zIndex: 101,
                        transition: 'left 0.3s',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            width: '100%',
                            height: '100%',
                        }}
                    >
                        <Button
                            type="text"
                            icon={
                                collapsed ? (
                                    <MenuUnfoldOutlined />
                                ) : (
                                    <MenuFoldOutlined />
                                )
                            }
                            onClick={() => handleClickMenu()}
                            style={{ fontSize: '16px' }}
                        />
                        <div style={{ flexGrow: 1 }}></div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                            }}
                        >
                            <Badge count={Number(countCart)}>
                                <Button
                                    size="middle"
                                    shape="circle"
                                    href={MANAGE_PATHS.CART}
                                    icon={
                                        <ShoppingCartOutlined
                                            style={{
                                                color: '#1976d2',
                                                cursor: 'pointer',
                                            }}
                                        />
                                    }
                                ></Button>
                            </Badge>

                            <Dropdown
                                menu={{ items: userMenuItems }}
                                placement="bottomRight"
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        cursor: 'pointer',
                                        padding: '4px 8px',
                                        borderRadius: '8px',
                                        transition: 'background 0.3s',
                                    }}
                                >
                                    <Avatar
                                        size="default"
                                        icon={<UserOutlined />}
                                        src={
                                            user?.avatar_urls?.original
                                                ? user.avatar_urls.original
                                                : ''
                                        }
                                        style={{ marginRight: '8px' }}
                                    />
                                    <span style={{ fontWeight: '500' }}>
                                        {user?.fullname}
                                    </span>
                                </div>
                            </Dropdown>
                        </div>
                    </div>
                </Header>

                <Content
                    style={{
                        marginTop: innerWidth < 480 ? 60 : 64,
                        padding: innerWidth < 480 ? 0 : 24,
                        background: '#f5f5f5',
                        minHeight: 'calc(100vh - 112px)',
                    }}
                >
                    <Outlet />
                </Content>
            </Layout>
            <Drawer
                title=""
                placement="left"
                destroyOnHidden
                onClose={() => setIsDrawerVisible(false)}
                open={isDrawerVisible}
                styles={{
                    body: {
                        padding: 0,
                    },
                }}
            >
                <Menu
                    mode="inline"
                    selectedKeys={[pathname]}
                    items={menuItems}
                    style={{ border: 'none', marginTop: '16px' }}
                />
            </Drawer>
        </Layout>
    )
}

export default ManageLayout

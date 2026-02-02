import React from 'react'

import { Menu, Tooltip } from 'antd'

import {
    AppstoreOutlined,
    ExperimentOutlined,
    EyeOutlined,
    SearchOutlined,
    SettingOutlined,
} from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'

import { PATHS } from '@/routers/path'

interface NavBarProps {
    collapsed: boolean
}

const NavBar: React.FC<NavBarProps> = ({ collapsed }) => {
    const navigate = useNavigate()
    const location = useLocation()

    const items = [
        {
            key: PATHS.HOME,
            icon: <AppstoreOutlined />,
            label: collapsed ? (
                <Tooltip>
                    <span>Trang chủ</span>
                </Tooltip>
            ) : (
                'Trang chủ'
            ),
        },
        {
            type: 'divider',
        },
        {
            key: 'configuration',
            icon: <SettingOutlined />,
            label: collapsed ? undefined : 'Cấu hình',
            children: [
                {
                    key: PATHS.SETTINGS,
                    label: 'Cài dặt',
                },
            ],
        },
    ]

    return (
        <Menu
            mode="vertical"
            selectedKeys={[location.pathname]}
            style={{
                borderRight: 0,
                height: '100%',
                transition: 'all 0.3s ease',
            }}
            onClick={({ key }) => navigate(key)}
            // @ts-ignore
            items={items}
        />
    )
}

export default NavBar

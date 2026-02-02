import React, { useEffect, useRef } from 'react'

import { FloatButton, Layout } from 'antd'

import { Outlet, useLocation } from 'react-router-dom'

import ChatbotBox from '@/components/commons/ChatBox'
import FooterComponent from '@/components/commons/FooterComponent'
import HeaderComponent from '@/components/commons/HeaderComponent'

const { Content } = Layout

const MainLayout: React.FC = () => {
    const pageStartRef = useRef(null)
    const location = useLocation()

    useEffect(() => {
        // @ts-ignore
        pageStartRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [location.pathname])

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <div ref={pageStartRef} />
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1000,
                    padding: 0,
                    height: 'auto',
                    backgroundColor: 'transparent',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
            >
                <HeaderComponent />
            </div>

            <Content
                style={{
                    marginTop: '144px',
                    paddingBottom: '60px',
                    minHeight: 'calc(100vh - 144px - 80px)',
                    backgroundColor: 'inherit',
                    padding: 0,
                    overflow: 'auto',
                }}
            >
                <div
                    style={{
                        // maxWidth: '1200px',
                        margin: '0 auto',
                        padding: '0 0 50px 0',
                        width: '100%',
                    }}
                >
                    <Outlet />
                </div>
            </Content>

            <div
                style={{
                    textAlign: 'center',
                    padding: 0,
                    marginTop: 'auto',
                }}
            >
                <FooterComponent />
            </div>
            <FloatButton.Group shape="circle" style={{ insetInlineEnd: 24 }}>
                <ChatbotBox />
                <FloatButton.BackTop visibilityHeight={0} />
            </FloatButton.Group>
        </Layout>
    )
}

export default MainLayout

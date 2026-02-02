'use client'

import type React from 'react'

import { Avatar, Card, Rate, Space } from 'antd'

import { UserOutlined } from '@ant-design/icons'

export default function FeedbackCard({ feedback }: any) {
    return (
        <Card
            className="feedback-card"
            style={{ borderRadius: '12px', border: '1px solid #f0f0f0' }}
        >
            <div style={{ marginBottom: '16px' }}>
                <Rate disabled value={feedback.rating} />
            </div>
            <p
                style={{
                    fontSize: '14px',
                    color: '#666',
                    minHeight: '60px',
                }}
            >
                "{feedback.content}"
            </p>
            <div style={{ paddingTop: '16px', borderTop: '1px solid #f0f0f0' }}>
                <Space size={12}>
                    <Avatar
                        src={
                            feedback?.user?.avatar_urls?.original
                                ? feedback?.user?.avatar_urls.original
                                : ''
                        }
                        size={40}
                        style={{ flexShrink: 0 }}
                        icon={<UserOutlined />}
                    />
                    <div>
                        <p
                            style={{
                                fontWeight: '600',
                                marginBottom: '4px',
                                fontSize: '14px',
                            }}
                        >
                            {feedback.user.fullname}
                        </p>
                        <p
                            style={{
                                fontSize: '12px',
                                color: '#999',
                                marginBottom: 0,
                            }}
                        >
                            Khách hàng xác thực
                        </p>
                    </div>
                </Space>
            </div>
        </Card>
    )
}

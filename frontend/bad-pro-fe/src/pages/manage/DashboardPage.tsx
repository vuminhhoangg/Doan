import React, { useEffect, useMemo, useState } from 'react'

import {
    Card,
    Col,
    Row,
    Segmented,
    Spin,
    Statistic,
    Table,
    Typography,
    notification,
} from 'antd'

import { Column } from '@ant-design/charts'
import dayjs from 'dayjs'

import OrderService from '@/services/order'
import { formatPrice } from '@/utils/format'

const { Title, Text } = Typography

type StatMode = '7days' | 'month' | 'year'

const DashboardPage = () => {
    const [loading, setLoading] = useState(false)
    const [orders, setOrders] = useState<any[]>([])
    const [recentOrders, setRecentOrders] = useState<any[]>([])
    const [totalOrders, setTotalOrders] = useState(0)
    const [approxTotalSpent, setApproxTotalSpent] = useState(0)
    const [statMode, setStatMode] = useState<StatMode>('7days')

    const fetchStats = async () => {
        setLoading(true)
        try {
            const [recentResp, allResp] = await Promise.all([
                OrderService.list({
                    limit: 5,
                    offset: 0,
                    ordering: '-created_at',
                }),
                OrderService.list({ limit: 100, offset: 0 }),
            ])

            if (recentResp.status === 200) {
                setRecentOrders(recentResp.data.results || [])
                setTotalOrders(recentResp.data.count || 0)
            }

            if (allResp.status === 200) {
                const items = allResp.data.results || []
                setOrders(items)

                const sum = items.reduce(
                    (acc: number, it: any) => acc + Number(it.total_price || 0),
                    0
                )
                setApproxTotalSpent(sum)
            }
        } catch (e) {
            console.error(e)
            notification.error({ message: 'Không tải được dữ liệu dashboard' })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void fetchStats()
    }, [])

    const chartData = useMemo(() => {
        const counts: Record<string, number> = {}

        orders.forEach((it: any) => {
            if (!it.created_at) return
            const d = dayjs(it.created_at)
            let key = ''

            if (statMode === '7days') {
                key = d.format('YYYY-MM-DD')
            } else if (statMode === 'month') {
                key = d.format('YYYY-MM-DD')
            } else {
                key = d.format('YYYY-MM')
            }

            counts[key] = (counts[key] || 0) + 1
        })

        if (statMode === '7days') {
            return Array.from({ length: 7 }).map((_, i) => {
                const day = dayjs().subtract(6 - i, 'day')
                const key = day.format('YYYY-MM-DD')
                return {
                    title: day.format('DD/MM'),
                    value: counts[key] || 0,
                }
            })
        }

        if (statMode === 'month') {
            const now = dayjs()
            const days = now.daysInMonth()
            const monthKey = now.format('YYYY-MM')

            return Array.from({ length: days }).map((_, i) => {
                const day = dayjs(
                    `${monthKey}-${String(i + 1).padStart(2, '0')}`
                )
                const key = day.format('YYYY-MM-DD')
                return {
                    title: day.format('DD'),
                    value: counts[key] || 0,
                }
            })
        }

        return Array.from({ length: 12 }).map((_, i) => {
            const m = dayjs().month(i)
            const key = m.format('YYYY-MM')
            return {
                title: m.format('MM/YYYY'),
                value: counts[key] || 0,
            }
        })
    }, [orders, statMode])

    const columns = [
        {
            title: 'Mã',
            dataIndex: 'id',
            key: 'id',
            render: (text: any) => <strong>#{text}</strong>,
        },
        {
            title: 'Ngày',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (d: any) => new Date(d).toLocaleString(),
        },
        {
            title: 'Tổng',
            dataIndex: 'total_price',
            key: 'total_price',
            render: (p: any) => formatPrice(p),
        },
        { title: 'Trạng thái', dataIndex: 'status', key: 'status' },
    ]
    console.log(JSON.stringify(chartData))
    return (
        <div className="manage-dashboard">
            <Card style={{ marginBottom: 16 }}>
                <Title level={2}>Dashboard cá nhân</Title>
                <Text type="secondary">Tổng quan hoạt động của bạn</Text>
            </Card>

            <Row gutter={16}>
                <Col xs={24} sm={8}>
                    <Card>
                        <Statistic title="Tổng đơn hàng" value={totalOrders} />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card>
                        <Statistic
                            title="Tổng chi tiêu (ước tính)"
                            value={formatPrice(String(approxTotalSpent))}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card>
                        <Statistic
                            title="5 đơn gần đây"
                            value={recentOrders.length}
                        />
                    </Card>
                </Col>
            </Row>

            <Card style={{ marginTop: 20 }}>
                <Row justify="space-between" align="middle">
                    <Title level={4} style={{ margin: 0 }}>
                        Thống kê đơn hàng
                    </Title>
                    <Segmented
                        value={statMode}
                        onChange={(v) => setStatMode(v as StatMode)}
                        options={[
                            { label: '7 ngày', value: '7days' },
                            { label: 'Tháng này', value: 'month' },
                            { label: 'Theo tháng', value: 'year' },
                        ]}
                    />
                </Row>

                <div style={{ padding: '16px 8px' }}>
                    <Column
                        data={chartData}
                        xField="title"
                        yField="value"
                        height={220}
                        columnWidthRatio={0.6}
                    />
                </div>

                <Title level={4}>5 đơn hàng gần đây</Title>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: 24 }}>
                        <Spin />
                    </div>
                ) : (
                    <Table
                        rowKey={(r) => r.id || r.order}
                        columns={columns}
                        dataSource={recentOrders}
                        pagination={false}
                    />
                )}
            </Card>
            {loading && (
                <div className="full-page-loading">
                    <Spin
                        fullscreen={true}
                        size="large"
                        tip="Đang tải dữ liệu..."
                    />
                </div>
            )}
        </div>
    )
}

export default DashboardPage

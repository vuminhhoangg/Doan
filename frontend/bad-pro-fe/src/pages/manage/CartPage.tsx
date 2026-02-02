import React, { useEffect, useMemo, useState } from 'react'

import {
    Button,
    Card,
    Col,
    Image,
    Row,
    Space,
    Spin,
    Table,
    Tag,
    Tooltip,
    Typography,
    notification,
} from 'antd'

import { DeleteOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import CheckoutOrderModal from '@/components/modal/CheckoutOrderModal'
import DeleteOrderItemModal from '@/components/modal/DeleteOrderItemModal'
import { useStyle } from '@/hooks/useStyle'
import { useWindowSize } from '@/hooks/useWindowSize'
import { MANAGE_PATHS, PATHS } from '@/routers/path'
import OrderService from '@/services/order'
import OrderItemService from '@/services/orderItem'
import { getCurrentUserAction } from '@/stores/auth/authAction'
import { getCurrentCartAction } from '@/stores/cart/cartAction'
import { formatPrice } from '@/utils/format'

import '../styles/Cart.css'

const { Title, Text } = Typography

const CartPage = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const user = useSelector((state: any) => state.auth.user)
    const [orderItems, setOrderItems] = useState<any[]>([])
    const [items, setItems] = useState<any[]>([])
    const [record, setRecord] = useState<any>()
    const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false)
    const [isModalCheckoutOpen, setIsModalCheckoutOpen] = useState(false)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [checkoutLoading, setCheckoutLoading] = useState(false)
    const { innerWidth, innerHeight } = useWindowSize()
    const [loading, setLoading] = useState(false)
    const { styles } = useStyle()

    const fetchOrderItems = async () => {
        setLoading(true)
        try {
            const response = await OrderItemService.list({
                user: user?.id,
                limit: 100,
                status: 'PENDING',
            })
            if (response.status === 200) {
                setOrderItems(
                    response.data.results.map((cart: any) => {
                        const productColor = cart.product.colors.filter(
                            (item: any) => item.color === cart.info
                        )
                        let productImage = ''
                        if (productColor.length === 1) {
                            productImage = productColor[0]?.images[0] || ''
                        }
                        return {
                            ...cart,
                            productName: cart.product.name,
                            productPrice: cart.product.price,
                            productImage: productImage,
                            user_id: cart.user.id,
                            product_id: cart.product.id,
                        }
                    })
                )
                setItems(
                    response.data.results.map((cart: any) => {
                        return {
                            ...cart,
                            user_id: cart.user.id,
                            product_id: cart.product.id,
                        }
                    })
                )
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void fetchOrderItems()
    }, [])

    const total = useMemo(() => {
        return orderItems.reduce(
            (sum, order) => sum + Number(order?.total_price),
            0
        )
    }, [orderItems])

    const handleDelete = async (values: any) => {
        setDeleteLoading(true)
        try {
            await OrderItemService.delete(values.id)
            notification.success({
                message: 'Xóa đơn hàng thành công',
            })
            await fetchOrderItems()
            dispatch(getCurrentCartAction())
        } catch (e) {
            console.error(e)
            notification.error({
                message: 'Xóa đơn hàng thất bại. Vui lòng thử lại sau.',
            })
        } finally {
            setDeleteLoading(false)
            setIsModalDeleteOpen(false)
        }
    }

    const handleCheckout = async (values: any) => {
        setCheckoutLoading(true)
        try {
            const response = await OrderService.create({
                payment_method: values.payment_method,
                shipping_address: values.shipping_address,
                note: values.note,
                items: items,
            })
            if (values.payment_method === 'COD') {
                if (response.status === 201) {
                    dispatch(getCurrentUserAction())
                    dispatch(getCurrentCartAction())
                    void fetchOrderItems()
                    notification.success({
                        message:
                            'Sản phẩm đã được đặt thành công. Vui lòng kiểm tra trạng thái tại Lịch sử đơn hàng!',
                    })
                }
            } else if (values.payment_method === 'BANKING') {
                navigate(MANAGE_PATHS.CHECKOUT, {
                    state: {
                        orderId: response.data.id,
                        totalPrice: response.data.total_price,
                        items: response.data.items,
                    },
                })
            }
        } catch (e: any) {
            if (e.response.data.message === 'Số dư không đủ để thanh toán') {
                notification.open({
                    type: 'warning',
                    message: e.response.data.message,
                    btn: (
                        <Button
                            variant="outlined"
                            onClick={() => navigate(MANAGE_PATHS.PROFILE)}
                        >
                            Nạp tiền ngay
                        </Button>
                    ),
                })
            } else {
                notification.error({
                    message:
                        'Xác nhận đơn hàng thất bại. Vui lòng thử lại sau.',
                })
            }
        } finally {
            setCheckoutLoading(false)
            setIsModalCheckoutOpen(false)
        }
    }

    const columns: any = [
        {
            title: 'Tên sản phẩm',
            dataIndex: 'productName',
            key: 'productName',
            align: 'left' as const,
            fixed: innerWidth >= 480 && 'left',
        },
        {
            title: 'Ảnh',
            dataIndex: 'productImage',
            key: 'productImage',
            align: 'center' as const,
            render: (text: any) => (
                <Image
                    src={text}
                    alt="product"
                    style={{ width: '80px', height: 'auto' }}
                />
            ),
        },
        {
            title: 'Màu',
            dataIndex: 'info',
            key: 'info',
            align: 'center' as const,
            fixed: innerWidth >= 480 && 'left',
        },
        {
            title: 'Số lượng',
            dataIndex: 'quantity',
            key: 'quantity',
            align: 'center' as const,
        },
        {
            title: 'Giá',
            dataIndex: 'productPrice',
            key: 'productPrice',
            align: 'center' as const,
            render: (text: any) => `${formatPrice(text)}`,
        },
        {
            title: 'Thành tiền',
            dataIndex: 'total_price',
            key: 'total_price',
            align: 'center' as const,
            render: (text: any) => `${formatPrice(text)}`,
        },
        {
            title: 'Hành động',
            key: 'action',
            align: 'center',
            fixed: innerWidth >= 480 && 'right',
            width: 120,
            render: (record: any) => (
                <Space>
                    <Tooltip title="Gỡ khỏi giỏ hàng" placement="bottom">
                        <Button
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={(e) => {
                                e.stopPropagation()
                                setRecord(record)
                                setIsModalDeleteOpen(true)
                            }}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ]

    return (
        <div className="manage-cart">
            <Card style={{ marginBottom: '24px' }}>
                <Title level={2}>Giỏ hàng của tôi</Title>
                <Text type="secondary">
                    Xem hoặc thanh toán các sản phẩm đã đặt
                </Text>
            </Card>
            <Row gutter={[16, 16]}>
                <Col span={24}>
                    <Card
                        title="Giỏ hàng"
                        variant="borderless"
                        style={{ borderRadius: '8px' }}
                        styles={{
                            body: {
                                padding: innerWidth < 480 ? 0 : '24px',
                            },
                        }}
                    >
                        <Table
                            size="middle"
                            className={styles.customTable}
                            columns={columns}
                            dataSource={orderItems}
                            pagination={false}
                            bordered
                            style={{ borderRadius: '8px' }}
                            scroll={{ x: 'max-content' }}
                        />
                    </Card>
                </Col>
                <Col span={24} style={{ textAlign: 'right' }}>
                    <Button
                        type="primary"
                        onClick={() => navigate(PATHS.PRODUCT)}
                    >
                        Tiếp tục mua sắm
                    </Button>
                </Col>
                <Col span={24}>
                    <Card
                        title="Tổng giỏ hàng"
                        variant="borderless"
                        style={{ borderRadius: '8px' }}
                    >
                        <Row gutter={[16, 16]}>
                            <Col span={12}>Tạm tính</Col>
                            <Col span={12} style={{ textAlign: 'right' }}>
                                {formatPrice(total)}
                            </Col>
                            <Col span={12}>
                                <Tag color="blue">Tổng cộng</Tag>
                            </Col>
                            <Col
                                span={12}
                                style={{
                                    textAlign: 'right',
                                    fontWeight: 'bold',
                                }}
                            >
                                {formatPrice(total)}
                            </Col>
                        </Row>
                    </Card>
                </Col>
                <Col span={24} style={{ textAlign: 'right' }}>
                    <Button
                        type="primary"
                        size="large"
                        style={{ marginTop: '20px', float: 'right' }}
                        onClick={() => setIsModalCheckoutOpen(true)}
                        disabled={orderItems.length === 0}
                    >
                        Thanh toán
                    </Button>
                </Col>
            </Row>

            <DeleteOrderItemModal
                visible={isModalDeleteOpen}
                onClose={() => {
                    setRecord(null)
                    setIsModalDeleteOpen(false)
                }}
                onSubmit={(values: any) => handleDelete(values)}
                loading={deleteLoading}
                record={record}
            />

            <CheckoutOrderModal
                visible={isModalCheckoutOpen}
                onClose={() => {
                    setIsModalCheckoutOpen(false)
                }}
                onSubmit={(values: any) => handleCheckout(values)}
                loading={checkoutLoading}
                orderItems={orderItems}
            />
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

export default CartPage

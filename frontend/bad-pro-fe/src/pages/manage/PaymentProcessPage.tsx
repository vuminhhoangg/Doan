import { useEffect, useState } from 'react'

import {
    Button,
    Card,
    Col,
    Divider,
    Form,
    Row,
    Spin,
    Table,
    Typography,
    notification,
} from 'antd'

import {
    ArrowLeftOutlined,
    CheckCircleOutlined,
    DownloadOutlined,
    LoadingOutlined,
} from '@ant-design/icons'
import { useLocation, useNavigate } from 'react-router-dom'

import { BANKS } from '@/constants/bank'
import { useStyle } from '@/hooks/useStyle'
import { MANAGE_PATHS } from '@/routers/path'
import OrderService from '@/services/order'
import PaymentService from '@/services/payment'
import { formatPrice } from '@/utils/format'

const { Title, Text } = Typography

const PaymentProcessPage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [qrUrl, setQrUrl] = useState('')
    const [bankInfo, setBankInfo] = useState<any>({})
    const { orderId, items, totalPrice } = location.state || {}
    const [orderStatus, setOrderStatus] = useState<any>('PENDING')
    const { styles } = useStyle()

    const extractBankInfo = (url: string) => {
        const parsed = new URL(url)
        const accountNumber = parsed.searchParams.get('acc') || ''
        const bankName = parsed.searchParams.get('bank') || ''
        const transferAmount = parsed.searchParams.get('amount') || ''
        return {
            accountNumber,
            bankName,
            transferAmount,
        }
    }

    const fetchQr = async () => {
        try {
            const response = await PaymentService.createQr({
                content: `DH${orderId || ''}`,
                transfer_amount: totalPrice,
                is_download: true,
            })
            if (response.status === 201) {
                setQrUrl(response.data.message)
                setBankInfo(extractBankInfo(response.data.message))
            }
        } catch (e) {
            console.log(e)
        }
    }

    useEffect(() => {
        if (!orderId) return
        let interval: NodeJS.Timeout
        const fetchStatus = async () => {
            try {
                const response = await OrderService.checkStatus({
                    order_id: orderId,
                })
                const status = response.data.status
                setOrderStatus(status)
                if (
                    ['PAID', 'CANCELLED', 'SHIPPING', 'COMPLETED'].includes(
                        status
                    )
                ) {
                    clearInterval(interval)
                }
            } catch (e) {
                console.error(e)
            }
        }
        void fetchStatus()
        interval = setInterval(fetchStatus, 2000)
        return () => clearInterval(interval)
    }, [orderId])

    useEffect(() => {
        void fetchQr()
    }, [orderId, totalPrice])

    useEffect(() => {
        if (orderStatus === 'PAID') {
            notification.success({
                message:
                    'Thanh toán thành công! Đang chuyển hướng về Lịch sử đơn hàng.',
            })
            const timeout = setTimeout(() => {
                navigate(MANAGE_PATHS.ORDERS)
            }, 1000)

            return () => clearTimeout(timeout)
        }

        if (orderStatus === 'CANCELLED') {
            notification.error({
                message:
                    'Thanh toán không thành công! Đang chuyển hướng về Giỏ hàng.',
            })
            const timeout = setTimeout(() => {
                navigate(MANAGE_PATHS.CART)
            }, 1000)

            return () => clearTimeout(timeout)
        }
    }, [orderStatus])

    return (
        <div
            style={{ maxWidth: '85%', margin: '0 auto', padding: '32px 16px' }}
        >
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <CheckCircleOutlined
                    style={{ fontSize: 48, color: '#52c41a' }}
                />
                <Title level={2} style={{ marginTop: 8 }}>
                    Đặt hàng thành công
                </Title>
                <Text type="secondary">Mã đơn hàng #{orderId}</Text>
            </div>
            <Row gutter={24}>
                <Col span={16}>
                    <Card>
                        <div style={{ textAlign: 'center' }}>
                            <Text strong>
                                Hướng dẫn thanh toán qua chuyển khoản ngân hàng
                            </Text>
                        </div>
                        <Divider />
                        <Row gutter={24}>
                            <Col span={12}>
                                <div style={{ textAlign: 'center' }}>
                                    <Title level={5}>
                                        Cách 1: Mở app ngân hàng và quét mã QR
                                    </Title>

                                    <img
                                        src={qrUrl}
                                        alt="QR code"
                                        style={{
                                            width: 220,
                                            height: 220,
                                            border: '1px solid #eee',
                                        }}
                                    />

                                    <div style={{ marginTop: 12 }}>
                                        <Button
                                            icon={<DownloadOutlined />}
                                            type="default"
                                            href={qrUrl}
                                            target="_blank"
                                        >
                                            Tải ảnh QR
                                        </Button>
                                    </div>

                                    <Text
                                        type="secondary"
                                        style={{
                                            marginTop: 12,
                                            display: 'block',
                                            fontSize: 16,
                                        }}
                                    >
                                        {orderStatus === 'PENDING' && (
                                            <>
                                                Trạng thái: Chờ thanh toán...{' '}
                                                <Spin
                                                    indicator={
                                                        <LoadingOutlined spin />
                                                    }
                                                />
                                            </>
                                        )}

                                        {orderStatus === 'PAID' && (
                                            <span
                                                style={{
                                                    color: 'green',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                ✔ Thanh toán thành công! Đang
                                                chuyển hướng...
                                            </span>
                                        )}

                                        {orderStatus === 'FAILED' && (
                                            <span
                                                style={{
                                                    color: 'red',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                ✘ Thanh toán thất bại! Vui lòng
                                                thử lại.
                                            </span>
                                        )}
                                    </Text>
                                </div>
                            </Col>
                            <Col span={12}>
                                <Title level={5}>
                                    Cách 2: Chuyển khoản thủ công theo thông tin
                                </Title>
                                <div style={{ textAlign: 'center' }}>
                                    <img
                                        style={{ height: 50, width: 'auto' }}
                                        src={BANKS[bankInfo.bankName]}
                                        alt="logo-bank"
                                    />
                                    <Title level={3}>
                                        Ngân hàng {bankInfo.bankName}
                                    </Title>
                                </div>
                                <Card
                                    variant={'outlined'}
                                    style={{ background: '#fafafa' }}
                                >
                                    <Form
                                        {...{
                                            labelCol: { span: 12 },
                                            wrapperCol: { span: 16 },
                                        }}
                                        labelAlign="left"
                                    >
                                        <Form.Item
                                            name="accountNumber"
                                            label="Số tài khoản:"
                                        >
                                            <Text strong>
                                                {bankInfo.accountNumber}
                                            </Text>
                                        </Form.Item>
                                        <Form.Item
                                            name="transferAmount"
                                            label="Số tiền:"
                                        >
                                            <Text strong>
                                                {formatPrice(
                                                    bankInfo.transferAmount
                                                )}
                                            </Text>
                                        </Form.Item>
                                        <Form.Item
                                            name="content"
                                            label="Nội dung CK:"
                                        >
                                            <Text strong>
                                                {`DH${orderId || ''}`}
                                            </Text>
                                        </Form.Item>
                                    </Form>
                                    <Text
                                        type="secondary"
                                        style={{
                                            display: 'block',
                                            marginTop: 16,
                                        }}
                                    >
                                        Lưu ý: Vui lòng giữ nguyên nội dung
                                        chuyển khoản {`DH${orderId || ''}`} để
                                        hệ thống tự động xác nhận thanh toán.
                                    </Text>
                                </Card>
                            </Col>
                        </Row>
                    </Card>

                    <Button
                        style={{ marginTop: 16 }}
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate(-1)}
                        type="link"
                    >
                        Quay lại
                    </Button>
                </Col>
                <Col span={8}>
                    <Card
                        title="Thông tin đơn hàng"
                        styles={{ body: { padding: 0 } }}
                    >
                        <Table
                            size="small"
                            className={styles.customTable}
                            dataSource={items.map((item: any) => ({
                                productName: item.product.name,
                                productQuantity: item.quantity,
                                productPrice: item.product.price,
                            }))}
                            pagination={false}
                            columns={[
                                {
                                    title: 'Tên sản phẩm',
                                    dataIndex: 'productName',
                                    key: 'productName',
                                },
                                {
                                    title: 'Số lượng',
                                    dataIndex: 'productQuantity',
                                    key: 'productQuantity',
                                    align: 'center',
                                },
                                {
                                    title: 'Giá',
                                    dataIndex: 'productPrice',
                                    key: 'productPrice',
                                    align: 'right',
                                    render: (value: any) => formatPrice(value),
                                },
                            ]}
                        ></Table>
                        <Row justify="space-between" style={{ padding: 8 }}>
                            <Text strong>Tổng</Text>
                            <Text strong>
                                {formatPrice(bankInfo.transferAmount)}
                            </Text>
                        </Row>
                    </Card>
                </Col>
            </Row>
        </div>
    )
}

export default PaymentProcessPage

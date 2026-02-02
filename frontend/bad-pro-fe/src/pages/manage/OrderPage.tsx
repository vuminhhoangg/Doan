import { useEffect, useState } from 'react'

import {
    Button,
    Card,
    Image,
    Input,
    Select,
    Space,
    Spin,
    Table,
    Tooltip,
    Typography,
    notification,
} from 'antd'

import { CommentOutlined, ReloadOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import CreateFeedbackModal from '@/components/modal/CreateFeedbackModal'
import UpdateFeedbackModal from '@/components/modal/UpdateFeedbackModal'
import { ORDER_STATUS } from '@/constants/order'
import useDebounce from '@/hooks/useDebounce'
import { useMergedState } from '@/hooks/useMergedState'
import { useStyle } from '@/hooks/useStyle'
import FeedbackService from '@/services/feedback'
import OrderItemService from '@/services/orderItem'
import { formatPrice } from '@/utils/format'
import { getStatusDetail } from '@/utils/get'

import '../styles/Cart.css'

const { Title, Text } = Typography

const OrderPage = () => {
    const user = useSelector((state: any) => state.auth.user)
    const [loading, setLoading] = useState(false)
    const [orders, setOrders] = useState<any>([])
    const [filteredOrders, setFilteredOrders] = useMergedState({
        status: '',
        search: '',
        ordering: '-created_at',
    })
    const [searchText, setSearchText] = useState('')
    const debouncedSearchText = useDebounce(searchText, 700)
    const [totalOrders, setTotalOrders] = useState(0)
    const { styles } = useStyle()
    const [currentPage, setCurrentPage] = useState(1)
    const [feedbackCreateLoading, setFeedbackCreateLoading] = useState(false)
    const [feedbackUpdateLoading, setFeedbackUpdateLoading] = useState(false)
    const [myFeedback, setMyFeedback] = useState<any>({})
    const [isFeedbackModalCreateOpen, setIsFeedbackModalCreateOpen] =
        useState(false)
    const [isFeedbackModalUpdateOpen, setIsFeedbackModalUpdateOpen] =
        useState(false)
    const [selectedRow, setSelectedRow] = useState<any>({})
    const PAGE_SIZE = 10

    const sortOptions = [
        { label: 'Mới Nhất', value: '-created_at' },
        { label: 'Giá: Thấp → Cao', value: 'total_price' },
        { label: 'Giá: Cao → Thấp', value: '-total_price' },
        { label: 'Tên: A → Z', value: 'product__name' },
    ]

    const fetchOrders = async (
        page = 1,
        pageSize = PAGE_SIZE,
        options: any
    ) => {
        setLoading(true)
        const offset = (page - 1) * pageSize
        try {
            const response = await OrderItemService.list({
                limit: pageSize,
                offset: offset,
                search: options?.search || '',
                ordering: options?.ordering || '',
                status: options?.status || '',
            })
            if (response.status === 200) {
                setOrders(
                    response.data.results.map((res: any) => {
                        const productColor = res.product.colors.filter(
                            (item: any) => item.color === res.info
                        )
                        let productImage = ''
                        if (productColor.length === 1) {
                            productImage = productColor[0]?.images[0] || ''
                        }
                        return {
                            ...res,
                            productName: res.product.name,
                            productPrice: res.product.price,
                            productImage: productImage,
                            user_id: res.user.id,
                            product_id: res.product.id,
                            brandName: res.product.brand.name,
                        }
                    })
                )
                setTotalOrders(response.data.count)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleCreateFeedback = async (values: any) => {
        setFeedbackCreateLoading(true)
        try {
            const response = await FeedbackService.create({
                product_id: selectedRow.product.id,
                content: values.content,
                rating: values.rating,
            })
            if (response.status === 201) {
                notification.success({
                    message: 'Thêm đánh giá thành công.',
                })
            }
        } catch (e) {
            notification.error({
                message: 'Thêm đánh giá thất bại. Vui lòng thử lại.',
            })
        } finally {
            setFeedbackCreateLoading(false)
        }
    }

    const handleUpdateFeedback = async (values: any) => {
        setFeedbackUpdateLoading(true)
        try {
            const response = await FeedbackService.update(myFeedback.id, {
                product_id: selectedRow.product.id,
                content: values.content,
                rating: values.rating,
            })
            if (response.status === 200) {
                notification.success({
                    message: 'Sửa đánh giá thành công.',
                })
            }
        } catch (e) {
            notification.error({
                message: 'Sửa đánh giá thất bại. Vui lòng thử lại.',
            })
        } finally {
            setFeedbackUpdateLoading(false)
        }
    }

    const handleChangePage = (page: any, pageSize: any) => {
        void fetchOrders(page, pageSize, filteredOrders)
    }

    const checkUserFeedback = async (values: any) => {
        try {
            if (!values.product.slug) return
            if (!user) return
            const response = await FeedbackService.list({
                product_slug: values.product.slug,
                user: user.id,
            })
            if (
                response.status === 200 &&
                response.data &&
                response.data.count === 1
            ) {
                setMyFeedback(response.data.results[0])
                return response.data.results[0]
            } else {
                setMyFeedback({})
                return {}
            }
        } catch (e) {
            console.error('Fail to fetch product by slug', e)
        }
    }

    const columns: any = [
        {
            title: 'Mã đơn hàng',
            dataIndex: 'order',
            key: 'order',
            align: 'center' as const,
            fixed: 'left',
            render: (text: any, record: any) => <Text strong>#{text}</Text>,
        },
        {
            title: 'Tên sản phẩm',
            dataIndex: 'productName',
            key: 'productName',
            align: 'center' as const,
            render: (text: any, record: any) => (
                <Link to={`/product/detail/${record.product.slug}`}>
                    {text}
                </Link>
            ),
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
            title: 'Thương hiệu',
            dataIndex: 'brandName',
            key: 'brandName',
            align: 'center' as const,
            render: (text: any) => (
                <Link to={`/product?brand=${text}`}>{text}</Link>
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
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            align: 'center' as const,
            render: (text: any) => (
                <Typography.Text type={getStatusDetail(text).color}>
                    {getStatusDetail(text).label}
                </Typography.Text>
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            align: 'center',
            fixed: innerWidth >= 480 && 'right',
            width: 120,
            render: (record: any) => (
                <Space>
                    <Tooltip title={'Đánh giá'} placement="bottom">
                        <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            icon={<CommentOutlined />}
                            onClick={async (e) => {
                                e.stopPropagation()
                                setSelectedRow(record)
                                const res = await checkUserFeedback(record)
                                if (res?.id) {
                                    setIsFeedbackModalCreateOpen(false)
                                    setIsFeedbackModalUpdateOpen(true)
                                } else {
                                    setIsFeedbackModalUpdateOpen(false)
                                    setIsFeedbackModalCreateOpen(true)
                                }
                            }}
                        />
                    </Tooltip>
                </Space>
            ),
        },
    ]

    useEffect(() => {
        setFilteredOrders({ search: debouncedSearchText })
    }, [debouncedSearchText])

    useEffect(() => {
        void fetchOrders(1, PAGE_SIZE, filteredOrders)
    }, [filteredOrders.ordering, filteredOrders.search, filteredOrders.status])

    useEffect(() => {
        void fetchOrders(1, PAGE_SIZE, {})
    }, [])

    return (
        <div className="manage-cart">
            <Card style={{ marginBottom: '24px' }}>
                <Title level={2}>Lịch sử đơn hàng</Title>
                <Text type="secondary">Xem lịch sử đặt hàng</Text>
            </Card>
            <Card
                variant="borderless"
                style={{ borderRadius: '8px' }}
                styles={{
                    body: {
                        padding: innerWidth < 480 ? 0 : '24px',
                    },
                }}
            >
                <div style={{ float: 'right', marginBottom: 24 }}>
                    <Select
                        placeholder="Chọn trạng thái"
                        options={ORDER_STATUS}
                        style={{ width: 150 }}
                        onChange={(value) => {
                            setFilteredOrders({ status: value })
                            setCurrentPage(1)
                        }}
                        allowClear
                    />
                    <Select
                        value={filteredOrders.ordering}
                        defaultValue={'-created_at'}
                        options={sortOptions}
                        onChange={(value) => {
                            setFilteredOrders({ ordering: value })
                            setCurrentPage(1)
                        }}
                        style={{ width: 150, marginLeft: 12 }}
                        allowClear
                    />
                    <Input.Search
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value)
                            setCurrentPage(1)
                        }}
                        placeholder="Nhập mã dơn hoặc tên, mã sản phẩm"
                        onSearch={() => {}}
                        style={{ width: 250, marginLeft: 12, marginRight: 12 }}
                        allowClear
                    />
                    <Tooltip title="Làm mới" placement="bottom">
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() =>
                                void fetchOrders(1, PAGE_SIZE, filteredOrders)
                            }
                        ></Button>
                    </Tooltip>
                </div>

                <Table
                    className={styles.customTable}
                    columns={columns}
                    dataSource={orders}
                    size="middle"
                    pagination={{
                        current: currentPage,
                        pageSize: PAGE_SIZE,
                        total: totalOrders,
                        onChange: handleChangePage,
                        showSizeChanger: false,
                    }}
                    bordered
                    style={{ borderRadius: '8px' }}
                    scroll={{ x: 'max-content' }}
                />
            </Card>
            <CreateFeedbackModal
                visible={isFeedbackModalCreateOpen}
                onClose={() => setIsFeedbackModalCreateOpen(false)}
                onSubmit={handleCreateFeedback}
                loading={feedbackCreateLoading}
            />
            <UpdateFeedbackModal
                visible={isFeedbackModalUpdateOpen}
                onClose={() => setIsFeedbackModalUpdateOpen(false)}
                onSubmit={handleUpdateFeedback}
                loading={feedbackUpdateLoading}
                data={myFeedback}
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

export default OrderPage

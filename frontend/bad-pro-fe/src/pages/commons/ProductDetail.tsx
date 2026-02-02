'use client'

import React, { useEffect, useMemo } from 'react'

import {
    Button,
    Card,
    Col,
    InputNumber,
    Rate,
    Row,
    Space,
    Spin,
    Tabs,
    Tag,
    message,
    notification,
} from 'antd'

import {
    HeartOutlined,
    ShareAltOutlined,
    ShoppingCartOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'

import FeedbackCard from '@/components/card/FeedbackCard'
import ProductCard from '@/components/card/ProductCard'
import CreateFeedbackModal from '@/components/modal/CreateFeedbackModal'
import UpdateFeedbackModal from '@/components/modal/UpdateFeedbackModal'
import { MANAGE_PATHS, PATHS } from '@/routers/path'
import FeedbackService from '@/services/feedback'
import OrderItemService from '@/services/orderItem'
import ProductService from '@/services/product'
import { getCurrentCartAction } from '@/stores/cart/cartAction'
import { formatPrice } from '@/utils/format'

import '../styles/ProductDetail.css'

const { TabPane } = Tabs

const ProductDetail: React.FC = () => {
    const user = useSelector((state: any) => state.auth.user)
    const params = useParams() as any
    const navigate = useNavigate()
    const slug = params?.slug
    const dispatch = useDispatch()
    const [product, setProduct] = React.useState<any>(null)
    const [feedbacks, setFeedbacks] = React.useState<any>([])
    const [relatedProducts, setRelatedProducts] = React.useState<any>([])
    const [selectedColorIndex, setSelectedColorIndex] = React.useState(0)
    const [selectedImageIndex, setSelectedImageIndex] = React.useState(0)
    const [addLoading, setAddLoading] = React.useState(false)
    const [loading, setLoading] = React.useState(false)
    const [feedbackCreateLoading, setFeedbackCreateLoading] =
        React.useState(false)
    const [feedbackUpdateLoading, setFeedbackUpdateLoading] =
        React.useState(false)
    const [myFeedback, setMyFeedback] = React.useState<any>({})
    const [isFeedbackModalCreateOpen, setIsFeedbackModalCreateOpen] =
        React.useState(false)
    const [isFeedbackModalUpdateOpen, setIsFeedbackModalUpdateOpen] =
        React.useState(false)
    const [quantity, setQuantity] = React.useState(1)

    const fetchBySlug = async () => {
        setLoading(true)
        try {
            if (!slug) return
            const response = await ProductService.getById(slug)
            if (response.status === 200 && response.data) {
                setProduct(response.data)
                const res = await ProductService.list({
                    brand: response.data.brand.id,
                    category: response.data.category.id,
                    limit: 4,
                })
                if (res.status === 200) {
                    setRelatedProducts(res.data.results)
                }
            }
        } catch (e) {
            console.error('Fail to fetch product by slug', e)
        } finally {
            setLoading(false)
        }
    }

    const fetchFeedbacks = async () => {
        try {
            if (!slug) return
            const response = await FeedbackService.list({
                product_slug: slug,
            })
            if (response.status === 200 && response.data) {
                setFeedbacks(response.data.results)
            } else {
            }
        } catch (e) {
            console.error('Fail to fetch product by slug', e)
        }
    }

    const checkUserFeedback = async () => {
        try {
            if (!slug && !user) return
            const response = await FeedbackService.list({
                product_slug: slug,
                user: user.id,
            })
            if (
                response.status === 200 &&
                response.data &&
                response.data.count === 1
            ) {
                setMyFeedback(response.data.results[0])
            }
        } catch (e) {
            console.error('Fail to fetch product by slug', e)
        }
    }

    React.useEffect(() => {
        void fetchBySlug()
        void fetchFeedbacks()
        void checkUserFeedback()
    }, [slug])

    if (!product) {
        return (
            <div className="product-detail-page">
                <div className="product-detail-loading">
                    Đang tải sản phẩm...
                </div>
            </div>
        )
    }

    const currentColor = product.colors?.[selectedColorIndex] ?? {
        images: [''],
    }
    const currentImage = currentColor.images?.[selectedImageIndex] ?? ''

    const handleCreateFeedback = async (values: any) => {
        setFeedbackCreateLoading(true)
        try {
            const response = await FeedbackService.create({
                product_id: product.id,
                content: values.content,
                rating: values.rating,
            })
            if (response.status === 201) {
                void fetchBySlug()
                void fetchFeedbacks()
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
                product_id: product.id,
                content: values.content,
                rating: values.rating,
            })
            if (response.status === 200) {
                void fetchBySlug()
                void fetchFeedbacks()
                setMyFeedback(response.data)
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

    const handleAddToCart = async () => {
        setAddLoading(true)
        try {
            if (!user && !user?.id) {
                notification.open({
                    type: 'warning',
                    message: 'Bạn cần đăng nhập để thực hiện tác vụ này',
                    btn: (
                        <Button
                            variant="outlined"
                            onClick={() => navigate(PATHS.AUTH)}
                        >
                            Đăng nhập ngay
                        </Button>
                    ),
                })
                return false
            }
            const res = await OrderItemService.create({
                product_id: product?.id,
                quantity: quantity,
                user_id: user?.id,
                info: product?.colors[selectedColorIndex]
                    ? product?.colors[selectedColorIndex]?.color
                    : '',
            })
            if (res.status === 201) {
                notification.success({
                    message:
                        'Thêm và giỏ hàng thành công. Vui lòng kiểm tra giỏ hàng của bạn.',
                })
                dispatch(getCurrentCartAction())
                return true
            }
        } catch (error) {
            notification.error({
                message: 'Thêm vào giỏ hàng thất bại. Vui lòng thử lại.',
            })
            return false
        } finally {
            setAddLoading(false)
        }
    }

    const handleBuyNow = async () => {
        const ok = await handleAddToCart()
        if (ok && user && user?.id) {
            navigate(MANAGE_PATHS.CART, { replace: true })
        }
    }

    const renderSpecs = (detail: any) => {
        if (!detail) return null
        if (product?.category?.code === 'vot-cau-long') {
            return (
                <div className="product-specs-grid">
                    <div className="spec-row">
                        <div className="spec-label">Trọng lượng</div>
                        <div className="spec-value">
                            {detail.weight || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Độ cứng</div>
                        <div className="spec-value">
                            {detail.stiffness || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Điểm cân bằng</div>
                        <div className="spec-value">
                            {detail.balance_point || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Kích cỡ cán</div>
                        <div className="spec-value">
                            {detail.grip_size || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Chiều dài</div>
                        <div className="spec-value">
                            {detail.length || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Sức căng tối đa</div>
                        <div className="spec-value">
                            {detail.max_tension || '--'}
                        </div>
                    </div>
                </div>
            )
        } else if (product?.category?.code === 'cuoc-dan-vot-cau-long') {
            return (
                <div className="product-specs-grid">
                    <div className="spec-row">
                        <div className="spec-label">Độ dày</div>
                        <div className="spec-value">
                            {detail.diameter || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Chiều dài cuộn</div>
                        <div className="spec-value">
                            {detail.length || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Chất liệu</div>
                        <div className="spec-value">
                            {detail.material || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Sức căng tối đa</div>
                        <div className="spec-value">
                            {detail.max_tension || '--'}
                        </div>
                    </div>
                </div>
            )
        } else if (product?.category?.code === 'qua-cau-long') {
            return (
                <div className="product-specs-grid">
                    <div className="spec-row">
                        <div className="spec-label">Số lượng cầu</div>
                        <div className="spec-value">
                            {detail.max_count || '--'}
                        </div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Tốc độ</div>
                        <div className="spec-value">{detail.speed || '--'}</div>
                    </div>
                    <div className="spec-row">
                        <div className="spec-label">Chất liệu</div>
                        <div className="spec-value">
                            {detail.material || '--'}
                        </div>
                    </div>
                </div>
            )
        }

        return (
            <p style={{ color: '#666' }}>Chưa cập nhật thông tin sản phẩm.</p>
        )
    }

    return (
        <div className="product-detail-page">
            <div className="product-detail-container">
                <Row gutter={24}>
                    <Col xs={24} md={10} lg={12}>
                        <div className="product-gallery">
                            <div className="product-thumbs">
                                {(product.colors || []).map(
                                    (c: any, ci: number) => (
                                        <div
                                            key={ci}
                                            className={`thumb-col ${ci === selectedColorIndex ? 'active' : ''}`}
                                            onClick={() => {
                                                setSelectedColorIndex(ci)
                                                setSelectedImageIndex(0)
                                            }}
                                        >
                                            <img
                                                src={c.images?.[0]}
                                                alt={c.color || 'color'}
                                            />
                                        </div>
                                    )
                                )}
                            </div>
                            <div className="product-main-image">
                                <img
                                    src={currentImage || '/placeholder.svg'}
                                    alt={product.name}
                                />
                            </div>
                            <div className="product-gallery-controls">
                                {(currentColor.images || []).map(
                                    (img: string, idx: number) => (
                                        <div
                                            key={idx}
                                            className={`thumb ${idx === selectedImageIndex ? 'active' : ''}`}
                                            onClick={() =>
                                                setSelectedImageIndex(idx)
                                            }
                                        >
                                            <img
                                                src={img}
                                                alt={`thumb-${idx}`}
                                            />
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </Col>
                    <Col xs={24} md={14} lg={12}>
                        <div className="product-info">
                            <h1 className="product-title">{product.name}</h1>
                            <div className="product-meta">
                                <Space size={16}>
                                    <span className="product-sku">
                                        Mã: {product.code}
                                    </span>
                                    <Tag color="processing">
                                        {product.brand?.name}
                                    </Tag>
                                    <Tag color="default">
                                        {product.category?.name}
                                    </Tag>
                                </Space>
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    marginTop: 8,
                                }}
                            >
                                <Rate
                                    disabled
                                    value={product?.rating?.rate ?? 0}
                                />
                                <span style={{ color: '#666' }}>
                                    ({product?.rating?.total} đánh giá)
                                </span>
                            </div>
                            <div className="product-price-row">
                                <div className="product-price-main">
                                    {formatPrice(product.price)}
                                </div>
                                <div className="product-quantity">
                                    Kho:{' '}
                                    {product?.colors[selectedColorIndex]
                                        ?.quantity ?? 0}
                                </div>
                            </div>
                            {product?.colors[selectedColorIndex]?.sizes && (
                                <div>
                                    Chọn [Size]:
                                    <span>
                                        {product?.colors[
                                            selectedColorIndex
                                        ]?.sizes.map((size: any) => (
                                            <span>{size.size}</span>
                                        ))}
                                    </span>
                                </div>
                            )}
                            <div className="product-actions">
                                <div className="quantity-control">
                                    <InputNumber
                                        size="large"
                                        min={0}
                                        max={
                                            product?.colors[selectedColorIndex]
                                                ?.quantity ?? 0
                                        }
                                        value={quantity}
                                        onChange={(v) =>
                                            setQuantity(Number(v) || 0)
                                        }
                                    />
                                </div>
                                <div className="actions-buttons">
                                    <Button
                                        className="product-add-button"
                                        type="primary"
                                        size="large"
                                        icon={<ShoppingCartOutlined />}
                                        onClick={handleAddToCart}
                                        loading={addLoading}
                                    >
                                        Thêm vào giỏ
                                    </Button>
                                    <Button
                                        onClick={handleBuyNow}
                                        size="large"
                                        style={{ marginLeft: 8 }}
                                    >
                                        Mua ngay
                                    </Button>
                                </div>
                            </div>

                            <div style={{ marginTop: 16 }}>
                                <Space>
                                    <Button
                                        onClick={() => {
                                            navigator.clipboard
                                                .writeText(window.location.href)
                                                .then(() => {
                                                    void message.success(
                                                        'Đã copy link sản phẩm!'
                                                    )
                                                })
                                                .catch(() => {
                                                    void message.error(
                                                        'Không thể copy link sản phẩm!'
                                                    )
                                                })
                                        }}
                                        icon={<ShareAltOutlined />}
                                    >
                                        Chia sẻ
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            if (myFeedback?.id) {
                                                setIsFeedbackModalCreateOpen(
                                                    false
                                                )
                                                setIsFeedbackModalUpdateOpen(
                                                    true
                                                )
                                            } else {
                                                setIsFeedbackModalUpdateOpen(
                                                    false
                                                )
                                                setIsFeedbackModalCreateOpen(
                                                    true
                                                )
                                            }
                                        }}
                                    >
                                        {myFeedback?.id
                                            ? 'Sửa đánh giá'
                                            : 'Viết đánh giá'}
                                    </Button>
                                </Space>
                            </div>
                        </div>
                    </Col>
                </Row>

                <section className="product-details-tabs">
                    <Tabs defaultActiveKey="1" centered>
                        <TabPane tab="Mô tả" key="1">
                            <div className="product-description">
                                {product.detail?.suitable_for ? (
                                    product?.detail?.suitable_for
                                        .split('\n')
                                        .map((c: any) => <p>{c}</p>)
                                ) : (
                                    <p style={{ color: '#666' }}>
                                        Chưa cập nhật mô tả.
                                    </p>
                                )}
                            </div>
                        </TabPane>
                        <TabPane tab="Thông số kỹ thuật" key="2">
                            <div className="product-specs">
                                {renderSpecs(product.detail)}
                            </div>
                        </TabPane>
                        <TabPane tab="Đánh giá" key="3">
                            <div className="product-reviews">
                                {feedbacks && feedbacks.length > 0 ? (
                                    feedbacks.map(
                                        (feedback: any, index: number) => (
                                            <FeedbackCard
                                                feedback={feedback}
                                                key={index}
                                            />
                                        )
                                    )
                                ) : (
                                    <p style={{ color: '#666' }}>
                                        Chưa có đánh giá nào.
                                    </p>
                                )}
                            </div>
                        </TabPane>
                        <TabPane tab="Giao hàng & Đổi trả" key="4">
                            <p style={{ color: '#666' }}>
                                Chính sách giao hàng và đổi trả...
                            </p>
                        </TabPane>
                    </Tabs>
                </section>

                <section className="product-similar">
                    <h3>Sản phẩm liên quan</h3>
                    <Row gutter={[24, 24]}>
                        {relatedProducts &&
                            relatedProducts.map((p: any, idx: any) => (
                                <Col xs={24} sm={12} md={6} key={idx}>
                                    <ProductCard product={p} />
                                </Col>
                            ))}
                    </Row>
                </section>
            </div>
            {loading && (
                <div className="full-page-loading">
                    <Spin
                        fullscreen={true}
                        size="large"
                        tip="Đang tải dữ liệu..."
                    />
                </div>
            )}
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
        </div>
    )
}

export default ProductDetail

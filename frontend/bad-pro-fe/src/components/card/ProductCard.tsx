'use client'

import React, { useState } from 'react'

import { Badge, Button, Card, Image, Tag, notification } from 'antd'

import {
    LeftOutlined,
    RightOutlined,
    ShoppingCartOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { PATHS } from '@/routers/path'
import OrderItemService from '@/services/order'
import { getCurrentCartAction } from '@/stores/cart/cartAction'
import { formatPrice } from '@/utils/format'

export default function ProductCard({ product }: any) {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [selectedColorIndex, setSelectedColorIndex] = useState(0)
    const [selectedImageIndex, setSelectedImageIndex] = useState(0)
    const [addLoading, setAddLoading] = useState(false)
    const user = useSelector((state: any) => state.auth.user)

    const currentColor = product.colors[selectedColorIndex] || { images: [''] }
    const currentImage = currentColor.images[selectedImageIndex]

    const handlePrevImage = () => {
        setSelectedImageIndex((prev) =>
            prev === 0 ? currentColor.images.length - 1 : prev - 1
        )
    }

    const handleNextImage = () => {
        setSelectedImageIndex((prev) =>
            prev === currentColor.images.length - 1 ? 0 : prev + 1
        )
    }

    return (
        <Card
            className="product-card"
            styles={{ body: { padding: 0 } }}
            style={{ overflow: 'hidden', borderRadius: '12px' }}
            hoverable
        >
            <div className="product-image-section">
                <div className="product-image-container">
                    {currentImage && (
                        <Image
                            src={currentImage || '/placeholder.svg'}
                            alt={product.name}
                            className="product-image"
                        />
                    )}
                </div>

                {currentColor.images.length > 1 && (
                    <>
                        <button
                            onClick={handlePrevImage}
                            className="product-nav-button product-nav-prev"
                        >
                            <LeftOutlined />
                        </button>
                        <button
                            onClick={handleNextImage}
                            className="product-nav-button product-nav-next"
                        >
                            <RightOutlined />
                        </button>
                    </>
                )}

                <Badge
                    count="Premium"
                    className="product-badge"
                    style={{
                        backgroundColor: '#ff4d4f',
                        color: 'white',
                        fontSize: '12px',
                        padding: '0 8px',
                        borderRadius: '4px',
                    }}
                />
            </div>

            <div className="product-content">
                <h3
                    className="product-name"
                    onClick={() => navigate(`/product/detail/${product.slug}`)}
                >
                    {product.name}
                </h3>

                <div className="product-price">
                    <p className="price-current">
                        {formatPrice(product.price)}{' '}
                        {product.price === '0' && `(Liên hệ)`}
                    </p>
                    <p className="price-old">
                        <Tag
                            color="processing"
                            onClick={() =>
                                navigate(PATHS.PRODUCT, {
                                    state: {
                                        brand: product.brand.id,
                                    },
                                })
                            }
                        >
                            {product.brand?.name}
                        </Tag>
                        <Tag
                            color="default"
                            onClick={() =>
                                navigate(PATHS.PRODUCT, {
                                    state: {
                                        category: product.category.id,
                                    },
                                })
                            }
                        >
                            {product.category?.name}
                        </Tag>
                    </p>
                </div>

                <Button
                    type="primary"
                    block
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    className="product-add-button"
                    style={{ marginTop: '16px' }}
                    onClick={() => navigate(`/product/detail/${product.slug}`)}
                    loading={addLoading}
                >
                    Thêm Vào Giỏ
                </Button>
            </div>
        </Card>
    )
}

'use client'

import React, { useEffect, useState } from 'react'

import { Button, Card, Col, Row, Statistic } from 'antd'

import {
    BookOutlined,
    PlayCircleOutlined,
    RocketOutlined,
    TrophyOutlined,
} from '@ant-design/icons'

import CategoryCard from '@/components/card/CategoryCard'
import FeedbackCard from '@/components/card/FeedbackCard'
import ProductCard from '@/components/card/ProductCard'
import CategoryService from '@/services/category'
import FeedbackService from '@/services/feedback'
import ProductService from '@/services/product'

import '../styles/Home.css'

const HomePage: React.FC = () => {
    const activities = [
        {
            title: 'Khuyến Mãi Hàng Tuần',
            description: 'Nhận ưu đãi đặc biệt mỗi tuần',
            icon: <PlayCircleOutlined />,
            color: '#20B2AA',
        },
        {
            title: 'Sản Phẩm Mới',
            description: 'Cập nhật sản phẩm mới nhất từ các thương hiệu',
            icon: <BookOutlined />,
            color: '#667eea',
        },
        {
            title: 'Hội Thảo Cầu Lông',
            description: 'Tham gia các hội thảo hướng dẫn kỹ thuật chơi',
            icon: <TrophyOutlined />,
            color: '#764ba2',
        },
        {
            title: 'Tư Vấn Sản Phẩm',
            description: 'Nhận tư vấn chọn sản phẩm phù hợp',
            icon: <RocketOutlined />,
            color: '#ff6b6b',
        },
    ]
    const [categories, setCategories] = useState<any>([])
    const [products, setProducts] = useState<any>([])
    const [feedbacks, setFeedbacks] = useState<any>([])

    const fetchProducts = async () => {
        try {
            const response = await ProductService.list({
                limit: 3,
                ordering: '-rating_count,-avg_rating',
            })
            if (response.status === 200) {
                setProducts(response.data.results)
            }
        } catch (e) {
            console.log(e)
        }
    }

    const fetchFeedbacks = async () => {
        try {
            const response = await FeedbackService.list({
                limit: 3,
                ordering: '-created_at',
            })
            if (response.status === 200) {
                setFeedbacks(response.data.results)
            }
        } catch (e) {
            console.log(e)
        }
    }

    const fetchCategories = async () => {
        try {
            const response = await CategoryService.list({
                ordering: 'created_at',
            })
            if (response.status === 200) {
                setCategories(response.data)
            }
        } catch (e) {
            console.log(e)
        }
    }

    useEffect(() => {
        void fetchCategories()
        void fetchProducts()
        void fetchFeedbacks()
    }, [])

    return (
        <div className="home-page">
            <section className="hero-section">
                <div className="hero-floating-element-1" />
                <div className="hero-floating-element-2" />
                <div className="hero-floating-element-3" />

                <div className="hero-content">
                    <h1 className="hero-title">BadPro - Cầu Lông Chất Lượng</h1>
                    <p className="hero-description">
                        Mua sắm các sản phẩm cầu lông hàng đầu từ các thương
                        hiệu uy tín nhất
                    </p>

                    <Row gutter={18} justify="center" className="hero-buttons">
                        <Col>
                            <Button
                                type="primary"
                                size="large"
                                icon={<PlayCircleOutlined />}
                                className="hero-primary-btn"
                            >
                                Khám Phá Ngay
                            </Button>
                        </Col>
                        <Col>
                            <Button size="large" className="hero-secondary-btn">
                                Xem Tất Cả Sản Phẩm
                            </Button>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="stats-section">
                <div className="stats-background" />
                <div className="stats-content">
                    <Row gutter={[32, 32]} justify="center">
                        <Col xs={12} md={6}>
                            <div className="stats-item">
                                <Statistic
                                    title="Khách Hàng"
                                    value={5000}
                                    suffix="+"
                                    valueStyle={{
                                        color: '#20B2AA',
                                        fontSize: '36px',
                                        fontWeight: 'bold',
                                    }}
                                />
                            </div>
                        </Col>
                        <Col xs={12} md={6}>
                            <div className="stats-item">
                                <Statistic
                                    title="Sản Phẩm"
                                    value={500}
                                    suffix="+"
                                    valueStyle={{
                                        color: '#667eea',
                                        fontSize: '36px',
                                        fontWeight: 'bold',
                                    }}
                                />
                            </div>
                        </Col>
                        <Col xs={12} md={6}>
                            <div className="stats-item">
                                <Statistic
                                    title="Thương Hiệu"
                                    value={50}
                                    suffix="+"
                                    valueStyle={{
                                        color: '#764ba2',
                                        fontSize: '36px',
                                        fontWeight: 'bold',
                                    }}
                                />
                            </div>
                        </Col>
                        <Col xs={12} md={6}>
                            <div className="stats-item">
                                <Statistic
                                    title="Hài Lòng"
                                    value={98}
                                    suffix="%"
                                    valueStyle={{
                                        color: '#ff6b6b',
                                        fontSize: '36px',
                                        fontWeight: 'bold',
                                    }}
                                />
                            </div>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="categories-section">
                <div className="categories-background" />
                <div className="categories-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                marginBottom: '16px',
                                fontSize: '32px',
                                fontWeight: 'bold',
                            }}
                        >
                            Danh Mục Sản Phẩm
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Lựa chọn từ các danh mục sản phẩm đa dạng
                        </p>
                    </div>
                    <Row gutter={[24, 24]} justify="space-between">
                        {categories?.map((category: any) => (
                            <Col xs={12} sm={8} md={6} lg={4} key={category.id}>
                                <CategoryCard category={category} />
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="featured-courses-section">
                <div className="featured-courses-background" />
                <div className="featured-courses-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                marginBottom: '16px',
                                fontSize: '32px',
                                fontWeight: 'bold',
                            }}
                        >
                            Sản Phẩm Nổi Bật
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Khám phá các sản phẩm được yêu thích nhất
                        </p>
                    </div>
                    <Row gutter={[24, 24]}>
                        {products.map((product: any) => (
                            <Col xs={24} md={8} key={product.id}>
                                <ProductCard product={product} />
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="banner-section">
                <div className="banner-floating-1" />
                <div className="banner-floating-2" />
                <div className="banner-floating-3" />
                <div className="banner-floating-4">
                    <PlayCircleOutlined
                        style={{
                            fontSize: '32px',
                            color: 'rgba(255,255,255,0.8)',
                        }}
                    />
                </div>

                <div className="banner-content">
                    <Row align="middle" justify="space-between">
                        <Col xs={24} lg={16}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginBottom: '16px',
                                }}
                            >
                                <div className="banner-icon-container">
                                    <BookOutlined
                                        style={{
                                            fontSize: '28px',
                                            color: 'white',
                                        }}
                                    />
                                </div>
                                <div>
                                    <h2
                                        style={{
                                            color: 'white',
                                            margin: 0,
                                            fontSize: '32px',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        Khuyến Mãi Đặc Biệt
                                    </h2>
                                </div>
                            </div>
                            <p
                                style={{
                                    color: 'rgba(255,255,255,0.9)',
                                    fontSize: '16px',
                                    margin: 0,
                                    maxWidth: '600px',
                                }}
                            >
                                Giảm 20% cho toàn bộ sản phẩm vợt cầu lông khi
                                mua 2 cặp trở lên!
                            </p>
                        </Col>
                        <Col
                            xs={24}
                            lg={8}
                            style={{ textAlign: 'right', marginTop: '20px' }}
                        >
                            <Button
                                type="primary"
                                size="large"
                                className="banner-btn"
                            >
                                MUA NGAY
                            </Button>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="activities-section">
                <div className="activities-background" />
                <div className="activities-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                marginBottom: '16px',
                                fontSize: '32px',
                                fontWeight: 'bold',
                            }}
                        >
                            Hoạt Động & Sự Kiện
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Tham gia các sự kiện và khuyến mãi của ShopVNB
                        </p>
                    </div>
                    <Row gutter={[24, 24]}>
                        {activities.map((activity, index) => (
                            <Col xs={24} sm={12} md={6} key={index}>
                                <Card
                                    className="activity-card"
                                    style={{
                                        height: '100%',
                                        borderRadius: '12px',
                                        border: 'none',
                                    }}
                                >
                                    <div style={{ textAlign: 'center' }}>
                                        <div
                                            style={{
                                                fontSize: '48px',
                                                marginBottom: '16px',
                                                color: activity.color,
                                            }}
                                        >
                                            {activity.icon}
                                        </div>
                                        <h3
                                            style={{
                                                marginBottom: '12px',
                                                fontWeight: 'bold',
                                                fontSize: '18px',
                                            }}
                                        >
                                            {activity.title}
                                        </h3>
                                        <p
                                            style={{
                                                color: '#666',
                                                fontSize: '14px',
                                            }}
                                        >
                                            {activity.description}
                                        </p>
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="reviews-section">
                <div className="reviews-background" />
                <div className="reviews-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                marginBottom: '16px',
                                fontSize: '32px',
                                fontWeight: 'bold',
                            }}
                        >
                            Đánh Giá Từ Khách Hàng
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Phản hồi thực tế từ cộng đồng khách hàng
                        </p>
                    </div>
                    <Row gutter={[24, 24]}>
                        {feedbacks.map((feedback: any) => (
                            <Col xs={24} md={8} key={feedback.id}>
                                <FeedbackCard feedback={feedback} />
                            </Col>
                        ))}
                    </Row>
                    <div style={{ textAlign: 'center', marginTop: '40px' }}>
                        <Button size="large" className="reviews-btn">
                            Xem Thêm Đánh Giá
                        </Button>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="cta-floating-1" />
                <div className="cta-floating-2" />

                <div className="cta-content">
                    <h2
                        style={{
                            color: 'white',
                            marginBottom: '24px',
                            fontSize: '32px',
                            fontWeight: 'bold',
                        }}
                    >
                        Sẵn Sàng Bắt Đầu Mua Sắm?
                    </h2>
                    <p
                        style={{
                            fontSize: '18px',
                            color: 'rgba(255,255,255,0.9)',
                            marginBottom: '40px',
                        }}
                    >
                        Tham gia cùng hàng ngàn khách hàng đang mua sắm tại
                        ShopVNB. Bắt đầu ngay hôm nay!
                    </p>
                    <Row gutter={18} justify="center">
                        <Col>
                            <Button
                                type="primary"
                                size="large"
                                className="cta-primary-btn"
                                style={{ marginBottom: 15 }}
                            >
                                Khám Phá Ngay
                            </Button>
                        </Col>
                        <Col>
                            <Button size="large" className="cta-secondary-btn">
                                Xem Tất Cả Sản Phẩm
                            </Button>
                        </Col>
                    </Row>
                </div>
            </section>
        </div>
    )
}

export default HomePage

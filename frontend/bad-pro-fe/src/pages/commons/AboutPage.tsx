'use client'

import type React from 'react'

import { Button, Card, Col, Row, Timeline } from 'antd'

import {
    CheckCircleOutlined,
    HeartOutlined,
    RocketOutlined,
    TeamOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

import { PATHS } from '@/routers/path'

import '../styles/About.css'

const AboutPage: React.FC = () => {
    const navigate = useNavigate()

    const teamMembers = [
        {
            id: 1,
            name: 'Nguyễn Văn A',
            position: 'Founder & CEO',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
        },
        {
            id: 2,
            name: 'Trần Thị B',
            position: 'Product Manager',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
        },
        {
            id: 3,
            name: 'Lê Minh C',
            position: 'Lead Developer',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
        },
        {
            id: 4,
            name: 'Phạm Thị D',
            position: 'Marketing Manager',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
        },
    ]

    const milestones = [
        {
            year: '2020',
            title: 'Thành Lập BadPro',
            description: 'Bắt đầu hành trình kinh doanh cầu lông với tâm huyết',
        },
        {
            year: '2021',
            title: 'Mở Cửa Hàng Đầu Tiên',
            description:
                'Khai trương chi nhánh tại thành phố với sản phẩm chất lượng cao',
        },
        {
            year: '2022',
            title: 'Mở Rộng Thị Trường',
            description: 'Mở thêm 5 chi nhánh trên toàn quốc',
        },
        {
            year: '2023',
            title: 'Bắt Đầu Bán Online',
            description: 'Khởi động nền tảng thương mại điện tử',
        },
        {
            year: '2024',
            title: 'Phát Triển Ứng Dụng Mobile',
            description: 'Ra mắt ứng dụng mobile BadPro cho iOS và Android',
        },
    ]

    const values = [
        {
            icon: <HeartOutlined />,
            title: 'Chất Lượng',
            description:
                'Luôn ưu tiên chất lượng sản phẩm hàng đầu từ các thương hiệu uy tín',
        },
        {
            icon: <TeamOutlined />,
            title: 'Dịch Vụ Khách Hàng',
            description:
                'Đội ngũ hỗ trợ 24/7 sẵn sàng giải đáp mọi thắc mắc của bạn',
        },
        {
            icon: <RocketOutlined />,
            title: 'Đổi Mới',
            description:
                'Liên tục phát triển công nghệ để nâng cao trải nghiệm',
        },
        {
            icon: <CheckCircleOutlined />,
            title: 'Tin Cậy',
            description:
                'Cam kết giao hàng đúng hẹn, chính sách đổi trả miễn phí',
        },
    ]

    return (
        <div className="about-page">
            <section className="about-hero-section">
                <div className="about-hero-floating-1" />
                <div className="about-hero-floating-2" />

                <div className="about-hero-content">
                    <h1 className="about-hero-title">Về BadPro</h1>
                    <p className="about-hero-description">
                        Chúng tôi là địa chỉ tin cậy cho những người yêu thích
                        cầu lông
                    </p>
                </div>
            </section>

            <section className="about-introduction-section">
                <div className="about-introduction-background" />
                <div className="about-introduction-content">
                    <Row gutter={[40, 40]} align="middle">
                        <Col xs={24} md={12}>
                            <div className="about-introduction-image">
                                <img
                                    src="https://cdn.shopvnb.com/img/1920x640/uploads/slider/yonex-astrox-99_1757731351.webp"
                                    alt="BadPro Team"
                                    style={{
                                        width: '100%',
                                        borderRadius: '12px',
                                        boxShadow:
                                            '0 12px 24px rgba(0,0,0,0.15)',
                                    }}
                                />
                            </div>
                        </Col>
                        <Col xs={24} md={12}>
                            <div className="about-introduction-text">
                                <h2
                                    style={{
                                        fontSize: '32px',
                                        fontWeight: 'bold',
                                        marginBottom: '24px',
                                    }}
                                >
                                    BadPro - Hành Trình Yêu Thích Cầu Lông
                                </h2>
                                <p
                                    style={{
                                        fontSize: '16px',
                                        lineHeight: '1.8',
                                        marginBottom: '16px',
                                        color: '#666',
                                    }}
                                >
                                    BadPro được thành lập với sứ mệnh mang đến
                                    những sản phẩm cầu lông chất lượng cao nhất
                                    cho cộng đồng người chơi cầu lông tại Việt
                                    Nam. Chúng tôi tin rằng mỗi người yêu thích
                                    cầu lông đều xứng đáng được sử dụng những
                                    thiết bị tốt nhất.
                                </p>
                                <p
                                    style={{
                                        fontSize: '16px',
                                        lineHeight: '1.8',
                                        marginBottom: '24px',
                                        color: '#666',
                                    }}
                                >
                                    Với hơn 4 năm kinh nghiệm, chúng tôi đã phục
                                    vụ hàng ngàn khách hàng và trở thành một
                                    trong những cửa hàng cầu lông uy tín nhất
                                    tại Việt Nam.
                                </p>
                                <Button
                                    type="primary"
                                    size="large"
                                    className="about-intro-btn"
                                    onClick={() => navigate(PATHS.PRODUCT)}
                                >
                                    Khám Phá Sản Phẩm
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="about-values-section">
                <div className="about-values-background" />
                <div className="about-values-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                fontSize: '32px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Giá Trị Cốt Lõi
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Những nguyên tắc hướng dẫn mọi quyết định của chúng
                            tôi
                        </p>
                    </div>

                    <Row gutter={[24, 24]}>
                        {values.map((value, index) => (
                            <Col xs={24} sm={12} md={6} key={index}>
                                <Card
                                    className="about-value-card"
                                    style={{
                                        height: '100%',
                                        borderRadius: '12px',
                                        textAlign: 'center',
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: '48px',
                                            marginBottom: '16px',
                                            color: '#667eea',
                                        }}
                                    >
                                        {value.icon}
                                    </div>
                                    <h3
                                        style={{
                                            fontSize: '18px',
                                            fontWeight: 'bold',
                                            marginBottom: '12px',
                                        }}
                                    >
                                        {value.title}
                                    </h3>
                                    <p
                                        style={{
                                            color: '#666',
                                            fontSize: '14px',
                                        }}
                                    >
                                        {value.description}
                                    </p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="about-timeline-section">
                <div className="about-timeline-background" />
                <div className="about-timeline-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                fontSize: '32px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Lộ Trình Phát Triển
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Những mốc quan trọng trong hành trình của BadPro
                        </p>
                    </div>

                    <Timeline
                        items={milestones.map((milestone) => ({
                            children: (
                                <div className="about-timeline-item">
                                    <h4
                                        style={{
                                            fontWeight: 'bold',
                                            fontSize: '18px',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        {milestone.title}
                                    </h4>
                                    <p
                                        style={{
                                            color: '#666',
                                            marginBottom: '4px',
                                        }}
                                    >
                                        {milestone.description}
                                    </p>
                                    <span
                                        style={{
                                            color: '#999',
                                            fontSize: '14px',
                                        }}
                                    >
                                        {milestone.year}
                                    </span>
                                </div>
                            ),
                        }))}
                    />
                </div>
            </section>

            <section className="about-team-section">
                <div className="about-team-background" />
                <div className="about-team-content">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2
                            style={{
                                fontSize: '32px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Đội Ngũ Của Chúng Tôi
                        </h2>
                        <p style={{ fontSize: '18px', color: '#666' }}>
                            Những con người tài năng đằng sau BadPro
                        </p>
                    </div>

                    <Row gutter={[24, 24]}>
                        {teamMembers.map((member) => (
                            <Col xs={24} sm={12} md={6} key={member.id}>
                                <Card
                                    className="about-team-card"
                                    style={{
                                        height: '100%',
                                        borderRadius: '12px',
                                    }}
                                >
                                    <div style={{ textAlign: 'center' }}>
                                        <img
                                            src={member.avatar}
                                            alt={member.name}
                                            style={{
                                                width: '100px',
                                                height: '100px',
                                                borderRadius: '50%',
                                                marginBottom: '16px',
                                            }}
                                        />
                                        <h4
                                            style={{
                                                fontSize: '18px',
                                                fontWeight: 'bold',
                                                marginBottom: '8px',
                                            }}
                                        >
                                            {member.name}
                                        </h4>
                                        <p
                                            style={{
                                                color: '#667eea',
                                                fontWeight: '600',
                                                fontSize: '14px',
                                            }}
                                        >
                                            {member.position}
                                        </p>
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="about-cta-section">
                <div className="about-cta-floating-1" />
                <div className="about-cta-floating-2" />

                <div className="about-cta-content">
                    <h2
                        style={{
                            color: 'white',
                            marginBottom: '24px',
                            fontSize: '32px',
                            fontWeight: 'bold',
                        }}
                    >
                        Tham Gia Cộng Đồng BadPro
                    </h2>
                    <p
                        style={{
                            fontSize: '18px',
                            color: 'rgba(255,255,255,0.9)',
                            marginBottom: '40px',
                        }}
                    >
                        Hãy trở thành một phần của gia đình BadPro và cảm nhận
                        sự khác biệt
                    </p>
                    <Row gutter={18} justify="center">
                        <Col>
                            <Button
                                type="primary"
                                size="large"
                                className="about-cta-primary-btn"
                                onClick={() => navigate(PATHS.PRODUCT)}
                            >
                                Khám Phá Ngay
                            </Button>
                        </Col>
                        <Col>
                            <Button
                                size="large"
                                className="about-cta-secondary-btn"
                                onClick={() => navigate(PATHS.CONTACT)}
                            >
                                Liên Hệ Chúng Tôi
                            </Button>
                        </Col>
                    </Row>
                </div>
            </section>
        </div>
    )
}

export default AboutPage

import type React from 'react'

import { Col, Layout, Row } from 'antd'

import { Link } from 'react-router-dom'

import { COMMON_INFORMATION } from '@/constants/infomation'

const { Footer } = Layout

const FooterComponent = () => {
    return (
        <Footer className="footer-section">
            <div className="footer-content">
                <Row gutter={[48, 48]}>
                    <Col xs={24} md={6}>
                        <h4
                            style={{
                                fontSize: '18px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            ShopVNB
                        </h4>
                        <p style={{ fontSize: '14px' }}>
                            Cầu lông chất lượng cho mọi cấp độ
                        </p>
                    </Col>
                    <Col xs={24} md={6}>
                        <h4
                            style={{
                                fontSize: '18px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Về Chúng Tôi
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '8px' }}>
                                <Link to="#" style={{ textDecoration: 'none' }}>
                                    Giới Thiệu
                                </Link>
                            </li>
                            <li style={{ marginBottom: '8px' }}>
                                <Link to="#" style={{ textDecoration: 'none' }}>
                                    Tin Tức
                                </Link>
                            </li>
                        </ul>
                    </Col>
                    <Col xs={24} md={6}>
                        <h4
                            style={{
                                fontSize: '18px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Hỗ Trợ
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '8px' }}>
                                <Link to="#" style={{ textDecoration: 'none' }}>
                                    Liên Hệ
                                </Link>
                            </li>
                            <li style={{ marginBottom: '8px' }}>
                                <Link to="#" style={{ textDecoration: 'none' }}>
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </Col>
                    <Col xs={24} md={6}>
                        <h4
                            style={{
                                fontSize: '18px',
                                fontWeight: 'bold',
                                marginBottom: '16px',
                            }}
                        >
                            Liên Hệ
                        </h4>
                        <p style={{ fontSize: '14px', marginBottom: '8px' }}>
                            Hotline: {COMMON_INFORMATION.PHONE_NUMBER}
                        </p>
                        <p style={{ fontSize: '14px' }}>
                            Email: {COMMON_INFORMATION.EMAIL}
                        </p>
                    </Col>
                </Row>

                <div
                    style={{
                        borderTop: '1px solid #333',
                        paddingTop: '24px',
                        marginTop: '48px',
                        textAlign: 'center',
                    }}
                >
                    <p>&copy; 2025 BadPro. Tất cả quyền được bảo lưu.</p>
                </div>
            </div>
        </Footer>
    )
}

export default FooterComponent

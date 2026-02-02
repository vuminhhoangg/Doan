'use client'

import React, { useEffect, useState } from 'react'

import { Button, Card, Col, Form, Input, Row, notification } from 'antd'

import {
    EnvironmentOutlined,
    MailOutlined,
    PhoneOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { COMMON_INFORMATION } from '@/constants/infomation'
import ContactService from '@/services/contact'

import '../styles/Contact.css'

const ContactPage: React.FC = () => {
    const [form] = Form.useForm()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const user = useSelector((state: any) => state.auth.user)

    useEffect(() => {
        if (user) {
            form.resetFields()
            form.setFieldsValue({
                ...user,
            })
        }
    }, [user, form])

    const contactInfo = [
        {
            id: 1,
            icon: <EnvironmentOutlined />,
            title: 'Địa Chỉ',
            content: '123 Đường Cầu Lông, Hà Nội, Việt Nam',
            color: '#667eea',
        },
        {
            id: 2,
            icon: <PhoneOutlined />,
            title: 'Điện Thoại',
            content: COMMON_INFORMATION.PHONE_NUMBER,
            color: '#20B2AA',
        },
        {
            id: 3,
            icon: <MailOutlined />,
            title: 'Email',
            content: COMMON_INFORMATION.EMAIL,
            color: '#764ba2',
        },
    ]

    const offices = [
        {
            id: 1,
            name: 'Chi Nhánh Hà Nội',
            address: '123 Đường Cầu Lông, Quận Hoàn Kiếm, Hà Nội',
            phone: COMMON_INFORMATION.PHONE_NUMBER,
        },
        {
            id: 2,
            name: 'Chi Nhánh TP HCM',
            address: '456 Đường Badminton, Quận 1, TP HCM',
            phone: COMMON_INFORMATION.PHONE_NUMBER,
        },
        {
            id: 3,
            name: 'Chi Nhánh Đà Nẵng',
            address: '789 Đường Thể Thao, Quận Hải Châu, Đà Nẵng',
            phone: COMMON_INFORMATION.PHONE_NUMBER,
        },
    ]

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const response = await ContactService.create({
                fullname: values.fullname,
                email: values.email,
                phone: values.phone,
                title: values.title,
                content: values.content,
            })
            if (response.status === 201) {
                notification.success({
                    message: 'Gửi thông điệp thành công!',
                })
            }
        } catch (e) {
            notification.error({
                message: 'Gửi thông điệp thất bại!',
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="contact-page">
            <section className="contact-hero-section">
                <div className="contact-hero-floating-1" />
                <div className="contact-hero-floating-2" />

                <div className="contact-hero-content">
                    <h1 className="contact-hero-title">
                        Liên Hệ Với Chúng Tôi
                    </h1>
                    <p className="contact-hero-description">
                        Chúng tôi rất vui nhận được phản hồi từ bạn
                    </p>
                </div>
            </section>

            <section className="contact-info-section">
                <div className="contact-info-background" />
                <div className="contact-info-content">
                    <Row gutter={[24, 24]}>
                        {contactInfo.map((info) => (
                            <Col xs={24} md={8} key={info.id}>
                                <Card
                                    className="contact-info-card"
                                    style={{
                                        height: '100%',
                                        borderRadius: '12px',
                                    }}
                                >
                                    <div style={{ textAlign: 'center' }}>
                                        <div
                                            style={{
                                                fontSize: '48px',
                                                marginBottom: '16px',
                                                color: info.color,
                                            }}
                                        >
                                            {info.icon}
                                        </div>
                                        <h3
                                            style={{
                                                fontSize: '18px',
                                                fontWeight: 'bold',
                                                marginBottom: '12px',
                                            }}
                                        >
                                            {info.title}
                                        </h3>
                                        <p
                                            style={{
                                                color: '#666',
                                                fontSize: '14px',
                                            }}
                                        >
                                            {info.content}
                                        </p>
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </div>
            </section>

            <section className="contact-form-section">
                <div className="contact-form-background" />
                <div className="contact-form-content">
                    <Row gutter={[40, 40]}>
                        <Col xs={24} md={12}>
                            <div>
                                <h2
                                    style={{
                                        fontSize: '32px',
                                        fontWeight: 'bold',
                                        marginBottom: '24px',
                                    }}
                                >
                                    Gửi Cho Chúng Tôi Thông Điệp
                                </h2>
                                <p
                                    style={{
                                        fontSize: '16px',
                                        color: '#666',
                                        marginBottom: '40px',
                                        lineHeight: '1.8',
                                    }}
                                >
                                    Hãy điền vào mẫu dưới đây để gửi yêu cầu của
                                    bạn. Chúng tôi sẽ phản hồi trong vòng 24 giờ
                                    trong ngày làm việc.
                                </p>

                                <Form
                                    layout="vertical"
                                    onFinish={handleSubmit}
                                    form={form}
                                >
                                    <Form.Item
                                        label="Họ và Tên"
                                        name="fullname"
                                        rules={[
                                            {
                                                required: true,
                                                message:
                                                    'Vui lòng nhập họ và tên',
                                            },
                                        ]}
                                    >
                                        <Input
                                            disabled={!!user.fullname}
                                            placeholder="Nhập họ và tên"
                                            size="large"
                                            allowClear
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label="Email"
                                        name="email"
                                        rules={[
                                            {
                                                required: true,
                                                message: 'Vui lòng nhập email',
                                            },
                                            {
                                                type: 'email',
                                                message: 'Email không hợp lệ',
                                            },
                                        ]}
                                    >
                                        <Input
                                            disabled={!!user.email}
                                            placeholder="Nhập email của bạn"
                                            size="large"
                                            allowClear
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label="Điện Thoại"
                                        name="phone"
                                        rules={[
                                            {
                                                required: true,
                                                message:
                                                    'Vui lòng nhập số điện thoại',
                                            },
                                        ]}
                                    >
                                        <Input
                                            disabled={!!user.phone}
                                            placeholder="Nhập số điện thoại"
                                            size="large"
                                            allowClear
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label="Tiêu Đề"
                                        name="title"
                                        rules={[
                                            {
                                                required: true,
                                                message:
                                                    'Vui lòng nhập tiêu đề',
                                            },
                                        ]}
                                    >
                                        <Input
                                            placeholder="Nhập tiêu đề"
                                            size="large"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        label="Nội Dung"
                                        name="content"
                                        rules={[
                                            {
                                                required: true,
                                                message:
                                                    'Vui lòng nhập nội dung',
                                            },
                                        ]}
                                    >
                                        <Input.TextArea
                                            placeholder="Nhập nội dung tin nhắn của bạn"
                                            rows={6}
                                        />
                                    </Form.Item>

                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            size="large"
                                            className="contact-submit-btn"
                                            loading={loading}
                                        >
                                            Gửi Thông Điệp
                                        </Button>
                                    </Form.Item>
                                </Form>
                            </div>
                        </Col>

                        <Col xs={24} md={12}>
                            <div style={{ marginTop: '40px' }}>
                                <h2
                                    style={{
                                        fontSize: '32px',
                                        fontWeight: 'bold',
                                        marginBottom: '24px',
                                    }}
                                >
                                    Các Chi Nhánh BadPro
                                </h2>
                                <Row gutter={[16, 16]}>
                                    {offices.map((office) => (
                                        <Col xs={24} key={office.id}>
                                            <Card
                                                className="contact-office-card"
                                                style={{ borderRadius: '12px' }}
                                            >
                                                <h4
                                                    style={{
                                                        fontSize: '18px',
                                                        fontWeight: 'bold',
                                                        marginBottom: '12px',
                                                    }}
                                                >
                                                    {office.name}
                                                </h4>
                                                <p
                                                    style={{
                                                        color: '#666',
                                                        marginBottom: '8px',
                                                    }}
                                                >
                                                    <EnvironmentOutlined
                                                        style={{
                                                            marginRight: '8px',
                                                            color: '#667eea',
                                                        }}
                                                    />
                                                    {office.address}
                                                </p>
                                                <p
                                                    style={{
                                                        color: '#666',
                                                        marginBottom: 0,
                                                    }}
                                                >
                                                    <PhoneOutlined
                                                        style={{
                                                            marginRight: '8px',
                                                            color: '#667eea',
                                                        }}
                                                    />
                                                    {office.phone}
                                                </p>
                                            </Card>
                                        </Col>
                                    ))}
                                </Row>
                            </div>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="contact-map-section">
                <div className="contact-map-background" />
                <div className="contact-map-content">
                    <h2
                        style={{
                            fontSize: '32px',
                            fontWeight: 'bold',
                            marginBottom: '40px',
                            textAlign: 'center',
                        }}
                    >
                        Tìm Thấy Chúng Tôi Trên Bản Đồ
                    </h2>

                    <div
                        style={{
                            width: '100%',
                            height: '400px',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                        }}
                    >
                        <iframe
                            width="100%"
                            height="100%"
                            style={{ border: 'none' }}
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3723.8920419071637!2d105.84121357520349!3d21.028528479999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab9c7f3f1f1f%3A0x1f1f1f1f1f1f1f1f!2sBa%20%C4%90%C3%ACnh%20District%2C%20Ha%20Noi!5e0!3m2!1sen!2s!4v1234567890"
                            allowFullScreen={true}
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>
            </section>

            <section className="contact-cta-section">
                <div className="contact-cta-floating-1" />
                <div className="contact-cta-floating-2" />

                <div className="contact-cta-content">
                    <h2
                        style={{
                            color: 'white',
                            marginBottom: '24px',
                            fontSize: '32px',
                            fontWeight: 'bold',
                        }}
                    >
                        Có Câu Hỏi?
                    </h2>
                    <p
                        style={{
                            fontSize: '18px',
                            color: 'rgba(255,255,255,0.9)',
                            marginBottom: '40px',
                        }}
                    >
                        Hãy liên hệ với đội hỗ trợ của chúng tôi. Chúng tôi luôn
                        sẵn sàng giúp!
                    </p>
                    <Button
                        type="primary"
                        size="large"
                        className="contact-cta-btn"
                        onClick={() =>
                            navigate(`mailto:${COMMON_INFORMATION.EMAIL}`)
                        }
                    >
                        Gửi Email
                    </Button>
                </div>
            </section>
        </div>
    )
}

export default ContactPage

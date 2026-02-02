import { useEffect, useState } from 'react'

import { Button, Card, Flex, Form, Input, Typography, notification } from 'antd'

import { useLocation, useNavigate } from 'react-router-dom'

import { PATHS } from '@/routers/path'
import AuthService from '@/services/auth'

const { Title } = Typography

const ConfirmRegistrationPage = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const userEmail = location?.state?.email || ''
    const [loading, setLoading] = useState(false)
    const [resendLoading, setResendLoading] = useState(false)

    const handleSubmit = async (values: any) => {
        setLoading(true)
        try {
            const res: any = await AuthService.confirmRegistration({
                email: userEmail,
                otp_token: values.otp,
            })
            if (res.status === 200) {
                notification.open({
                    type: 'success',
                    message: 'Xác thực thành công',
                    description: 'Đang quay trở về trang đăng nhập',
                })
                setTimeout(() => {
                    navigate(PATHS.AUTH)
                }, 1000)
            } else {
                notification.open({
                    type: 'warning',
                    message: res.message,
                    btn: (
                        <Button href={PATHS.HOME} variant="outlined">
                            Quay về trang chủ
                        </Button>
                    ),
                })
            }
        } catch (err) {
            notification.open({
                type: 'error',
                message: 'Xác thực email thất bại',
                btn: (
                    <Button href={PATHS.HOME} variant="outlined">
                        Quay về trang chủ
                    </Button>
                ),
            })
        } finally {
            setLoading(false)
        }
    }

    const resendCode = async () => {
        setResendLoading(true)
        try {
            const response: any = await AuthService.sendOtp({
                email: userEmail,
                otp_for: 'REGISTER',
            })
            if (response.status === 200) {
                notification.success({
                    message: 'Gửi lại mã thành công',
                    description: 'Vui lòng kiểm tra trong hộp thư của bạn.',
                    btn: (
                        <Button href={`mailto:${userEmail}`}>
                            Kiểm tra ngay!
                        </Button>
                    ),
                })
                setResendLoading(false)
            }
        } catch (e) {
            notification.error({
                message: 'Gửi lại mã không thành công',
                description: 'Vui lòng thử lại trong ít phút.',
            })
        } finally {
            setResendLoading(false)
        }
    }

    return (
        <Flex justify="center" align="center" style={{ padding: 20 }}>
            <Card
                style={{
                    width: '100%',
                    maxWidth: '600px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    border: 'none',
                }}
            >
                <Flex vertical gap={24} align="center">
                    <Flex
                        justify="center"
                        align="center"
                        gap={4}
                        style={{
                            flexDirection: 'column',
                        }}
                    >
                        <Title level={3}>Xác thực Email</Title>
                    </Flex>

                    <Form onFinish={handleSubmit} style={{ width: '100%' }}>
                        <Form.Item
                            name="otp"
                            rules={[
                                { required: true, message: 'Vui lòng mã OTP' },
                            ]}
                        >
                            <Input
                                placeholder="Nhập OTP"
                                size="large"
                                maxLength={6}
                            />
                        </Form.Item>
                        <Form.Item>
                            <div style={{ display: 'flex' }}>
                                <Button
                                    onClick={() => resendCode()}
                                    loading={resendLoading}
                                    style={{ width: '48%' }}
                                    type="default"
                                    size="large"
                                >
                                    Gửi lại mã
                                </Button>
                                <div style={{ flexGrow: 1 }}></div>
                                <Button
                                    style={{ width: '48%' }}
                                    type="primary"
                                    htmlType="submit"
                                    size="large"
                                    loading={loading}
                                >
                                    Xác nhận
                                </Button>
                            </div>
                        </Form.Item>
                    </Form>
                </Flex>
            </Card>
        </Flex>
    )
}

export default ConfirmRegistrationPage

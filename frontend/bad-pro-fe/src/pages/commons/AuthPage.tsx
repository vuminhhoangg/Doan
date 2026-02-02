'use client'

import React, { useEffect, useState } from 'react'

import {
    Button,
    Card,
    Checkbox,
    Col,
    Form,
    Input,
    Row,
    Tabs,
    Typography,
    notification,
} from 'antd'

import {
    LockOutlined,
    MailOutlined,
    PhoneOutlined,
    UserOutlined,
} from '@ant-design/icons'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import { useWindowSize } from '@/hooks/useWindowSize'
import { RegisterDto } from '@/interfaces/auth/auth.interface'
import { PATHS } from '@/routers/path'
import AuthService from '@/services/auth'
import { getCurrentUserAction, loginAction } from '@/stores/auth/authAction'
import { logout } from '@/stores/auth/authSlice'

const { Text, Link } = Typography

const AuthPage = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('login')
    const [loginForm] = Form.useForm()
    const [registerForm] = Form.useForm()
    const [loginLoading, setLoginLoading] = useState(false)
    const [registerLoading, setRegisterLoading] = useState(false)
    const { innerWidth, innerHeight } = useWindowSize()

    useEffect(() => {
        loginForm.resetFields()
        registerForm.resetFields()
    }, [activeTab, loginForm, registerForm])

    const onLoginFinish = async (values: any) => {
        setLoginLoading(true)
        setRegisterLoading(false)
        try {
            const loginResponse: any = await dispatch(
                loginAction({ email: values.email, password: values.password })
            )
            if (
                loginResponse.payload &&
                loginResponse.type === 'login//fulfilled'
            ) {
                const userResponse: any = await dispatch(getCurrentUserAction())
                const user = userResponse.payload
                if (user) {
                    notification.success({
                        message: 'Đăng nhập thành công!',
                        description: 'Chào mừng bạn quay trở lại',
                    })
                    navigate(PATHS.HOME)
                }
            } else {
                const message = loginResponse.payload?.errors
                    ?.map((e: any) => e?.detail)
                    .join('\n')
                notification.open({
                    type: message.includes(
                        'Tài khoản của bạn chưa được kích hoạt.'
                    )
                        ? 'warning'
                        : 'error',
                    message: 'Đăng nhập thất bại!',
                    description: message,
                    btn: message.includes(
                        'Tài khoản của bạn chưa được kích hoạt.'
                    ) && (
                        <Button
                            type="primary"
                            size="small"
                            onClick={() =>
                                navigate(PATHS.REGISTER_CONFIRM, {
                                    state: {
                                        email: values.email,
                                    },
                                })
                            }
                        >
                            Xác thực ngay!
                        </Button>
                    ),
                })
            }
        } catch (e: any) {
            console.error(e)
            notification.error({
                message: 'Đăng nhập thất bại!',
                description: e.message,
            })
        } finally {
            setLoginLoading(false)
            setRegisterLoading(false)
        }
    }

    const onRegisterFinish = async (values: any) => {
        setRegisterLoading(true)
        setLoginLoading(false)
        try {
            const response: any = await AuthService.register({
                fullname: values.fullname,
                email: values.email,
                password: values.password,
                phone: values.phone,
            })
            if (response.status === 200) {
                notification.success({
                    message: 'Đăng ký thành công!',
                    description: response.data.message,
                })
                registerForm.resetFields()
                navigate(PATHS.REGISTER_CONFIRM, {
                    state: {
                        email: values.email,
                    },
                })
            }
        } catch (e: any) {
            notification.error({
                message: 'Đăng ký thất bại!',
                description: e.response?.data?.errors
                    ?.map((e: any) => e?.detail)
                    .join('\n'),
            })
        } finally {
            setRegisterLoading(false)
            setLoginLoading(false)
        }
    }

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: innerWidth < 480 ? '20px 0' : '20px',
            }}
        >
            <Card
                style={{
                    width: '100%',
                    maxWidth: '400px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    border: 'none',
                }}
                styles={{
                    body: {
                        padding: innerWidth < 480 ? '20px 15px' : '40px 32px',
                    },
                }}
            >
                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    centered
                    style={{ marginBottom: '32px' }}
                    items={[
                        {
                            key: 'login',
                            label: (
                                <span
                                    style={{
                                        fontSize: '16px',
                                        fontWeight:
                                            activeTab === 'login'
                                                ? '600'
                                                : '400',
                                        padding: '8px 24px',
                                    }}
                                >
                                    Đăng nhập
                                </span>
                            ),
                        },
                        {
                            key: 'register',
                            label: (
                                <span
                                    style={{
                                        fontSize: '16px',
                                        fontWeight:
                                            activeTab === 'register'
                                                ? '600'
                                                : '400',
                                        padding: '8px 24px',
                                    }}
                                >
                                    Đăng ký
                                </span>
                            ),
                        },
                    ]}
                />

                {activeTab === 'login' ? (
                    <Form
                        form={loginForm}
                        name="login"
                        onFinish={onLoginFinish}
                        layout="vertical"
                        size="large"
                    >
                        <Form.Item
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập email!',
                                },
                                {
                                    type: 'email',
                                    message: 'Email không hợp lệ!',
                                },
                            ]}
                        >
                            <Input
                                prefix={
                                    <MailOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Email"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập mật khẩu!',
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={
                                    <LockOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Mật khẩu"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Row
                            justify="space-between"
                            align="middle"
                            style={{ marginBottom: '24px' }}
                        >
                            <Col>
                                <Form.Item
                                    name="remember"
                                    valuePropName="checked"
                                    style={{ margin: 0 }}
                                >
                                    <Checkbox>
                                        <Text
                                            style={{
                                                color: '#666',
                                                fontSize: '14px',
                                            }}
                                        >
                                            Ghi nhớ đăng nhập
                                        </Text>
                                    </Checkbox>
                                </Form.Item>
                            </Col>
                            <Col>
                                <Link
                                    href={PATHS.FORGOT_PASSWORD}
                                    style={{
                                        color: '#1976d2',
                                        fontSize: '14px',
                                    }}
                                >
                                    Quên mật khẩu?
                                </Link>
                            </Col>
                        </Row>

                        <Form.Item>
                            <Button
                                loading={loginLoading}
                                type="primary"
                                htmlType="submit"
                                block
                                style={{
                                    height: '48px',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    background:
                                        'linear-gradient(135deg, #4285f4 0%, #1976d2 100%)',
                                    border: 'none',
                                    boxShadow:
                                        '0 4px 12px rgba(25, 118, 210, 0.3)',
                                }}
                            >
                                ĐĂNG NHẬP
                            </Button>
                        </Form.Item>
                    </Form>
                ) : (
                    <Form
                        form={registerForm}
                        name="register"
                        onFinish={onRegisterFinish}
                        layout="vertical"
                        size="large"
                    >
                        <Form.Item
                            name="fullname"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập họ và tên!',
                                },
                            ]}
                        >
                            <Input
                                prefix={
                                    <UserOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Họ và tên"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập email!',
                                },
                                {
                                    type: 'email',
                                    message: 'Email không hợp lệ!',
                                },
                            ]}
                        >
                            <Input
                                prefix={
                                    <MailOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Email"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="phone"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập số điện thoại!',
                                },
                                {
                                    pattern:
                                        /^(?:\+84|0)(?:3[2-9]|5[6|8|9]|7[0|6-9]|8[1-9]|9[0-9])[0-9]{7}$/,
                                    message: 'Số điện thoại không hợp lệ!',
                                },
                            ]}
                        >
                            <Input
                                prefix={
                                    <PhoneOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Số điện thoại"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập mật khẩu!',
                                },
                                {
                                    min: 6,
                                    message:
                                        'Mật khẩu phải có ít nhất 6 ký tự!',
                                },
                            ]}
                        >
                            <Input.Password
                                prefix={
                                    <LockOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Mật khẩu"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="confirmPassword"
                            dependencies={['password']}
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng xác nhận mật khẩu!',
                                },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (
                                            !value ||
                                            getFieldValue('password') === value
                                        ) {
                                            return Promise.resolve()
                                        }
                                        return Promise.reject(
                                            new Error(
                                                'Mật khẩu xác nhận không khớp!'
                                            )
                                        )
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                prefix={
                                    <LockOutlined
                                        style={{ color: '#bfbfbf' }}
                                    />
                                }
                                allowClear
                                placeholder="Xác nhận mật khẩu"
                                style={{
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    backgroundColor: '#f8f9fa',
                                    border: '1px solid #e9ecef',
                                }}
                            />
                        </Form.Item>

                        <Form.Item
                            name="agree"
                            valuePropName="checked"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng đồng ý với điều khoản!',
                                },
                            ]}
                            style={{ marginBottom: '24px' }}
                        >
                            <Checkbox>
                                <Text
                                    style={{ color: '#666', fontSize: '14px' }}
                                >
                                    Tôi đồng ý với{' '}
                                    <Link href="#" style={{ color: '#1976d2' }}>
                                        Điều khoản sử dụng
                                    </Link>{' '}
                                    và{' '}
                                    <Link href="#" style={{ color: '#1976d2' }}>
                                        Chính sách bảo mật
                                    </Link>
                                </Text>
                            </Checkbox>
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                block
                                loading={registerLoading}
                                style={{
                                    height: '48px',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    background:
                                        'linear-gradient(135deg, #4285f4 0%, #1976d2 100%)',
                                    border: 'none',
                                    boxShadow:
                                        '0 4px 12px rgba(25, 118, 210, 0.3)',
                                }}
                            >
                                ĐĂNG KÝ
                            </Button>
                        </Form.Item>
                    </Form>
                )}

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <Text style={{ color: '#666', fontSize: '14px' }}>
                        {activeTab === 'login'
                            ? 'Chưa có tài khoản? '
                            : 'Đã có tài khoản? '}
                        <Link
                            onClick={() =>
                                setActiveTab(
                                    activeTab === 'login' ? 'register' : 'login'
                                )
                            }
                            style={{ color: '#1976d2', fontWeight: '500' }}
                        >
                            {activeTab === 'login'
                                ? 'Đăng ký ngay'
                                : 'Đăng nhập ngay'}
                        </Link>
                    </Text>
                </div>
            </Card>
        </div>
    )
}

export default AuthPage

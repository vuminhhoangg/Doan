import React, { useState } from 'react'

import { Button, Form, Input, Modal, Steps, notification } from 'antd'

import { useDispatch } from 'react-redux'

import UserService from '@/services/user'
import { getCurrentUserAction } from '@/stores/auth/authAction'

const ChangeEmailModal = ({ visible, onClose, loading }: any) => {
    const [form] = Form.useForm()
    const [otpForm] = Form.useForm()
    const dispatch = useDispatch()
    const [step, setStep] = useState(0)
    const [email, setEmail] = useState('')

    const handleCancel = () => {
        onClose()
        form.resetFields()
        otpForm.resetFields()
        setStep(0)
    }

    const handleSubmitEmail = async (values: any) => {
        try {
            const res = await UserService.changeEmail(values)
            if (res.status === 200) {
                notification.success({
                    message: 'Vui lòng kiểm tra email để lấy mã OTP.',
                })
                setEmail(values.new_email)
                setStep(1)
            }
        } catch (error: any) {
            notification.error({
                message: 'Đã xảy ra lỗi!',
                description: error.response?.data?.errors
                    ?.map((e: any) => e?.detail)
                    .join('\n'),
            })
        }
    }

    const handleSubmitOtp = async (values: any) => {
        try {
            const res = await UserService.changeEmailConfirm({
                otp: values.otp,
            })
            if (res.status === 200) {
                notification.success({
                    message: 'Xác thực email thành công!',
                })
                dispatch(getCurrentUserAction())
                handleCancel()
            }
        } catch (e) {
            notification.error({ message: 'Mã OTP không hợp lệ!' })
        }
    }

    return (
        <Modal
            title="Thay đổi Email"
            open={visible}
            onCancel={handleCancel}
            width={'35%'}
            centered
            footer={null}
        >
            <Steps
                current={step}
                items={[{ title: 'Nhập Email' }, { title: 'Xác thực OTP' }]}
                style={{ marginBottom: 24 }}
            />
            {step === 0 && (
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmitEmail}
                >
                    <Form.Item
                        label="Email mới"
                        name="new_email"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập email mới',
                            },
                            { type: 'email', message: 'Email không hợp lệ' },
                        ]}
                    >
                        <Input allowClear placeholder="Nhập email mới" />
                    </Form.Item>

                    <Form.Item>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <Button onClick={handleCancel}>Hủy</Button>
                            <Button
                                style={{ marginLeft: 10 }}
                                type="primary"
                                loading={loading}
                                onClick={() => form.submit()}
                            >
                                Gửi OTP
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            )}
            {step === 1 && (
                <Form
                    form={otpForm}
                    layout="vertical"
                    onFinish={handleSubmitOtp}
                >
                    <Form.Item label="Email">
                        <Input value={email} disabled />
                    </Form.Item>

                    <Form.Item
                        label="Mã OTP"
                        name="otp"
                        rules={[
                            {
                                required: true,
                                message: 'Nhập mã OTP gửi về email',
                            },
                        ]}
                    >
                        <Input placeholder="Nhập OTP" maxLength={6} />
                    </Form.Item>

                    <Form.Item>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <Button onClick={() => setStep(0)}>Quay lại</Button>
                            <Button
                                style={{ marginLeft: 10 }}
                                type="primary"
                                loading={loading}
                                onClick={() => otpForm.submit()}
                            >
                                Xác thực
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            )}
        </Modal>
    )
}

export default ChangeEmailModal

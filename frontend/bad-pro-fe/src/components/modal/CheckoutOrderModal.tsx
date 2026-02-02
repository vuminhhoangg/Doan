import React, { useState } from 'react'

import { Button, Form, Input, Modal, Select, Steps, Table } from 'antd'

import { PAYMENT_METHOD } from '@/constants/payment'
import { formatPrice } from '@/utils/format'

const { TextArea } = Input

const CheckoutOrderModal = ({
    visible,
    onClose,
    onSubmit,
    loading,
    orderItems,
}: any) => {
    const [form] = Form.useForm()
    const [step, setStep] = useState(0)
    const [formValues, setFormValues] = useState<any>({})

    const handleCancel = () => {
        onClose()
        form.resetFields()
        setStep(0)
        setFormValues({})
    }

    const handleNextStep = (values: any) => {
        setFormValues(values)
        setStep(1)
    }

    const handleConfirm = () => {
        onSubmit({ ...formValues, orderItems })
        handleCancel()
    }

    const totalPrice = orderItems.reduce(
        (sum: any, item: any) => sum + item?.total_price,
        0
    )
    console.log(orderItems)
    const columns = [
        { title: 'Tên sản phẩm', dataIndex: 'productName', key: 'productName' },
        { title: 'Số lượng', dataIndex: 'quantity', key: 'quantity' },
        {
            title: 'Tổng',
            key: 'total_price',
            dataIndex: 'total_price',
            render: (value: any) => formatPrice(value),
        },
    ]

    return (
        <Modal
            title="Thanh toán đơn hàng"
            open={visible}
            onCancel={handleCancel}
            width={'50%'}
            centered
            footer={null}
        >
            <Steps
                current={step}
                items={[
                    { title: 'Thông tin thanh toán' },
                    { title: 'Xác nhận đơn hàng' },
                ]}
                style={{ marginBottom: 24 }}
            />

            {step === 0 && (
                <Form form={form} layout="vertical" onFinish={handleNextStep}>
                    <Form.Item
                        label="Địa chỉ giao hàng"
                        name="shipping_address"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập địa chỉ giao hàng',
                            },
                        ]}
                    >
                        <Input
                            placeholder="Nhập địa chỉ giao hàng"
                            allowClear
                        />
                    </Form.Item>

                    <Form.Item
                        label="Phương thức thanh toán"
                        name="payment_method"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng chọn phương thức thanh toán',
                            },
                        ]}
                    >
                        <Select
                            placeholder="Chọn phương thức thanh toán"
                            options={PAYMENT_METHOD}
                            allowClear
                        />
                    </Form.Item>

                    <Form.Item label="Ghi chú" name="note">
                        <TextArea
                            placeholder="Nhập ghi chú về đơn hàng"
                            allowClear
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0 }}>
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
                                onClick={() => form.submit()}
                            >
                                Tiếp tục
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            )}

            {step === 1 && (
                <div>
                    <h3>Thông tin đơn hàng</h3>
                    <p>
                        <strong>Địa chỉ giao hàng:</strong>{' '}
                        {formValues.shipping_address}
                    </p>
                    <p>
                        <strong>Phương thức thanh toán:</strong>{' '}
                        {formValues.payment_method}
                    </p>
                    {formValues.note && (
                        <p>
                            <strong>Ghi chú:</strong> {formValues.note}
                        </p>
                    )}
                    <p>
                        <strong>Danh sách sản phẩm</strong>
                    </p>
                    <Table
                        columns={columns}
                        dataSource={orderItems.map((item: any) => ({
                            ...item,
                            key: item.id,
                        }))}
                        pagination={false}
                        size="small"
                        style={{ marginBottom: 16 }}
                    />
                    <p>
                        <strong>Tổng tiền:</strong> {formatPrice(totalPrice)}
                    </p>

                    <div
                        style={{ display: 'flex', justifyContent: 'flex-end' }}
                    >
                        <Button onClick={() => setStep(0)}>Quay lại</Button>
                        <Button
                            style={{ marginLeft: 10 }}
                            type="primary"
                            loading={loading}
                            onClick={handleConfirm}
                        >
                            Xác nhận & Thanh toán
                        </Button>
                    </div>
                </div>
            )}
        </Modal>
    )
}

export default CheckoutOrderModal

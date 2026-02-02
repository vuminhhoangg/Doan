import React, { useEffect, useState } from 'react'

import { Button, Form, Input, Modal, Rate } from 'antd'

const { TextArea } = Input

const CreateFeedbackModal = ({
    visible,
    onClose,
    onSubmit,
    loading,
    data,
}: any) => {
    const [currentData, setCurrentData] = useState()
    const [form] = Form.useForm()

    useEffect(() => {
        if (visible && data) {
            form.resetFields()
            form.setFieldsValue({
                ...data,
            })
            setCurrentData({
                ...data,
            })
        }
    }, [visible, data, form])

    const handleReset = () => {
        form.resetFields()
        form.setFieldsValue(currentData)
    }

    const handleSubmit = (values: any) => {
        onSubmit(values)
        onClose()
        form.resetFields()
    }

    return (
        <Modal
            title="Sửa đánh giá sản phẩm"
            open={visible}
            onCancel={onClose}
            centered
            footer={null}
        >
            <Form
                form={form}
                labelAlign="left"
                layout="vertical"
                onFinish={handleSubmit}
            >
                <Form.Item
                    label="Đánh giá của bạn"
                    name="content"
                    rules={[
                        { required: true, message: 'Vui lòng nhập đánh giá' },
                    ]}
                >
                    <TextArea
                        allowClear
                        placeholder="Nhập đánh giá về sản phẩm"
                    />
                </Form.Item>
                <Form.Item
                    label="Xếp hạng"
                    name="rating"
                    rules={[
                        {
                            required: true,
                            message: 'Vui lòng chọn sao xếp hạng',
                        },
                    ]}
                >
                    <Rate
                        tooltips={[
                            'Rất tệ',
                            'Dở',
                            'Bình thường',
                            'Tốt',
                            'Tuyệt vời',
                        ]}
                        allowClear
                        defaultValue={0}
                    />
                </Form.Item>
                <Form.Item style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex' }}>
                        <Button key="cancel" type="default" onClick={onClose}>
                            Hủy
                        </Button>
                        <div style={{ flexGrow: 1 }}></div>
                        <Button
                            key="reset"
                            type="default"
                            onClick={handleReset}
                        >
                            Cài lại
                        </Button>
                        <Button
                            style={{ marginLeft: 10 }}
                            key="submit"
                            type="primary"
                            loading={loading}
                            onClick={() => form.submit()}
                        >
                            Đánh giá
                        </Button>
                    </div>
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default CreateFeedbackModal

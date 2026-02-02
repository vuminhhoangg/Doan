import { useEffect, useState } from 'react'

import {
    Button,
    Card,
    Checkbox,
    Form,
    Image,
    Input,
    Space,
    Spin,
    Typography,
    Upload,
    notification,
} from 'antd'

import { ReloadOutlined, UploadOutlined } from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import ChangeEmailModal from '@/components/modal/ChangeEmailModal'
import UserService from '@/services/user'
import { getCurrentUserAction } from '@/stores/auth/authAction'

const ProfilePage = () => {
    const dispatch = useDispatch()
    const [activeTabKey, setActiveTabKey] = useState<string>('profile')
    const [form] = Form.useForm()
    const [passwordForm] = Form.useForm()
    const currentUser = useSelector((state: any) => state.auth.user)
    const [previewImage, setPreviewImage] = useState(
        currentUser?.avatar_urls?.original || ''
    )
    const [loading, setLoading] = useState(false)
    const [changeEmailLoading, setChangeEmailLoading] = useState(false)
    const [isModalChangeEmailOpen, setIsModalChangeEmailOpen] = useState(false)
    const [selectedFile, setSelectedFile] = useState<any>(null)
    const tabListNoTitle = [
        {
            key: 'profile',
            label: 'Thông tin cá nhân',
        },
        {
            key: 'password',
            label: 'Mật khẩu',
        },
    ]

    useEffect(() => {
        if (currentUser) {
            form.setFieldsValue(currentUser)
            setPreviewImage(currentUser?.avatar_urls?.original || '')
        }
    }, [currentUser])

    const onTabChange = (key: string) => {
        setActiveTabKey(key)
    }

    const handleChangeEmail = async (values: any) => {}

    const handleUpdateProfile = async (values: any) => {
        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('fullname', values.fullname)
            formData.append('username', values.username)
            formData.append('phone', values.phone)
            if (selectedFile && selectedFile instanceof File) {
                formData.append('avatar', selectedFile)
            }
            const res = await UserService.updateProfile(formData)
            if (res.status === 200) {
                notification.success({
                    message: 'Cập nhật thông tin thành công',
                })
                dispatch(getCurrentUserAction())
            }
        } catch (error) {
            notification.error({
                message: 'Cập nhật thông tin thất bại',
            })
        } finally {
            setLoading(false)
        }
    }

    const handleFileChange = (info: any) => {
        const file = info.file
        if (file) {
            setSelectedFile(file)
            setPreviewImage(URL.createObjectURL(file))
        }
    }

    const handleChangePassword = async (values: any) => {
        if (values.newPassword !== values.confirmPassword) {
            return notification.error({
                message: 'Mật khẩu xác nhận không khớp.',
            })
        }
        setLoading(true)
        try {
            const res = await UserService.changePassword({
                old_password: values.oldPassword,
                new_password: values.newPassword,
                confirm_password: values.confirmPassword,
            })
            if (res.status === 200) {
                notification.success({
                    message: res.data.message,
                })
                passwordForm.resetFields()
            }
        } catch (error: any) {
            notification.error({
                message: 'Đổi mật khẩu thất bại!',
                description: error.response?.data?.errors
                    ?.map((e: any) => e?.detail)
                    .join('\n'),
            })
        } finally {
            setLoading(false)
        }
    }

    const contentListNoTitle: Record<string, React.ReactNode> = {
        profile: (
            <div>
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={currentUser}
                    onFinish={handleUpdateProfile}
                    style={{ marginTop: 24, maxWidth: 500 }}
                >
                    <div
                        style={{
                            display: 'flex',
                            gap: '24px',
                            alignItems: 'center',
                        }}
                    >
                        <Image
                            width={100}
                            height={100}
                            style={{
                                borderRadius: '50%',
                                objectFit: 'cover',
                                objectPosition: 'center',
                            }}
                            src={previewImage}
                        />
                        <Upload
                            beforeUpload={() => false}
                            showUploadList={false}
                            onChange={handleFileChange}
                            accept="image/*"
                        >
                            <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
                        </Upload>
                    </div>
                    <br />
                    <Form.Item
                        name="fullname"
                        label="Họ và tên"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập họ và tên',
                            },
                        ]}
                    >
                        <Input allowClear placeholder="Nhập họ và tên" />
                    </Form.Item>
                    <Form.Item
                        name="username"
                        label="Tên người dùng"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập tên người dùng',
                            },
                        ]}
                    >
                        <Input allowClear placeholder="Nhập tên người dùng" />
                    </Form.Item>
                    <Form.Item label="Email" style={{ flex: 1 }}>
                        <Space.Compact style={{ width: '100%' }}>
                            <Form.Item noStyle name="email">
                                <Input
                                    style={{ width: '75%' }}
                                    disabled
                                    allowClear
                                    placeholder="Nhập email"
                                />
                            </Form.Item>
                            <Button
                                onClick={() => setIsModalChangeEmailOpen(true)}
                                variant="outlined"
                                style={{ width: '25%' }}
                            >
                                Thay đổi Email
                            </Button>
                        </Space.Compact>
                    </Form.Item>
                    <Form.Item
                        name="phone"
                        label="Số điện thoại"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập số điện thoại',
                            },
                        ]}
                    >
                        <Input allowClear placeholder="Nhập số điện thoại" />
                    </Form.Item>
                    <Form.Item name="is_active">
                        <Checkbox checked={currentUser?.is_active} disabled />{' '}
                        Đã xác thực
                    </Form.Item>
                    <Form.Item name="role" label="Vai trò">
                        <Input disabled />
                    </Form.Item>
                    <Form.Item hidden name="avatar">
                        <Input />
                    </Form.Item>
                    <Form.Item>
                        <Button
                            type="primary"
                            loading={loading}
                            htmlType="submit"
                        >
                            Lưu thay đổi
                        </Button>
                        <Button
                            type="default"
                            style={{ marginLeft: 8 }}
                            onClick={() => form.resetFields()}
                        >
                            Đặt lại
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        ),
        password: (
            <div>
                <Form
                    style={{ marginTop: 24, maxWidth: 500 }}
                    layout="vertical"
                    form={passwordForm}
                    onFinish={handleChangePassword}
                >
                    <Form.Item
                        name="oldPassword"
                        label="Mật khẩu hiện tại"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập mật khẩu hiện tại',
                            },
                        ]}
                    >
                        <Input.Password
                            allowClear
                            placeholder="Nhập mật khẩu hiện tại"
                        />
                        <Typography.Text strong color="primary">
                            <Link to="#">
                                Bạn quên mật khẩu? Bạn có muốn cấp lại mật khẩu
                                mới không?
                            </Link>
                        </Typography.Text>
                    </Form.Item>

                    <Form.Item
                        name="newPassword"
                        label="Mật khẩu mới"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng nhập mật khẩu mới',
                            },
                        ]}
                    >
                        <Input.Password
                            allowClear
                            placeholder="Nhập mật khẩu mới"
                        />
                    </Form.Item>
                    <Form.Item
                        name="confirmPassword"
                        label="Xác nhận mật khẩu"
                        rules={[
                            {
                                required: true,
                                message: 'Vui lòng xác nhận mật khẩu mới',
                            },
                        ]}
                    >
                        <Input.Password
                            allowClear
                            placeholder="Nhập lại mật khẩu mới"
                        />
                    </Form.Item>
                    <Form.Item>
                        <Button
                            type="primary"
                            loading={loading}
                            htmlType="submit"
                        >
                            Đổi mật khẩu
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        ),
    }

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <Card
                style={{ width: '100%', height: '100%' }}
                tabList={tabListNoTitle}
                activeTabKey={activeTabKey}
                tabBarExtraContent={
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={() => dispatch(getCurrentUserAction())}
                        type="link"
                    >
                        Làm mới
                    </Button>
                }
                onTabChange={onTabChange}
                tabProps={{
                    size: 'middle',
                }}
            >
                {contentListNoTitle[activeTabKey]}
            </Card>
            <ChangeEmailModal
                visible={isModalChangeEmailOpen}
                onClose={() => {
                    setIsModalChangeEmailOpen(false)
                }}
                loading={changeEmailLoading}
            />
            {loading && (
                <div className="full-page-loading">
                    <Spin
                        fullscreen={true}
                        size="large"
                        tip="Đang cập nhật..."
                    />
                </div>
            )}
        </div>
    )
}

export default ProfilePage

import { Typography } from 'antd'

import { Link } from 'react-router-dom'

export const TRANSACTION_COLUMNS = [
    {
        title: 'Mã đơn hàng',
        dataIndex: 'order',
        key: 'order',
        align: 'center' as const,
        fixed: innerWidth >= 480 && 'left',
        render: (text: any, record: any) => (
            <Typography.Text strong>#{text}</Typography.Text>
        ),
    },
    {
        title: 'Thương hiệu',
        dataIndex: 'brandName',
        key: 'brandName',
        align: 'center' as const,
    },
]

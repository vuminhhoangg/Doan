import React from 'react'

import { DatePicker } from 'antd'

import dayjs, { Dayjs } from 'dayjs'

interface DateTimePickerProps {
    label: string
    style?: React.CSSProperties
    value?: Dayjs | null
    onChange?: (date: Dayjs | null) => void
    disabledDate?: (current: Dayjs) => boolean
}

const DateTimePicker: React.FC<DateTimePickerProps> = ({
    label,
    style,
    value,
    onChange,
    disabledDate,
}) => {
    return (
        <div
            style={{
                fontWeight: 'bold',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <label style={{ marginBottom: '4px' }}>{label}</label>
            <DatePicker
                showTime
                format="DD/MM/YYYY HH:mm:ss A"
                style={style}
                value={value}
                onChange={onChange}
                disabledDate={disabledDate}
            />
        </div>
    )
}

export default DateTimePicker

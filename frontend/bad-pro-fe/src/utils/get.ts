export const getStatusDetail: any = (status: string) => {
    if (status === 'PENDING') {
        return {
            label: 'Chờ thanh toán',
            color: 'warning',
        }
    }
    if (status === 'PAID') {
        return {
            label: 'Đã thanh toán',
            color: 'success',
        }
    }
    if (status === 'SHIPPING') {
        return {
            label: 'Đang giao hàng',
            color: 'secondary',
        }
    }
    if (status === 'COMPLETED') {
        return {
            label: 'Hoàn tất',
            color: 'success',
        }
    }
    if (status === 'CANCELLED') {
        return {
            label: 'Đã hủy',
            color: 'danger',
        }
    }
}

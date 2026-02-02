from django.utils.translation import gettext_lazy as _

from core.constants import BaseConstant


class OrderStatus(BaseConstant):
    PENDING = "PENDING"
    PAID = "PAID"
    SHIPPING = "SHIPPING"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"

    CHOICES = (
        (PENDING, "Chờ thanh toán"),
        (PAID, "Đã thanh toán"),
        (SHIPPING, "Đang giao hàng"),
        (COMPLETED, "Hoàn tất"),
        (CANCELLED, "Đã hủy"),
    )

    MAP = {
        PENDING: _("Chờ thanh toán"),
        PAID: _("Đã thanh toán"),
        SHIPPING: _("Đang giao hàng"),
        COMPLETED: _("Hoàn tất"),
        CANCELLED: _("Đã hủy"),
    }

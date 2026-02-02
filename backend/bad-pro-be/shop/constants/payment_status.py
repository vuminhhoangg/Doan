from django.utils.translation import gettext_lazy as _

from core.constants import BaseConstant


class PaymentStatus(BaseConstant):
    PENDING = "PENDING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"

    CHOICES = (
        (PENDING, "Đang xử lý"),
        (SUCCESS, "Thành công"),
        (FAILED, "Thất bại"),
    )

    MAP = {
        PENDING: _("Đang xử lý"),
        SUCCESS: _("Thành công"),
        FAILED: _("Thất bại"),
    }

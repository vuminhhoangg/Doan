from django.utils.translation import gettext_lazy as _

from core.constants import BaseConstant


class PaymentMethod(BaseConstant):
    COD = "COD"
    BANKING = "BANKING"

    CHOICES = (
        (COD, "Thanh toán khi nhận hàng"),
        (BANKING, "Chuyển khoản ngân hàng"),
    )

    MAP = {
        COD: _("Thanh toán khi nhận hàng"),
        BANKING: _("Chuyển khoản ngân hàng"),
    }

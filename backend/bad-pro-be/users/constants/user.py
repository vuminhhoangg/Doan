from django.utils.translation import gettext_lazy as _

from core.constants import BaseConstant


class UserRole(BaseConstant):
    CUSTOMER = "CUSTOMER"
    ADMIN = "ADMIN"

    CHOICES = (
        (CUSTOMER, "Customer"),
        (ADMIN, "Admin"),
    )

    MAP = {
        CUSTOMER: _("Customer"),
        ADMIN: _("Admin"),
    }

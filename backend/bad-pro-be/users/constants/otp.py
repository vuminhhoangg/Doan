from django.utils.translation import gettext_lazy as _

from core.constants import BaseConstant


class OTPFor(BaseConstant):
    REGISTER = "REGISTER"
    RESET_PASSWORD = "RESET_PASSWORD"
    CHANGE_PASSWORD = "CHANGE_PASSWORD"
    UPDATE_EMAIL = "UPDATE_EMAIL"

    CHOICES = (
        (REGISTER, "Register"),
        (RESET_PASSWORD, "Reset Password"),
        (CHANGE_PASSWORD, "Change Password"),
        (UPDATE_EMAIL, "Update Email"),
    )

    MAP = {
        RESET_PASSWORD: _("Reset Password"),
        CHANGE_PASSWORD: _("Change Password"),
        UPDATE_EMAIL: _("Update Email"),
        REGISTER: _("Register account"),
    }

    TEMPLATES = {
        RESET_PASSWORD: _("Your BadPro System verification code is: "),
        UPDATE_EMAIL: _("Your BadPro System verification code is: "),
        REGISTER: _("Your BadPro System verification code is: "),
    }

from django.contrib import admin

from core.admin import BadProAdmin
from users.models import OTPToken


@admin.register(OTPToken)
class OTPTokenAdmin(BadProAdmin):
    list_display = ("user", "email", "otp_for", "otp", "created_at")
    search_fields = ("user__username", "email")

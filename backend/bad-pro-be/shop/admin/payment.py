from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Payment


@admin.register(Payment)
class PaymentAdmin(BadProAdmin):
    pass

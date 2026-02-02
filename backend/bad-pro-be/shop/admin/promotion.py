from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Promotion


@admin.register(Promotion)
class PromotionAdmin(BadProAdmin):
    pass

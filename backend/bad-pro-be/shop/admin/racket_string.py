from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import RacketString


@admin.register(RacketString)
class RacketStringAdmin(BadProAdmin):
    search_fields = [
        "product__name",
        "product__code",
        "product__brand__name",
        "product__brand__code",
    ]
    list_display = [
        "product__name",
        "product__code",
        "product__price",
        "product__brand",
        "product__quantity",
        "diameter",
        "length",
        "material",
        "max_tension",
    ]
    ordering = ["created_at"]

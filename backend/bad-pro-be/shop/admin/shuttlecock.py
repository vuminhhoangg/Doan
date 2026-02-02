from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Shuttlecock


@admin.register(Shuttlecock)
class ShuttlecockAdmin(BadProAdmin):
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
        "max_count",
        "speed",
        "material",
    ]
    ordering = ["created_at"]

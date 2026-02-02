from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Racket


@admin.register(Racket)
class RacketAdmin(BadProAdmin):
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
        "stiffness",
        "weight",
        "balance_point",
        "grip_size",
        "length",
        "swing_weight",
        "max_tension",
    ]
    ordering = ["created_at"]

from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Product


@admin.register(Product)
class ProductAdmin(BadProAdmin):
    search_fields = [
        "name",
        "code",
        "brand__name",
        "brand__code",
        "category__name",
        "category__code",
    ]
    list_display = [
        "name",
        "code",
        "price",
        "brand",
        "category",
        "quantity",
    ]
    list_filter = [
        "category__name",
        "brand__name",
    ]
    ordering = ["created_at"]

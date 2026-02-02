from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Brand


@admin.register(Brand)
class BrandAdmin(BadProAdmin):
    search_fields = [
        "name",
        "code",
    ]
    list_display = [
        "name",
        "code",
    ]

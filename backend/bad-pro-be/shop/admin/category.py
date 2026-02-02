from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Category


@admin.register(Category)
class CategoryAdmin(BadProAdmin):
    search_fields = [
        "name",
        "code",
    ]
    list_display = [
        "name",
        "code",
    ]

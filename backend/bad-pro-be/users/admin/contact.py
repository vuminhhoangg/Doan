from django.contrib import admin

from users.models import Contact

from core.admin import BadProAdmin


@admin.register(Contact)
class ContactAdmin(BadProAdmin):
    list_display = [
        "title",
        "email",
        "fullname",
        "phone",
        "content",
        "created_at",
        "updated_at",
    ]
    search_fields = ["email", "fullname", "phone", "title"]

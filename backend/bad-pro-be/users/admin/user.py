from django.contrib import admin

from users.models import User

from core.admin import BadProAdmin


@admin.register(User)
class UserAdmin(BadProAdmin):
    list_display = (
        "email",
        "username",
        "fullname",
        "role",
        "phone",
        "is_active",
        "is_staff",
        "is_superuser",
    )
    readonly_fields = (
        "created_at",
        "updated_at",
        "last_login",
    )
    list_filter = ["is_active", "is_staff"]
    search_fields = ("username", "email", "fullname")
    add_fieldsets = ((None, {"fields": ("email", "password1", "password2")}),)
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("fullname", "phone", "avatar", "username")}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
    )

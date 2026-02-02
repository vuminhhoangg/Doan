from django.contrib import admin
from django.contrib.auth.models import Group
from django_celery_beat.models import (
    ClockedSchedule,
    CrontabSchedule,
    IntervalSchedule,
    PeriodicTask,
    SolarSchedule,
)
from django_celery_results.admin import GroupResult, TaskResult
from django.urls import path
from .views import admin_dashboard_view

_original_get_urls = admin.site.get_urls


def get_admin_urls():
    urls = _original_get_urls()
    custom_urls = [
        path(
            "dashboard/",
            admin.site.admin_view(admin_dashboard_view),
            name="dashboard",
        ),
    ]
    return custom_urls + urls


admin.site.get_urls = get_admin_urls

# unregister
admin.site.unregister(Group)
admin.site.unregister(SolarSchedule)
admin.site.unregister(ClockedSchedule)
admin.site.unregister(PeriodicTask)
admin.site.unregister(IntervalSchedule)
admin.site.unregister(CrontabSchedule)
admin.site.unregister(TaskResult)
admin.site.unregister(GroupResult)


class BadProAdmin(admin.ModelAdmin):
    readonly_fields = (
        "created_at",
        "updated_at",
    )
    ordering = ("-created_at",)

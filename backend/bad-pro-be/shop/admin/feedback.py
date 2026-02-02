from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Feedback


@admin.register(Feedback)
class FeedbackAdmin(BadProAdmin):
    pass

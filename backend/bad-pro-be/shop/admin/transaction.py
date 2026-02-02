from django.contrib import admin

from core.admin import BadProAdmin
from shop.models import Transaction


@admin.register(Transaction)
class TransactionAdmin(BadProAdmin):
    pass

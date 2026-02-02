from django.contrib import admin

from core.admin import BadProAdmin
from shop.constants import OrderStatus
from shop.models import Order, OrderItem


@admin.register(Order)
class OrderAdmin(BadProAdmin):
    list_display = (
        "id",
        "user",
        "payment_method",
        "shipping_address",
        "total_price",
        "note",
        "status",
        "created_at",
        "updated_at",
    )
    list_filter = ("status",)
    actions = ["mark_order_completed", "mark_order_shipping", "mark_order_canceled"]

    @admin.action(description="Update status to COMPLETED")
    def mark_order_completed(self, request, queryset):
        queryset.update(status=OrderStatus.COMPLETED)

        order_items = OrderItem.objects.filter(order__in=queryset).distinct()

        for order in order_items:
            order.status = OrderStatus.COMPLETED
            order.save(update_fields=["status"])

    @admin.action(description="Update status to SHIPPING")
    def mark_order_shipping(self, request, queryset):
        queryset.update(status=OrderStatus.SHIPPING)

        order_items = OrderItem.objects.filter(order__in=queryset).distinct()

        for order in order_items:
            order.status = OrderStatus.SHIPPING
            order.save(update_fields=["status"])

    @admin.action(description="Update status to CANCELLED")
    def mark_order_canceled(self, request, queryset):
        queryset.update(status=OrderStatus.CANCELLED)

        order_items = OrderItem.objects.filter(order__in=queryset).distinct()

        for order in order_items:
            order.status = OrderStatus.CANCELLED
            order.save(update_fields=["status"])

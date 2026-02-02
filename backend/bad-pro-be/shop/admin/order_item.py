from django.contrib import admin

from core.admin import BadProAdmin
from shop.constants import OrderStatus
from shop.models import OrderItem, Order


@admin.register(OrderItem)
class OrderItemAdmin(BadProAdmin):
    list_display = (
        "product",
        "order",
        "quantity",
        "status",
        "created_at",
        "updated_at",
    )
    list_filter = ("status",)
    actions = ["mark_items_completed", "mark_items_shipping", "mark_items_canceled"]

    @admin.action(description="Update status to COMPLETED")
    def mark_items_completed(self, request, queryset):
        queryset.update(status=OrderStatus.COMPLETED)

        orders = Order.objects.filter(items__in=queryset).distinct()

        for order in orders:
            total_items = order.items.count()
            completed_items = order.items.filter(status=OrderStatus.COMPLETED).count()

            if total_items == completed_items:
                order.status = OrderStatus.COMPLETED
                order.save(update_fields=["status"])

    @admin.action(description="Update status to SHIPPING")
    def mark_items_shipping(self, request, queryset):
        queryset.update(status=OrderStatus.SHIPPING)

        orders = Order.objects.filter(items__in=queryset).distinct()

        for order in orders:
            total_items = order.items.count()
            completed_items = order.items.filter(status=OrderStatus.SHIPPING).count()

            if total_items == completed_items:
                order.status = OrderStatus.SHIPPING
                order.save(update_fields=["status"])

    @admin.action(description="Update status to CANCELLED")
    def mark_items_canceled(self, request, queryset):
        queryset.update(status=OrderStatus.CANCELLED)

        orders = Order.objects.filter(items__in=queryset).distinct()

        for order in orders:
            total_items = order.items.count()
            completed_items = order.items.filter(status=OrderStatus.CANCELLED).count()

            if total_items == completed_items:
                order.status = OrderStatus.CANCELLED
                order.save(update_fields=["status"])

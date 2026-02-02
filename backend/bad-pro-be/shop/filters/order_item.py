import django_filters

from ..models import OrderItem


class OrderItemFilter(django_filters.FilterSet):
    order = django_filters.UUIDFilter(field_name="order__id")
    product = django_filters.UUIDFilter(field_name="product__id")
    user = django_filters.UUIDFilter(field_name="user__id")

    class Meta:
        model = OrderItem
        fields = ["order", "product", "user", "status"]

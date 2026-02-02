import django_filters

from ..models import Payment


class PaymentFilter(django_filters.FilterSet):
    order = django_filters.UUIDFilter(field_name="order__id")
    provider = django_filters.CharFilter(field_name="provider", lookup_expr="iexact")
    status = django_filters.CharFilter(field_name="status", lookup_expr="iexact")

    class Meta:
        model = Payment
        fields = ["order", "provider", "status"]

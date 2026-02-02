import django_filters

from ..models import Transaction


class TransactionFilter(django_filters.FilterSet):
    gateway = django_filters.CharFilter(field_name="gateway", lookup_expr="icontains")
    transfer_type = django_filters.CharFilter(
        field_name="transfer_type", lookup_expr="icontains"
    )
    transaction_date_after = django_filters.DateTimeFilter(
        field_name="transaction_date", lookup_expr="gte"
    )
    transaction_date_before = django_filters.DateTimeFilter(
        field_name="transaction_date", lookup_expr="lte"
    )

    class Meta:
        model = Transaction
        fields = [
            "gateway",
            "transfer_type",
            "transaction_date_after",
            "transaction_date_before",
        ]

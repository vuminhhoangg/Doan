import django_filters

from ..models import Shuttlecock


class ShuttlecockFilter(django_filters.FilterSet):
    product_name = django_filters.CharFilter(
        field_name="product__name", lookup_expr="icontains"
    )
    product_slug = django_filters.CharFilter(
        field_name="product__slug", lookup_expr="iexact"
    )

    class Meta:
        model = Shuttlecock
        fields = ["product_name", "product_slug"]

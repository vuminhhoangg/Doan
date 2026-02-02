import django_filters

from ..models import Product


class ProductFilter(django_filters.FilterSet):
    name = django_filters.CharFilter(field_name="name", lookup_expr="icontains")
    code = django_filters.CharFilter(field_name="code", lookup_expr="icontains")
    brand = django_filters.UUIDFilter(field_name="brand__id")
    category = django_filters.UUIDFilter(field_name="category__id")
    price = django_filters.RangeFilter()

    class Meta:
        model = Product
        fields = ["name", "code", "brand", "category", "price"]

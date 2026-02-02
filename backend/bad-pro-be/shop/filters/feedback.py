import django_filters

from ..models import Feedback


class FeedbackFilter(django_filters.FilterSet):
    product = django_filters.UUIDFilter(field_name="product__id")
    product_slug = django_filters.CharFilter(
        field_name="product__slug", lookup_expr="iexact"
    )
    user = django_filters.UUIDFilter(field_name="user__id")
    rating = django_filters.NumberFilter(field_name="rating")

    class Meta:
        model = Feedback
        fields = ["product", "product_slug", "user", "rating"]

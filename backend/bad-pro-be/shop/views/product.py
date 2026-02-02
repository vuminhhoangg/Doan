from django.db.models import Avg, Count
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.exceptions import NotFound
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.mixins import ListModelMixin, RetrieveModelMixin
from rest_framework.permissions import AllowAny
from rest_framework.viewsets import GenericViewSet

from core.paginations import BaseLimitOffsetPagination
from ..filters.product import ProductFilter
from ..models import Product
from ..serializers.product import ProductSerializer


class ProductViewSet(ListModelMixin, RetrieveModelMixin, GenericViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ["name", "code"]
    ordering_fields = [
        "name",
        "code",
        "price",
        "created_at",
        "avg_rating",
        "rating_count",
    ]
    ordering = ["created_at"]
    permission_classes = [AllowAny]
    pagination_class = BaseLimitOffsetPagination

    def get_queryset(self):
        return Product.objects.annotate(
            avg_rating=Avg("feedbacks__rating"), rating_count=Count("feedbacks")
        )

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            obj = qs.get(pk=lookup)
            return obj
        except Exception:
            pass
        try:
            obj = qs.get(slug=lookup)
            return obj
        except Product.DoesNotExist:
            raise NotFound(detail="Product not found")

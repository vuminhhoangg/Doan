from rest_framework import mixins
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import NotFound
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from core.paginations import BaseLimitOffsetPagination
from ..models import OrderItem
from ..serializers.order_item import OrderItemSerializer
from ..filters.order_item import OrderItemFilter


class OrderItemViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    queryset = OrderItem.objects.select_related("product").all()
    serializer_class = OrderItemSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = OrderItemFilter
    search_fields = ["product__name", "order__id", "product__code"]
    ordering_fields = ["created_at", "total_price", "product__name"]
    ordering = ["-created_at"]
    pagination_class = BaseLimitOffsetPagination

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_staff:
            return qs
        return qs.filter(user__id=user.id)

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            return qs.get(pk=lookup)
        except Exception:
            pass
        raise NotFound(detail="Order item not found")

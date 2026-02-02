from rest_framework.mixins import ListModelMixin, RetrieveModelMixin
from rest_framework.permissions import AllowAny
from rest_framework.viewsets import GenericViewSet
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.exceptions import NotFound

from core.paginations import BaseLimitOffsetPagination
from ..models import Shuttlecock
from ..serializers.shuttlecock import ShuttlecockSerializer
from ..filters.shuttlecock import ShuttlecockFilter


class ShuttlecockViewSet(ListModelMixin, RetrieveModelMixin, GenericViewSet):
    queryset = Shuttlecock.objects.select_related("product").all()
    serializer_class = ShuttlecockSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ShuttlecockFilter
    search_fields = ["product__name"]
    ordering_fields = ["created_at"]
    ordering = ["created_at"]
    permission_classes = [AllowAny]
    pagination_class = BaseLimitOffsetPagination

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            return qs.get(pk=lookup)
        except Exception:
            pass
        try:
            return qs.get(product__slug=lookup)
        except Shuttlecock.DoesNotExist:
            raise NotFound(detail="Shuttlecock not found")

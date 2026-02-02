from rest_framework.mixins import ListModelMixin, RetrieveModelMixin
from rest_framework.permissions import AllowAny
from rest_framework.viewsets import GenericViewSet
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.exceptions import NotFound

from core.paginations import BaseLimitOffsetPagination
from ..models import RacketString
from ..serializers.racket_string import RacketStringSerializer
from ..filters.racket_string import RacketStringFilter


class RacketStringViewSet(ListModelMixin, RetrieveModelMixin, GenericViewSet):
    queryset = RacketString.objects.select_related("product").all()
    serializer_class = RacketStringSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = RacketStringFilter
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
        except RacketString.DoesNotExist:
            raise NotFound(detail="RacketString not found")

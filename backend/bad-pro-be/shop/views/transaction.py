from rest_framework import mixins
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from core.paginations import BaseLimitOffsetPagination
from ..models import Transaction
from ..serializers.transaction import TransactionSerializer
from ..filters.transaction import TransactionFilter


class TransactionViewSet(
    mixins.ListModelMixin,
    GenericViewSet,
):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = TransactionFilter
    search_fields = ["gateway", "code", "reference_code", "description"]
    ordering_fields = ["transaction_date", "transfer_amount", "created_at"]
    ordering = ["-transaction_date"]
    permission_classes = [IsAuthenticated]
    pagination_class = BaseLimitOffsetPagination

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        return qs.filter(user_id=user.id)

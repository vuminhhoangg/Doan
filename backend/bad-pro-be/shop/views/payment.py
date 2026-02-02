from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema

from bad_pro.settings import ACCOUNT_NUMBER, BANK_NAME
from rest_framework import mixins
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from core.paginations import BaseLimitOffsetPagination
from ..models import Payment
from ..serializers.payment import PaymentSerializer
from ..filters.payment import PaymentFilter


class PaymentViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    GenericViewSet,
):
    queryset = Payment.objects.select_related("order").all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = PaymentFilter
    search_fields = ["order__id"]
    ordering_fields = ["created_at", "amount", "status"]
    ordering = ["-created_at"]
    pagination_class = BaseLimitOffsetPagination

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_staff:
            return qs
        return qs.filter(order__user_id=user.id)

    def perform_update(self, serializer):
        if not self.request.user.is_staff:
            raise PermissionDenied(
                detail="You do not have permission to update payments"
            )
        serializer.save()

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            return qs.get(pk=lookup)
        except Exception:
            pass
        raise NotFound(detail="Payment not found")


class CreateQrAPIView(APIView):
    def get_permissions(self):
        return [IsAuthenticated()]

    @swagger_auto_schema(
        operation_description=("Create a new QR from order"),
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                "is_download": openapi.Schema(
                    type=openapi.TYPE_BOOLEAN, description="Is download?", default=False
                ),
                "transfer_amount": openapi.Schema(
                    type=openapi.TYPE_NUMBER,
                    description="Amount transferred (snake_case)",
                ),
                "content": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Raw content/message of the transfer",
                ),
            },
            required=["content", "transfer_amount"],
            example={
                "transfer_amount": 5000,
                "content": "DH42",
                "is_download": False,
            },
        ),
    )
    def post(self, request, *args, **kwargs):
        data = request.data.copy() if hasattr(request, "data") else dict(request.data)
        amount = data.get("transfer_amount")
        description = data.get("content")
        is_download = data.get("is_download", False)
        qr_url = f"https://qr.sepay.vn/img?acc={ACCOUNT_NUMBER}&bank={BANK_NAME}&amount={amount}&des={description}&template=compact&download={is_download.__str__().lower()}"

        return Response({"message": qr_url}, status=status.HTTP_201_CREATED)

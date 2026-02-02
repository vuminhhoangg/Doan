from rest_framework import mixins
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from core.paginations import BaseLimitOffsetPagination
from ..models import Order, OrderItem
from ..serializers.order import OrderSerializer
from ..filters.order import OrderFilter
from ..models import Transaction
from ..serializers.transaction import TransactionSerializer
from shop.constants import OrderStatus
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db import transaction as db_transaction

from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi


class OrderViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    queryset = Order.objects.prefetch_related("items").select_related("user").all()
    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = OrderFilter
    search_fields = ["user__username", "shipping_address"]
    ordering_fields = ["created_at", "total_price", "status"]
    ordering = ["-created_at"]
    pagination_class = BaseLimitOffsetPagination

    def get_permissions(self):
        if self.action in [
            "create",
            "partial_update",
            "update",
            "destroy",
            "list",
            "retrieve",
        ]:
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_staff:
            return qs
        return qs.filter(user_id=user.id)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        obj = self.get_object()
        if obj.user_id != self.request.user.id and not self.request.user.is_staff:
            raise PermissionDenied(
                detail="You do not have permission to edit this order"
            )
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        obj = self.get_object()
        if obj.user_id != request.user.id and not request.user.is_staff:
            raise PermissionDenied(
                detail="You do not have permission to delete this order"
            )
        return super().destroy(request, *args, **kwargs)

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            return qs.get(pk=lookup)
        except Exception:
            pass
        raise NotFound(detail="Order not found")


class OrderWebhookAPIView(APIView):
    permission_classes = [AllowAny]

    def get_permissions(self):
        return [AllowAny()]

    @swagger_auto_schema(
        operation_description=(
            "Receive payment gateway webhook notifications, mark the order as paid and "
            "create a corresponding Transaction record. The gateway should include a transfer code in the format `DH{order_id}`."
        ),
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            properties={
                "gateway": openapi.Schema(
                    type=openapi.TYPE_STRING, description="Payment gateway identifier"
                ),
                "transactionDate": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    format="date-time",
                    description="Transaction timestamp (camelCase example from gateway)",
                ),
                "accountNumber": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Payer account number (camelCase)",
                ),
                "subAccount": openapi.Schema(
                    type=openapi.TYPE_STRING, description="Sub account (camelCase)"
                ),
                "code": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Transaction code that contains order id, e.g. 'DH123'",
                ),
                "content": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Raw content/message of the transfer",
                ),
                "transferType": openapi.Schema(
                    type=openapi.TYPE_STRING, description="Transfer type (optional)"
                ),
                "description": openapi.Schema(
                    type=openapi.TYPE_STRING, description="Optional description"
                ),
                "transferAmount": openapi.Schema(
                    type=openapi.TYPE_NUMBER,
                    description="Amount transferred (camelCase)",
                ),
                "referenceCode": openapi.Schema(
                    type=openapi.TYPE_STRING,
                    description="Reference code returned by gateway (camelCase)",
                ),
            },
            required=["code", "transfer_amount"],
            example={
                "gateway": "BANK_X",
                "transactionDate": "2025-11-17T12:34:56Z",
                "accountNumber": "123456789",
                "subAccount": "001",
                "code": "DH1",
                "content": "Payment for order DH42",
                "transferType": "in",
                "description": "Payment for order DH42",
                "transferAmount": 150000,
                "referenceCode": "REF-20251117-0001",
            },
        ),
        responses={
            200: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    "success": openapi.Schema(type=openapi.TYPE_BOOLEAN),
                    "data": openapi.Schema(
                        type=openapi.TYPE_OBJECT,
                        properties={
                            "order_id": openapi.Schema(type=openapi.TYPE_STRING),
                            "transaction_id": openapi.Schema(type=openapi.TYPE_STRING),
                        },
                    ),
                },
            ),
            400: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    "success": openapi.Schema(type=openapi.TYPE_BOOLEAN),
                    "message": openapi.Schema(type=openapi.TYPE_STRING),
                },
            ),
            404: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    "success": openapi.Schema(type=openapi.TYPE_BOOLEAN),
                    "message": openapi.Schema(type=openapi.TYPE_STRING),
                },
            ),
            500: openapi.Schema(
                type=openapi.TYPE_OBJECT,
                properties={
                    "success": openapi.Schema(type=openapi.TYPE_BOOLEAN),
                    "message": openapi.Schema(type=openapi.TYPE_STRING),
                },
            ),
        },
    )
    def post(self, request):
        data = request.data.copy() if hasattr(request, "data") else dict(request.data)
        mapping = {
            "transactionDate": "transaction_date",
            "accountNumber": "account_number",
            "subAccount": "sub_account",
            "transferAmount": "transfer_amount",
            "referenceCode": "reference_code",
            "transferType": "transfer_type",
        }
        for k, v in list(data.items()):
            if k in mapping:
                data[mapping[k]] = data.pop(k)

        serializer = TransactionSerializer(data=data)
        if not serializer.is_valid():
            return Response(
                {"success": False, "message": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        validated = serializer.validated_data

        order = validated.get("order")
        if not order:
            return Response(
                {"success": False, "message": "Order not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            with db_transaction.atomic():
                order.status = OrderStatus.PAID
                order.save(update_fields=["status", "updated_at"])
                OrderItem.objects.filter(order=order).update(status=OrderStatus.PAID)
                tx_serializer = TransactionSerializer(data=validated)
                tx_serializer.is_valid(raise_exception=True)
                tx_data = tx_serializer.validated_data
                tx_data.pop("order", None)
                tx_data["user"] = order.user
                transaction = Transaction.objects.create(**tx_data)

                return Response(
                    {
                        "success": True,
                        "data": {
                            "order_id": order.id,
                            "transaction_id": str(transaction.id),
                        },
                    },
                    status=status.HTTP_200_OK,
                )

        except Exception as e:
            return Response(
                {"success": False, "message": f"Server error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class OrderStatusAPIView(APIView):
    permission_classes = [AllowAny]

    def get_permissions(self):
        return [AllowAny()]

    def post(self, request):
        order_id = request.data.get("order_id")
        if not order_id:
            return Response(
                {"success": False, "message": "order_id query parameter is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            order = Order.objects.get(id=order_id)
            return Response(
                {"success": True, "status": order.status},
                status=status.HTTP_200_OK,
            )
        except Order.DoesNotExist:
            return Response(
                {"success": False, "message": "Order not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

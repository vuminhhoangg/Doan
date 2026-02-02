from rest_framework import serializers

from ..constants import OrderStatus, PaymentMethod
from ..models import Order, OrderItem
from users.serializers.user import ProfileSerializer
from .order_item import OrderItemSerializer


class OrderSerializer(serializers.ModelSerializer):
    user = ProfileSerializer(read_only=True)
    items = OrderItemSerializer(many=True, required=False)

    class Meta:
        model = Order
        fields = [
            "id",
            "user",
            "status",
            "payment_method",
            "total_price",
            "shipping_address",
            "items",
            "created_at",
            "updated_at",
            "note",
        ]
        read_only_fields = ["id", "user", "total_price", "created_at", "updated_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        validated_data.pop("user", None)
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None
        order = Order.objects.create(user=user, **validated_data)
        for item in items_data:
            if validated_data.get("payment_method") == PaymentMethod.COD:
                order.status = OrderStatus.SHIPPING
                OrderItem.objects.filter(id=item["id"]).update(
                    order=order, status=OrderStatus.SHIPPING
                )
            elif validated_data.get("payment_method") == PaymentMethod.BANKING:
                OrderItem.objects.filter(id=item["id"]).update(order=order)
        order.calculate_total_price()
        order.save()
        return order

    def update(self, instance, validated_data):
        for attr in ["status", "payment_method", "shipping_address"]:
            if attr in validated_data:
                setattr(instance, attr, validated_data[attr])
        instance.save()
        return instance

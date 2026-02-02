from rest_framework import serializers

from users.serializers.user import ProfileSerializer
from ..models import OrderItem
from .product import ProductSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(required=False)
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        source="product",
        queryset=ProductSerializer.Meta.model.objects.all(),
        write_only=True,
    )
    user = ProfileSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        source="user",
        queryset=ProfileSerializer.Meta.model.objects.all(),
        write_only=True,
    )
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "user",
            "user_id",
            "info",
            "order",
            "product",
            "status",
            "product_id",
            "quantity",
            "total_price",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["total_price", "created_at", "updated_at"]

    def get_total_price(self, obj):
        return obj.total_price

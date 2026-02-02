from rest_framework import serializers

from ..models import Payment, Order


class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.PrimaryKeyRelatedField(
        source="order", queryset=Order.objects.all(), write_only=True, required=False
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "order",
            "order_id",
            "provider",
            "amount",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "order", "created_at", "updated_at"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if instance.order:
            data["order"] = {
                "id": str(instance.order.id),
                "status": instance.order.status,
                "total_price": instance.order.total_price,
            }
        return data

    def update(self, instance, validated_data):
        for attr in ["status", "amount"]:
            if attr in validated_data:
                setattr(instance, attr, validated_data[attr])
        instance.save()
        return instance

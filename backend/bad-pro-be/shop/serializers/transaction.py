import re
from rest_framework import serializers

from ..models import Transaction, Order


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            "id",
            "gateway",
            "transaction_date",
            "account_number",
            "sub_account",
            "transfer_type",
            "transfer_amount",
            "code",
            "content",
            "reference_code",
            "description",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_code(self, value):
        if not value:
            raise serializers.ValidationError(
                "Code is required for order identification"
            )

        match = re.search(r"DH(\d+)", value)
        if not match:
            raise serializers.ValidationError(
                "The transfer code is not in the correct format. Expected format: DH{order_id}"
            )
        return value

    def validate(self, data):
        code = data.get("code")
        match = re.search(r"DH(\d+)", code)
        order_id = int(match.group(1))

        try:
            order = Order.objects.get(id=order_id)
            data["order"] = order
        except Order.DoesNotExist:
            raise serializers.ValidationError(f"Order with ID {order_id} not found")

        return data

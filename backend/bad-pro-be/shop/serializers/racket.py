from rest_framework import serializers

from ..models import Racket


class RacketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Racket
        fields = [
            "id",
            "product",
            "stiffness",
            "weight",
            "balance_point",
            "grip_size",
            "length",
            "swing_weight",
            "max_tension",
            "suitable_for",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

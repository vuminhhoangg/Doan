from rest_framework import serializers

from ..models import Shuttlecock


class ShuttlecockSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shuttlecock
        fields = [
            "id",
            "product",
            "max_count",
            "speed",
            "material",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

from rest_framework import serializers

from ..models import RacketString


class RacketStringSerializer(serializers.ModelSerializer):
    class Meta:
        model = RacketString
        fields = [
            "id",
            "product",
            "diameter",
            "length",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

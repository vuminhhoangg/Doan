from rest_framework import serializers

from ..models import Sock


class SockSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sock
        fields = [
            "id",
            "product",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

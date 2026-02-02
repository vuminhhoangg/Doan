from rest_framework import serializers

from ..models import Feedback
from ..models import Product
from users.models import User


class UserSimpleSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "fullname", "avatar_urls"]


class ProductSimpleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "slug"]


class FeedbackSerializer(serializers.ModelSerializer):
    user = UserSimpleSerializer(read_only=True)
    product = ProductSimpleSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        source="product", queryset=Product.objects.all(), write_only=True
    )

    class Meta:
        model = Feedback
        fields = [
            "id",
            "user",
            "product",
            "product_id",
            "content",
            "rating",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "user", "product", "created_at", "updated_at"]

    def create(self, validated_data):
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data.pop("user", None)
        return super().update(instance, validated_data)

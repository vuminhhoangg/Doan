from rest_framework import serializers

from . import (
    RacketSerializer,
    RacketStringSerializer,
    ShoeSerializer,
    ShuttlecockSerializer,
    SockSerializer,
)
from .brand import BrandSerializer
from .category import CategorySerializer
from ..models import Product, Racket, Sock, Shoe, Shuttlecock, RacketString


class ProductSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    detail = serializers.SerializerMethodField()

    def get_detail(self, obj):
        detail_instance = obj.get_detail_instance()
        if not detail_instance:
            return None

        if isinstance(detail_instance, Racket):
            return RacketSerializer(detail_instance).data
        if isinstance(detail_instance, RacketString):
            return RacketStringSerializer(detail_instance).data
        if isinstance(detail_instance, Shoe):
            return ShoeSerializer(detail_instance).data
        if isinstance(detail_instance, Shuttlecock):
            return ShuttlecockSerializer(detail_instance).data
        if isinstance(detail_instance, Sock):
            return SockSerializer(detail_instance).data

        return None

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "code",
            "price",
            "brand",
            "category",
            "detail",
            "slug",
            "quantity",
            "rating",
            "colors",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

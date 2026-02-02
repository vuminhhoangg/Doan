from rest_framework import serializers


class ProductRecommendationRequestSerializer(serializers.Serializer):
    query = serializers.CharField(
        required=True, help_text="Natural language query in Vietnamese"
    )
    k = serializers.IntegerField(
        required=False,
        default=3,
        min_value=1,
        max_value=50,
        help_text="Number of products to return",
    )


class ProductRecommendationResponseSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    code = serializers.CharField()
    price = serializers.DecimalField(max_digits=12, decimal_places=0)
    brand_name = serializers.CharField()
    category_name = serializers.CharField()
    suitable_for = serializers.CharField(required=False, allow_blank=True)
    similarity_score = serializers.FloatField()
    quantity = serializers.IntegerField()
    colors = serializers.JSONField()
    slug = serializers.CharField()


class RecommendationResultSerializer(serializers.Serializer):
    query = serializers.CharField()
    results = ProductRecommendationResponseSerializer(many=True)
    count = serializers.IntegerField()
    answer = serializers.CharField()

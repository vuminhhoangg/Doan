from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from shop.serializers.recommendation import (
    ProductRecommendationRequestSerializer,
    RecommendationResultSerializer,
)
from shop.utils.generate import generate_product_context, generate_answer
from shop.utils.normalize import parse_price_range
from shop.utils.qdrant_embeddings import search_similar_products


class ProductRecommendationView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProductRecommendationRequestSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        query = serializer.validated_data["query"]
        k = serializer.validated_data.get("k", 3)
        filters = parse_price_range(query)

        try:
            results, brand, category = search_similar_products(query, filters=filters)
            context = generate_product_context(results)

            if not context:
                return Response(
                    {
                        "query": query,
                        "results": results,
                        "count": 0,
                        "answer": "Hiện tại chưa có sản phẩm phù hợp.",
                    }
                )
            answer = generate_answer(
                query,
                context,
                k,
                brand,
                category,
                filters.get("min_price"),
                filters.get("max_price"),
            )
            response_data = {
                "query": query,
                "results": results,
                "count": len(results),
                "answer": answer,
            }

            response_serializer = RecommendationResultSerializer(response_data)
            return Response(response_serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {
                    "error": f"Failed to get recommendations: {str(e)}",
                    "query": query,
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

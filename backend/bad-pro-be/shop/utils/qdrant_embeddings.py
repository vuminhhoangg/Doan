import shelve
from typing import List, Dict, Optional

from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
from qdrant_client.models import Filter, FieldCondition, Range, MatchValue
from sentence_transformers import SentenceTransformer

from bad_pro.settings.base import (
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSION,
    QDRANT_URL,
    QDRANT_COLLECTION_NAME,
    EMBED_CACHE_FILE,
)
from shop.models import Brand, Category
from shop.utils.normalize import extract_brand_and_category

_model_client = None
_qdrant_client = None


def get_qdrant_client():
    global _qdrant_client
    if _qdrant_client is None:
        _qdrant_client = QdrantClient(url=QDRANT_URL, timeout=30)
    return _qdrant_client


def get_model():
    global _model_client
    if _model_client is None:
        _model_client = SentenceTransformer(EMBEDDING_MODEL)
    return _model_client


def get_embedding(text: str) -> List[float]:
    key = str(text).strip()
    if not key:
        return [0.0] * EMBEDDING_DIMENSION

    with shelve.open(EMBED_CACHE_FILE, flag="c", writeback=False) as db:
        if key in db:
            return db[key]
        model = get_model()
        vec = model.encode(key).tolist()
        db[key] = vec
        return vec


def ensure_qdrant_collection():
    client = get_qdrant_client()
    try:
        client.get_collection(QDRANT_COLLECTION_NAME)
    except Exception:
        client.create_collection(
            collection_name=QDRANT_COLLECTION_NAME,
            vectors_config=VectorParams(
                size=EMBEDDING_DIMENSION,
                distance=Distance.COSINE,
            ),
        )


def build_product_embedding_text(p: Dict) -> str:
    return f"""
    Tên sản phẩm: {p.get("name", "")}
    Thương hiệu: {p.get("brand_name", "")}
    Danh mục: {p.get("category_name", "")}
    Phù hợp cho: {p.get("suitable_for", "")}
    """.strip()


def index_product(product_id: int, product_data: Dict):
    client = get_qdrant_client()
    text = build_product_embedding_text(product_data)
    embedding = get_embedding(text)
    client.upsert(
        collection_name=QDRANT_COLLECTION_NAME,
        points=[
            PointStruct(
                id=product_id,
                vector=embedding,
                payload=product_data,
            )
        ],
    )


def search_similar_products(query: str, filters: Optional[Dict] = None):
    client = get_qdrant_client()
    query_embedding = get_embedding(query)

    must_conditions = [FieldCondition(key="quantity", range=Range(gt=0))]
    BRANDS = [b.name.lower() for b in Brand.objects.all()]
    CATEGORIES = [c.name.lower() for c in Category.objects.all()]

    brand_filter, category_filter = extract_brand_and_category(
        query, BRANDS, CATEGORIES
    )

    if filters:
        if "min_price" in filters or "max_price" in filters:
            price_range = {}
            if "min_price" in filters:
                price_range["gte"] = filters["min_price"]
            if "max_price" in filters:
                price_range["lte"] = filters["max_price"]

            must_conditions.append(
                FieldCondition(key="price", range=Range(**price_range))
            )

    if brand_filter:
        must_conditions.append(
            FieldCondition(
                key="brand_name", match=MatchValue(value=brand_filter.lower())
            )
        )

    if category_filter:
        must_conditions.append(
            FieldCondition(
                key="category_name", match=MatchValue(value=category_filter.lower())
            )
        )

    qdrant_filter = Filter(must=must_conditions)

    results = client.query_points(
        collection_name=QDRANT_COLLECTION_NAME,
        query=query_embedding,
        limit=10,
        with_payload=True,
        query_filter=qdrant_filter,
    )

    products = []
    for result in results.points:
        product = result.payload.copy()
        product["similarity_score"] = result.score
        products.append(product)

    return products, brand_filter, category_filter


def delete_product_from_index(product_id: int):
    client = get_qdrant_client()
    try:
        ensure_qdrant_collection()
        client.delete(
            collection_name=QDRANT_COLLECTION_NAME,
            points_selector=[product_id],
        )
    except Exception as e:
        print(f"Error deleting product {product_id} from Qdrant: {str(e)}")


def clear_collection():
    client = get_qdrant_client()
    try:
        client.delete_collection(QDRANT_COLLECTION_NAME)
    except Exception:
        pass


def get_qdrant_stats():
    client = get_qdrant_client()
    try:
        collection_info = client.get_collection(QDRANT_COLLECTION_NAME)
        return {
            "collection_name": QDRANT_COLLECTION_NAME,
            "points_count": collection_info.points_count,
            "vector_size": EMBEDDING_DIMENSION,
        }
    except Exception as e:
        return {"error": str(e)}

from decouple import config

QDRANT_URL = config("QDRANT_URL", default="http://localhost:6333")
QDRANT_API_KEY = config("QDRANT_API_KEY", default=None)
QDRANT_COLLECTION_NAME = config("QDRANT_COLLECTION_NAME", default="products")

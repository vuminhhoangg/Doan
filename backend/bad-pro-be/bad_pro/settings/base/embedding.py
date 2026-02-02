import os

from decouple import config

EMBEDDING_API_KEY = config("EMBEDDING_API_KEY", default="")
EMBEDDING_MODEL = config("EMBEDDING_MODEL")
EMBEDDING_DIMENSION = config("EMBEDDING_DIMENSION", default=768, cast=int)
shelve_dir = os.path.join(
    os.path.dirname(
        os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ),
    "shelve_cache",
)
EMBED_CACHE_FILE = config(
    "EMBED_CACHE_FILE", default=os.path.join(shelve_dir, "embeddings_cache")
)

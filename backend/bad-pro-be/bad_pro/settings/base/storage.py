STORAGES = {
    # Backend for static files
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
}

THUMBNAIL_ALIASES = {
    "": {
        "small": {"size": (100, 100), "crop": True},
        "medium": {"size": (200, 200), "crop": True},
        "large": {"size": (300, 300), "crop": True},
    },
}

THUMBNAIL_BASEDIR = "thumbnails"

DEFAULT_FILE_STORAGE = "cloudinary_storage.storage.MediaCloudinaryStorage"

# Backend for media file uploads
STORAGES["default"] = {
    "BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage",
}

THUMBNAIL_DEFAULT_STORAGE = "cloudinary_storage.storage.MediaCloudinaryStorage"

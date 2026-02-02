"""
This configuration file overrides some necessary configs
to easily develop the app.
"""

from decouple import Csv

from .base import config  # noqa
from .base import INSTALLED_APPS, MIDDLEWARE

ALLOWED_HOSTS = ["*"]
# Ref: https://django-debug-toolbar.readthedocs.io/en/latest/installation.html
INSTALLED_APPS += [
    "debug_toolbar",
]
MIDDLEWARE += [
    "debug_toolbar.middleware.DebugToolbarMiddleware",
]

INTERNAL_IPS = ["127.0.0.1"]

CELERY_TASK_ALWAYS_EAGER = True
CSRF_TRUSTED_ORIGINS = config("CSRF_TRUSTED_ORIGINS", cast=Csv())
CORS_ALLOWED_ORIGINS = config("CORS_ALLOWED_ORIGINS", cast=Csv())
CORS_ALLOWED_ORIGIN_REGEXES = config("CORS_ALLOWED_ORIGIN_REGEXES", cast=Csv())

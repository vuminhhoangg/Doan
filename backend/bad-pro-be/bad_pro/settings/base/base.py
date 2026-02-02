"""
Django settings for BadPro System project.

For more information on this file, see
https://docs.djangoproject.com/en/5.0/topics/settings/

For the full list of settings and their values, see
https://docs.djangoproject.com/en/5.0/ref/settings/
"""

import os

from decouple import config


ENVIRONMENT = os.environ.get("ENVIRONMENT", "local")

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
)
SHELVE_DIR = os.path.join(BASE_DIR, "shelve_cache")
LOG_DIR = os.path.join(BASE_DIR, "logs")
os.makedirs(SHELVE_DIR, exist_ok=True)
os.makedirs(LOG_DIR, exist_ok=True)

# common settings
DEBUG = config("DEBUG", default=False, cast=bool)
SECRET_KEY = config("SECRET_KEY")
LOG_LEVEL = config("LOG_LEVEL", default="ERROR")
WSGI_APPLICATION = "wsgi.application"
ROOT_URLCONF = "urls"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
AUTH_USER_MODEL = "users.User"
ACCOUNT_USER_MODEL_USERNAME_FIELD = "email"

BACKEND_URL = config("BACKEND_URL", default="")
APP_URL = config("APP_URL", default="")

AUTHENTICATION_BACKENDS = [
    "users.backends.EmailBackend",
]

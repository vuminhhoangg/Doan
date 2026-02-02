from .base import BACKEND_URL

SWAGGER_SETTINGS = {
    "DEFAULT_INFO": "parrot_edu_backend.settings.base.swagger.DEFAULT_INFO",
    "SECURITY_DEFINITIONS": {
        "JWT": {"type": "apiKey", "name": "Authorization", "in": "header"},
        "Bearer": {
            "type": "apiKey",
            "name": "Authorization",
            "in": "header",
            "description": "Nhập token dạng: Bearer <your_token>",
        },
    },
    "USE_SESSION_AUTH": False,
    # 'LOGIN_URL': 'login',
    # 'LOGOUT_URL': 'logout',
    "VALIDATOR_URL": None,
}

if BACKEND_URL:
    SWAGGER_SETTINGS["DEFAULT_API_URL"] = BACKEND_URL

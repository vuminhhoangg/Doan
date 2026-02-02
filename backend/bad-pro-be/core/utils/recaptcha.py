import logging
from typing import TypedDict

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class ReCaptchaVerificationResponse(TypedDict):
    success: bool
    score: float = None


def validate_token(token: str) -> bool:
    if not settings.GOOGLE_RECAPTCHA_ENABLED:
        return True

    data = {
        "secret": settings.GOOGLE_RECAPTCHA_SECRET_KEY,
        "response": token,
    }

    try:
        request_post = requests.post(
            "https://www.google.com/recaptcha/api/siteverify", data=data
        )
        result: ReCaptchaVerificationResponse = request_post.json()
    except Exception:
        logger.error("Failed to validate reCaptcha token.", exc_info=True)
        return False

    if not result["success"]:
        return False

    # Only check for score if token is response of reCaptcha v3
    if "score" not in result:
        return True
    return result["score"] >= settings.RECAPTCHA_REQUIRED_SCORE

from .base import config


TOKEN_VALID_IN_MINUTES = config("TOKEN_VALID_IN_MINUTES", cast=int, default=5)
OTP_MAX_OUT_WAIT_TIME = config("OTP_MAX_OUT_WAIT_TIME", cast=int, default=60)

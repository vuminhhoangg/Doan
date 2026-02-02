from django.db import models

from ..utils import generate_otp


class OTPTokenManager(models.Manager):
    def create(self, user, **extra_fields):
        # Remove old tokens for the same user & purpose
        otp_for = extra_fields.get("otp_for")
        if otp_for:
            self.filter(user=user, otp_for=otp_for).delete()

        otp = generate_otp()
        # fallback to user's email if not explicitly provided
        extra_fields.setdefault("email", user.email)

        token = self.model(user=user, otp=otp, **extra_fields)
        token.save()

        return token

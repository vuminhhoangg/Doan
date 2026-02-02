from datetime import datetime, timezone

from django.db import models
from django.template.loader import render_to_string
from django.utils.translation import gettext_lazy as _

from core.models import BaseModel
from bad_pro import settings

from ..constants import OTPFor
from ..managers import OTPTokenManager


class OTPToken(BaseModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    email = models.EmailField(_("Email address"), null=True, blank=True)
    otp = models.CharField(max_length=6, null=True, blank=True)
    otp_for = models.CharField(max_length=100, choices=OTPFor.CHOICES)

    objects = OTPTokenManager()

    @property
    def email_message(self):
        return {
            "plaintext": "%s %s" % (OTPFor.TEMPLATES[self.otp_for], self.otp),
            "html": self.html_content,
            "subject": "Your BadPro Verification Code",
        }

    @property
    def html_template(self):
        return "emails/otp/token.html"

    @property
    def html_content(self):
        context = {
            "fullname": self.user.fullname or self.user.username,
            "username": self.user.username,
            "action": self.otp_for,
            "otp": self.otp,
            "expire_in": settings.TOKEN_VALID_IN_MINUTES,
        }
        return render_to_string(self.html_template, context)

    @property
    def is_valid(self):
        lifespan_in_seconds = float(settings.TOKEN_VALID_IN_MINUTES * 60)
        now = datetime.now(timezone.utc)
        time_diff = now - self.created_at
        time_diff = time_diff.total_seconds()
        if time_diff >= lifespan_in_seconds:
            return False
        return True

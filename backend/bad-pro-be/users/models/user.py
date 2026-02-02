import datetime

from cloudinary.models import CloudinaryField
from django.conf import settings
from django.contrib.auth.base_user import AbstractBaseUser
from django.contrib.auth.models import PermissionsMixin
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from core.models import BaseModel
from users.utils.cloudinary import cloudinary_transform
from ..constants import UserRole
from ..managers import UserManager


class User(BaseModel, AbstractBaseUser, PermissionsMixin):
    username = models.CharField(max_length=255, unique=True, blank=True, null=True)
    phone = models.CharField(max_length=30)
    avatar = CloudinaryField("image", folder="user/avatars/", blank=True, null=True)
    email = models.EmailField(_("email address"), null=True, blank=True, unique=True)
    fullname = models.CharField(max_length=255, blank=True, null=True)
    password = models.CharField(max_length=255, null=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    role = models.CharField(
        max_length=100, choices=UserRole.CHOICES, default=UserRole.CUSTOMER, null=True
    )
    max_otp_try = models.IntegerField(default=3)
    otp_max_out = models.DateTimeField(blank=True, null=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return "{}({})".format(self.fullname, self.email or "")

    @property
    def avatar_urls(self):
        if not self.avatar:
            return None
        url = self.avatar.url if hasattr(self.avatar, "url") else self.avatar

        return {
            "original": url,
            "small": cloudinary_transform(url, "w_100,h_100,c_fill"),
            "medium": cloudinary_transform(url, "w_200,h_200,c_fill"),
            "large": cloudinary_transform(url, "w_300,h_300,c_fill"),
        }

    def is_max_otp_reach(self):
        return (
            self.max_otp_try <= 0
            and self.otp_max_out
            and timezone.now() < self.otp_max_out
        )

    def set_otp_try_out(self):
        max_otp_try = self.max_otp_try - 1
        self.max_otp_try = max_otp_try

        if max_otp_try == 0:
            self.otp_max_out = timezone.now() + datetime.timedelta(
                minutes=settings.OTP_MAX_OUT_WAIT_TIME
            )
        elif max_otp_try < 0:
            self.max_otp_try = 3
        else:
            self.otp_max_out = None

        self.save(update_fields=["max_otp_try", "otp_max_out"])

    def clear_otp_try_out(self):
        self.max_otp_try = 3
        self.otp_max_out = None
        self.save(update_fields=["max_otp_try", "otp_max_out"])

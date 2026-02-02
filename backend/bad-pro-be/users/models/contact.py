from django.db import models
from django.utils.translation import gettext_lazy as _

from core.models import BaseModel


class Contact(BaseModel):
    email = models.EmailField(_("email address"), null=True, blank=True, unique=True)
    fullname = models.CharField(max_length=255, blank=True, null=True)
    phone = models.CharField(max_length=30)
    title = models.CharField(max_length=255)
    content = models.TextField()
    user = models.OneToOneField(
        "User", on_delete=models.SET_NULL, null=True, blank=True
    )

    def __str__(self):
        return self.title

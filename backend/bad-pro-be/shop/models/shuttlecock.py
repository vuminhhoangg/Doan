from django.db import models

from core.models import BaseModel


class Shuttlecock(BaseModel):
    product = models.OneToOneField("Product", on_delete=models.CASCADE)

    max_count = models.CharField(max_length=120)
    speed = models.CharField(max_length=255)
    material = models.CharField(max_length=255)

    def __str__(self):
        return self.product.name

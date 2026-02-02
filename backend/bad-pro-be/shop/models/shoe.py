from django.db import models

from core.models import BaseModel


class Shoe(BaseModel):
    product = models.OneToOneField("Product", on_delete=models.CASCADE)

    def __str__(self):
        return self.product.name

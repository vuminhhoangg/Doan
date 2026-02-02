from django.db import models

from core.models import BaseModel


class RacketString(BaseModel):
    product = models.OneToOneField("Product", on_delete=models.CASCADE)

    diameter = models.CharField(max_length=255)  # độ dày (mm)
    length = models.CharField(max_length=255)  # chiều dài cuộn
    material = models.CharField(max_length=255)  # chất liệu
    max_tension = models.CharField(max_length=255)  # sức căng tối đa

    def __str__(self):
        return self.product.name

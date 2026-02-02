from django.db import models

from core.models import BaseModel


class Racket(BaseModel):
    product = models.OneToOneField("Product", on_delete=models.CASCADE)

    stiffness = models.CharField(max_length=255)  # độ cứng
    weight = models.CharField(max_length=255)  # trọng lượng
    balance_point = models.CharField(max_length=255)  # điểm cân bằng
    grip_size = models.CharField(max_length=255)  # chu vi cán
    length = models.CharField(max_length=255)  # chiều dài
    swing_weight = models.CharField(max_length=255)  # swing weight
    max_tension = models.CharField(max_length=255)  # sức căng tối đa
    suitable_for = models.TextField()  # đối tượng phù hợp

    def __str__(self):
        return self.product.name

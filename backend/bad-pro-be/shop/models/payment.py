from django.db import models

from shop.constants import PaymentMethod
from shop.constants.payment_status import PaymentStatus
from core.models import BaseModel


class Payment(BaseModel):
    order = models.OneToOneField(
        "Order", on_delete=models.CASCADE, related_name="payment"
    )
    provider = models.CharField(max_length=20, choices=PaymentMethod.CHOICES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=20, choices=PaymentStatus.CHOICES, default=PaymentStatus.PENDING
    )

    def __str__(self):
        return f"Payment {self.order.id} - {self.provider} ({self.status})"

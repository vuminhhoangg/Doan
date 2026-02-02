from django.db import models

from shop.constants import PaymentMethod, OrderStatus
from core.models import BaseModel


class Order(BaseModel):
    id = models.BigAutoField(primary_key=True, unique=True)
    user = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, null=True, related_name="orders"
    )
    status = models.CharField(
        max_length=20, choices=OrderStatus.CHOICES, default=OrderStatus.PENDING
    )
    payment_method = models.CharField(
        max_length=20, choices=PaymentMethod.CHOICES, blank=True, null=True
    )
    total_price = models.DecimalField(max_digits=12, decimal_places=0, default=0)
    shipping_address = models.TextField(blank=True, null=True)
    note = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.email if self.user else 'Anonymous'}"

    def calculate_total_price(self):
        total = sum(item.total_price for item in self.items.all())
        self.total_price = total
        return self.total_price

    def save(self, *args, **kwargs):
        # self.calculate_total_price()
        super().save(*args, **kwargs)

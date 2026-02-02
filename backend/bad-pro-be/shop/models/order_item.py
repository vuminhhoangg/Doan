from django.db import models
from core.models import BaseModel
from shop.constants import OrderStatus


class OrderItem(BaseModel):
    order = models.ForeignKey(
        "Order", on_delete=models.CASCADE, related_name="items", blank=True, null=True
    )
    product = models.ForeignKey("Product", on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    user = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, null=True, related_name="order_items"
    )
    info = models.TextField(blank=True, null=True, default="")
    status = models.CharField(
        max_length=20, choices=OrderStatus.CHOICES, default=OrderStatus.PENDING
    )

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"

    @property
    def total_price(self):
        return self.product.price * self.quantity

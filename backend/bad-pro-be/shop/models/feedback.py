from django.db import models

from core.models import BaseModel


class Feedback(BaseModel):
    user = models.ForeignKey(
        "users.User", on_delete=models.CASCADE, related_name="product_feedbacks"
    )
    product = models.ForeignKey(
        "Product", on_delete=models.CASCADE, related_name="feedbacks"
    )
    content = models.TextField()
    rating = models.PositiveIntegerField(default=5)

    def __str__(self):
        return f"Feedback from {self.user.username} ({self.rating}★)"

from django.db import models

from autoslug import AutoSlugField

from . import Racket, Shoe, Sock, Shuttlecock, RacketString, Feedback
from core.models import BaseModel

CATEGORY_DETAIL_MODEL = {
    "vot-cau-long": Racket,
    "giay-cau-long": Shoe,
    "tat-cau-long": Sock,
    "qua-cau-long": Shuttlecock,
    "cuoc-dan-vot-cau-long": RacketString,
}


class Product(BaseModel):
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=100, unique=True)
    price = models.DecimalField(max_digits=12, decimal_places=0)
    brand = models.ForeignKey("Brand", on_delete=models.CASCADE)
    category = models.ForeignKey("Category", on_delete=models.CASCADE)
    slug = AutoSlugField(populate_from="name", unique=True)
    quantity = models.IntegerField(default=0)
    colors = models.JSONField(default=list)

    def __str__(self):
        return self.name

    def get_detail_instance(self):
        model = CATEGORY_DETAIL_MODEL.get(self.category.code)
        if not model:
            return None

        try:
            return model.objects.get(product=self)
        except model.DoesNotExist:
            return None

    @property
    def rating(self):
        feedbacks = Feedback.objects.filter(product=self)
        total = len(feedbacks)
        if total == 0:
            return {
                "total": 0,
                "rate": 0,
            }

        rate = sum(feedbacks.values_list("rating", flat=True))
        return {
            "total": total,
            "rate": rate / total,
        }

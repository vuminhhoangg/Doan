from django.db import models

from core.models import BaseModel


class Transaction(BaseModel):
    user = models.ForeignKey(
        "users.User",
        on_delete=models.CASCADE,
        related_name="transactions",
        null=True,
        blank=True,
    )
    gateway = models.CharField(max_length=100, null=False)
    transaction_date = models.DateTimeField(null=False)
    account_number = models.CharField(max_length=100, null=True, blank=True)
    sub_account = models.CharField(max_length=250, null=True, blank=True)
    transfer_type = models.CharField(max_length=100, null=False)
    transfer_amount = models.DecimalField(max_digits=20, decimal_places=0, null=False)
    code = models.CharField(max_length=250, null=True, blank=True)
    content = models.TextField(null=True, blank=True)
    reference_code = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Transaction {self.id} - {self.gateway} - {self.transfer_amount}"

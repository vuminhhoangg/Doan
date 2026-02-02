"""
Generate dummy Order data for the admin revenue dashboard.
Runs on application startup; replaces all existing orders with fresh dummy data.
"""

import random
from datetime import datetime, timedelta
from decimal import Decimal

from django.db import transaction
from django.utils import timezone

from shop.constants import OrderStatus, PaymentMethod
from shop.models import Order


def generate_revenue_dashboard_dummy_data() -> int:
    """
    Create dummy orders spread over the current week, month, and year
    so the admin revenue dashboard shows sample data.

    Deletes all existing orders first; overriding existing data is allowed.
    Returns the number of orders created.
    """
    today = timezone.localdate()
    orders_to_create = []

    # Statuses that count toward revenue in order_statistics
    revenue_statuses = [OrderStatus.PAID, OrderStatus.COMPLETED, OrderStatus.SHIPPING]
    payment_methods = [PaymentMethod.COD, PaymentMethod.BANKING]

    # Build list of (date, count) for orders: current week, then rest of month, then rest of year
    # Current week: 1–3 orders per day
    week_start = today - timedelta(days=today.weekday())
    for day_offset in range(7):
        date = week_start + timedelta(days=day_offset)
        if date <= today:
            for _ in range(random.randint(1, 3)):
                orders_to_create.append(date)

    # Current month (days before this week): 0–2 orders per day
    month_start = today.replace(day=1)
    day = month_start
    while day < week_start:
        for _ in range(random.randint(0, 2)):
            orders_to_create.append(day)
        day += timedelta(days=1)

    # Earlier months this year: 1–4 orders per month
    for month in range(1, today.month):
        for _ in range(random.randint(1, 4)):
            # Pick a random day in that month
            if month == 2:
                day_in_month = random.randint(1, 28)
            elif month in (4, 6, 9, 11):
                day_in_month = random.randint(1, 30)
            else:
                day_in_month = random.randint(1, 31)
            try:
                date = today.replace(month=month, day=day_in_month)
                orders_to_create.append(date)
            except ValueError:
                date = today.replace(month=month, day=1)
                orders_to_create.append(date)

    # Shuffle so we don't have obvious patterns
    random.shuffle(orders_to_create)

    # Build Order instances (no updated_at/created_at yet – set after create)
    order_instances = []
    for order_date in orders_to_create:
        # Combine date with a time during the day (date has no hour/minute/second)
        naive_dt = datetime.combine(
            order_date,
            datetime.min.time().replace(
                hour=random.randint(9, 20),
                minute=random.randint(0, 59),
                second=random.randint(0, 59),
            ),
        )
        order_dt = timezone.make_aware(naive_dt)
        status = random.choice(revenue_statuses)
        payment_method = random.choice(payment_methods)
        total_price = Decimal(random.randint(50, 500) * 1000)  # 50k–500k
        order = Order(
            user=None,
            status=status,
            payment_method=payment_method,
            total_price=total_price,
            shipping_address="Dummy address",
            note="Dummy order for dashboard",
        )
        order._dummy_updated_at = order_dt
        order_instances.append(order)

    with transaction.atomic():
        Order.objects.all().delete()
        created = Order.objects.bulk_create(order_instances)
        # Set created_at/updated_at so stats group correctly (bypass auto_now)
        for order, inst in zip(created, order_instances):
            order.updated_at = inst._dummy_updated_at
            order.created_at = inst._dummy_updated_at
        Order.objects.bulk_update(created, ["updated_at", "created_at"])

    return len(created)

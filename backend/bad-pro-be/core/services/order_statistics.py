import calendar
from datetime import timedelta

from django.db.models import Count, Sum, Q
from django.db.models.functions import ExtractWeekDay, ExtractDay, ExtractMonth
from django.utils import timezone

from shop.constants import OrderStatus, PaymentMethod
from shop.models import Order

BASE_PAID_STATUSES = [
    OrderStatus.PAID,
    OrderStatus.COMPLETED,
]

BANKING_EXTRA_STATUSES = [
    OrderStatus.SHIPPING,
]


def get_current_week_range():
    today = timezone.localdate()
    start = today - timedelta(days=today.weekday())
    end = start + timedelta(days=6)
    return start, end


def get_current_month_range():
    today = timezone.localdate()
    start = today.replace(day=1)
    if today.month == 12:
        end = today.replace(year=today.year + 1, month=1, day=1) - timedelta(days=1)
    else:
        end = today.replace(month=today.month + 1, day=1) - timedelta(days=1)
    return start, end


def weekly_stats():
    start, end = get_current_week_range()
    qs = (
        Order.objects.filter(
            updated_at__date__range=(start, end),
        )
        .filter(
            Q(
                payment_method=PaymentMethod.BANKING,
                status__in=BASE_PAID_STATUSES + BANKING_EXTRA_STATUSES,
            )
            | Q(
                ~Q(payment_method=PaymentMethod.BANKING),
                status__in=BASE_PAID_STATUSES,
            )
        )
        .annotate(weekday=ExtractWeekDay("updated_at"))
        .values("weekday")
        .annotate(
            order_count=Count("id"),
            revenue=Sum("total_price"),
        )
    )
    data = {x["weekday"]: x for x in qs}
    result = []
    for day in range(1, 8):
        if day in data:
            d = data[day]
        else:
            d = {"weekday": day, "order_count": 0, "revenue": 0}

        actual_date = start + timedelta(days=day - 1)
        d["label"] = f"Day {actual_date.day}/{actual_date.month}"
        result.append(d)
    return result


def daily_stats():
    start, end = get_current_month_range()
    qs = (
        Order.objects.filter(
            updated_at__date__range=(start, end),
        )
        .filter(
            Q(
                payment_method=PaymentMethod.BANKING,
                status__in=BASE_PAID_STATUSES + BANKING_EXTRA_STATUSES,
            )
            | Q(
                ~Q(payment_method=PaymentMethod.BANKING),
                status__in=BASE_PAID_STATUSES,
            )
        )
        .annotate(day=ExtractDay("updated_at"))
        .values("day")
        .annotate(order_count=Count("id"), revenue=Sum("total_price"))
    )
    data = {x["day"]: x for x in qs}
    result = []
    for day in range(1, end.day + 1):
        if day in data:
            d = data[day]
        else:
            d = {"day": day, "order_count": 0, "revenue": 0}
        d["label"] = f"Day {day}/{start.month}"
        result.append(d)
    return result


def monthly_stats():
    today = timezone.localdate()
    qs = (
        Order.objects.filter(
            updated_at__year=today.year,
        )
        .filter(
            Q(
                payment_method=PaymentMethod.BANKING,
                status__in=BASE_PAID_STATUSES + BANKING_EXTRA_STATUSES,
            )
            | Q(
                ~Q(payment_method=PaymentMethod.BANKING),
                status__in=BASE_PAID_STATUSES,
            )
        )
        .annotate(month=ExtractMonth("updated_at"))
        .values("month")
        .annotate(order_count=Count("id"), revenue=Sum("total_price"))
    )
    data = {x["month"]: x for x in qs}
    result = []
    for month in range(1, 13):
        if month in data:
            m = data[month]
        else:
            m = {"month": month, "order_count": 0, "revenue": 0}
        m["label"] = calendar.month_name[month]
        result.append(m)
    return result

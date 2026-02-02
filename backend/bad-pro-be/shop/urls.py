from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CreateQrAPIView
from .views.brand import BrandViewSet
from .views.category import CategoryViewSet
from .views.product import ProductViewSet
from .views.racket import RacketViewSet
from .views.shoe import ShoeViewSet
from .views.sock import SockViewSet
from .views.shuttlecock import ShuttlecockViewSet
from .views.racket_string import RacketStringViewSet
from .views.feedback import FeedbackViewSet
from .views.order import OrderViewSet, OrderWebhookAPIView, OrderStatusAPIView
from .views.order_item import OrderItemViewSet
from .views.payment import PaymentViewSet
from .views.transaction import TransactionViewSet
from .views.recommendation import ProductRecommendationView

app_name = "shop"

router = DefaultRouter()
router.register("brands", BrandViewSet, basename="brand")
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")
router.register("rackets", RacketViewSet, basename="racket")
router.register("shoes", ShoeViewSet, basename="shoe")
router.register("socks", SockViewSet, basename="sock")
router.register("shuttlecocks", ShuttlecockViewSet, basename="shuttlecock")
router.register("racket-strings", RacketStringViewSet, basename="racket_string")
router.register("feedbacks", FeedbackViewSet, basename="feedback")
router.register("orders", OrderViewSet, basename="order")
router.register("order-items", OrderItemViewSet, basename="order_item")
router.register("payments", PaymentViewSet, basename="payment")
router.register("transactions", TransactionViewSet, basename="transaction")

urlpatterns = [
    path("", include(router.urls)),
    path("payment/create-qr/", CreateQrAPIView.as_view(), name="create-qr"),
    path(
        "order/webhook/", OrderWebhookAPIView.as_view(), name="order_webhook_receiver"
    ),
    path("order/status/", OrderStatusAPIView.as_view(), name="order_status"),
    path(
        "recommendations/",
        ProductRecommendationView.as_view(),
        name="product_recommendations",
    ),
]

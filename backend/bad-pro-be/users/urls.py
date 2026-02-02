from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    LoginView,
    PasswordResetConfirmView,
    SendOTPView,
    VerifyOTPView,
    ProfileViewSet,
    TokenVerifyView,
    TokenRefreshView,
    RegisterView,
    LogoutView,
    RegisterConfirmView,
    ContactViewSet,
)

app_name = "user"

router = DefaultRouter()
router.register("me", ProfileViewSet, basename="me")
router.register("contacts", ContactViewSet, basename="contacts")

urlpatterns = [
    path("login/", LoginView.as_view(), name="rest-login"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("send-otp/", SendOTPView.as_view(), name="send-otp"),
    path("verify-otp/", VerifyOTPView.as_view(), name="verify-otp"),
    path("reset-password/", PasswordResetConfirmView.as_view(), name="reset-password"),
    path("register/", RegisterView.as_view(), name="register"),
    path("register/confirm/", RegisterConfirmView.as_view(), name="register_confirm"),
    path("token/verify/", TokenVerifyView.as_view(), name="token_verify"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("", include(router.urls)),
]

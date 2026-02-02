from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt import views as jwt_views
from rest_framework_simplejwt.tokens import RefreshToken

from ..serializers import (
    TokenRefreshSerializer,
    TokenVerifySerializer,
    LoginResponseSerializer,
    LogoutSerializer,
)


class LoginView(jwt_views.TokenObtainPairView):
    @swagger_auto_schema(
        responses={
            201: LoginResponseSerializer(),
        }
    )
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class LogoutView(APIView):
    @swagger_auto_schema(
        request_body=LogoutSerializer,
        responses={
            200: "Đăng xuất thành công.",
        },
    )
    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            return Response(status=status.HTTP_400_BAD_REQUEST)
        return Response({"message": "Đăng xuất thành công."}, status=status.HTTP_200_OK)


class TokenRefreshView(jwt_views.TokenRefreshView):
    serializer_class = TokenRefreshSerializer


class TokenVerifyView(jwt_views.TokenVerifyView):
    serializer_class = TokenVerifySerializer

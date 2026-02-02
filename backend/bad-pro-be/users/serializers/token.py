from django.contrib.auth import authenticate
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers
from rest_framework_simplejwt import serializers as jwt_serializers
from rest_framework_simplejwt.exceptions import AuthenticationFailed, TokenError
from rest_framework_simplejwt.tokens import RefreshToken, UntypedToken

from ..models import User


class LoginResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    def validate(self, attrs):
        self.token = attrs["refresh"]
        return attrs

    def save(self, **kwargs):
        try:
            token = RefreshToken(self.token)
            token.blacklist()
        except TokenError:
            raise serializers.ValidationError("Mã làm mới không đúng")


class TokenObtainPairSerializer(jwt_serializers.TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, account):
        token = super().get_token(account)
        token["role"] = account.role
        return token

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        user = authenticate(
            request=self.context.get("request"), email=email, password=password
        )

        if not user:
            raise serializers.ValidationError(
                {"detail": "Email hoặc mật khẩu không đúng."}
            )

        if not user.is_active:
            raise serializers.ValidationError(
                {"detail": "Tài khoản của bạn chưa được kích hoạt."}
            )
        data = super().validate(attrs)

        return data


class TokenRefreshSerializer(jwt_serializers.TokenRefreshSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)  # Perform the default validation
        refresh_token = attrs["refresh"]

        # Decode the refresh token to extract the user ID
        try:
            token = RefreshToken(refresh_token)
            user_id = token["user_id"]
            User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise AuthenticationFailed(
                _("Tài khoản không tồn tại. Yêu cầu mã làm mới bị từ chối.")
            )

        return data


class TokenVerifySerializer(jwt_serializers.TokenVerifySerializer):
    def validate(self, attrs):
        data = super().validate(attrs)  # Perform the default token validation

        # Decode the token to extract user information
        try:
            token = UntypedToken(attrs["token"])
            user_id = token["user_id"]
            User.objects.get(id=user_id)
        except User.DoesNotExist:
            raise AuthenticationFailed(
                _("Tài khoản không tồn tại. Xác minh mã thất bại.")
            )

        return data

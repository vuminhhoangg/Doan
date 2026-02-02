from django.utils.translation import gettext_lazy as _
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.mixins import ListModelMixin
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

from core.views import SimpleSuccessResponseSchema, BaseSerializerPostView
from ..models import User
from ..serializers import (
    PasswordChangeSerializer,
    PasswordResetConfirmSerializer,
    ProfileSerializer,
    ProfileUpdateSerializer,
    ChangeEmailConfirmSerializer,
    ChangeEmailSerializer,
    RegisterSerializer,
    RegisterConfirmSerializer,
)


class ProfileViewSet(ListModelMixin, GenericViewSet):
    """
    Profile information.
    """

    queryset = User.objects.all()
    filter_backends = []

    def get_queryset(self):
        return super().get_queryset().filter(id=self.request.user.id)

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        mapping = {
            "update_profile": ProfileUpdateSerializer,
            "change_password": PasswordChangeSerializer,
            "reset_password": PasswordResetConfirmSerializer,
            "change_email": ChangeEmailSerializer,
            "change_email_confirm": ChangeEmailConfirmSerializer,
        }
        serializer_class = mapping.get(self.action)
        if serializer_class:
            return serializer_class
        return ProfileSerializer

    def get_permissions(self):
        if self.action == "reset_password":
            return [AllowAny()]
        return [IsAuthenticated()]

    @swagger_auto_schema(responses={200: ProfileSerializer()})
    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(instance=request.user)
        return Response(serializer.data)

    @swagger_auto_schema(responses={200: ProfileSerializer()})
    @action(
        methods=["patch"],
        detail=False,
        url_path="update-profile",
        parser_classes=[MultiPartParser, FormParser],
    )
    def update_profile(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        user.refresh_from_db()
        return Response(
            ProfileSerializer(instance=user, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )

    @swagger_auto_schema(responses={200: SimpleSuccessResponseSchema})
    @action(methods=["post"], detail=False, url_path="change-password")
    def change_password(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": _("Mật khẩu của bạn đã được cập nhật.")},
            status=status.HTTP_200_OK,
        )

    @swagger_auto_schema(responses={200: SimpleSuccessResponseSchema})
    @action(methods=["post"], detail=False, url_path="reset-password")
    def reset_password(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": _("Mật khẩu của bạn đã được cài lại với mật khẩu mới.")},
            status=status.HTTP_200_OK,
        )

    @swagger_auto_schema(responses={200: SimpleSuccessResponseSchema})
    @action(methods=["post"], detail=False, url_path="change-email")
    def change_email(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": _("OTP đã được gửi cho email mới của bạn.")},
            status=status.HTTP_200_OK,
        )

    @swagger_auto_schema(responses={200: SimpleSuccessResponseSchema})
    @action(methods=["post"], detail=False, url_path="change-email-confirm")
    def change_email_confirm(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": _("Email của bạn đã được cập nhật.")}, status=status.HTTP_200_OK
        )


class PasswordResetConfirmView(BaseSerializerPostView):
    """
    Confirm reset password request.
    """

    permission_classes = (AllowAny,)
    serializer_class = PasswordResetConfirmSerializer
    response_message = _("Mật khẩu đã được cài lại với mật khẩu mới.")


class RegisterView(BaseSerializerPostView):
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer
    response_message = _("Đăng kí thành công. Kiểm tra email của bạn để lấy OTP.")


class RegisterConfirmView(BaseSerializerPostView):
    permission_classes = (AllowAny,)
    serializer_class = RegisterConfirmSerializer
    response_message = _("Tài khoản của bạn đã được xác thực. Bạn đã có thể đăng nhập.")

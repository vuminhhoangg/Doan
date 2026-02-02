from django.db.transaction import atomic
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from ..constants import OTPFor
from ..models import User, OTPToken
from ..utils import send_otp


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = read_only_fields = [
            "id",
            "username",
            "fullname",
            "email",
            "role",
            "phone",
            "avatar_urls",
            "is_active",
            "is_staff",
            "created_at",
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)


class ProfileUpdateSerializer(serializers.Serializer):
    fullname = serializers.CharField()
    phone = serializers.CharField()
    username = serializers.CharField()
    avatar = serializers.ImageField(required=False)

    class Meta:
        fields = ["fullname", "phone", "avatar", "username"]

    @atomic
    def save(self):
        user = self.context["request"].user
        user.fullname = self.validated_data["fullname"]
        user.phone = self.validated_data["phone"]
        user.username = self.validated_data["username"]

        if "avatar" in self.validated_data:
            user.avatar = self.validated_data.get("avatar")
            user.save(update_fields=["fullname", "phone", "username", "avatar", "updated_at"])
        else:
            user.save(update_fields=["fullname", "phone", "username", "updated_at"])

        return user


class PasswordChangeSerializer(serializers.Serializer):
    default_error_messages = {
        "password_incorrect": _("Mật khẩu hiện tại không đúng"),
        "pass_miss_match": _("Mật khẩu xác nhận không khớp"),
    }
    old_password = serializers.CharField(max_length=128)
    new_password = serializers.CharField(max_length=128, min_length=6)
    confirm_password = serializers.CharField(max_length=128, min_length=6)

    def validate_old_password(self, value):
        request = self.context["request"]

        if not request.user.check_password(value):
            self.fail("password_incorrect")
        return value

    def validate(self, data):
        data = super(PasswordChangeSerializer, self).validate(data)

        if data["new_password"] != data["confirm_password"]:
            self.fail("pass_miss_match")

        return data

    def save(self):
        user = self.context["request"].user
        new_password = self.validated_data["new_password"]
        user.set_password(new_password)
        user.save(update_fields=["password"])


class PasswordResetConfirmSerializer(serializers.Serializer):
    default_error_messages = {
        "phone_miss": _("Thiếu số điện thoại"),
        "email_miss": _("Thiếu email"),
        "not_exist": _("Người dùng không tồn tại"),
        "invalid_otp": _("OTP không đúng"),
    }

    otp_token = serializers.CharField(required=True)
    email = serializers.CharField(required=False)
    new_password = serializers.CharField(max_length=128, min_length=5)

    def validate(self, data):
        data = super(PasswordResetConfirmSerializer, self).validate(data)

        if not data.get("email"):
            self.fail("email_miss")

        try:
            self.user = User.objects.get(email=data["email"])
        except User.DoesNotExist:
            self.fail("not_exist")

        try:
            self.otp = OTPToken.objects.get(
                user=self.user,
                otp=data["otp_token"],
                otp_for=OTPFor.RESET_PASSWORD,
            )
        except OTPToken.DoesNotExist:
            self.fail("invalid_otp")

        if not self.otp.is_valid:
            self.fail("invalid_otp")

        return data

    @atomic
    def save(self):
        new_password = self.validated_data["new_password"]
        self.user.set_password(new_password)
        self.user.save(update_fields=["password"])

        self.otp.delete()
        self.user.clear_otp_try_out()


class ChangeEmailSerializer(serializers.Serializer):
    default_error_messages = {
        "email_exists": _("Email đã tồn tại!"),
        "email_same": _("Email giống với email hiện tại của bạn"),
        "max_otp_reach": _("Quá lần thử OTP. Vui lòng thử lại sau"),
    }
    new_email = serializers.EmailField(required=True)

    def validate(self, data):
        self.user = self.context["request"].user

        if self.user.email == data["new_email"]:
            self.fail("email_same")

        user = (
            User.objects.exclude(pk=self.user.pk)
            .filter(email=data["new_email"])
            .first()
        )

        if user:
            self.fail("email_exists")

        if self.user.is_max_otp_reach():
            self.fail("max_otp_reach")

        return data

    def save(self):
        otp = OTPToken.objects.create(
            self.context["request"].user,
            email=self.validated_data["new_email"],
            otp_for=OTPFor.UPDATE_EMAIL,
        )
        send_otp(otp)


class ChangeEmailConfirmSerializer(serializers.Serializer):
    default_error_messages = {
        "invalid_otp": _("OTP không đúng"),
    }
    otp = serializers.CharField(required=True)

    def validate(self, data):
        try:
            self.otp = OTPToken.objects.get(
                user=self.context["request"].user,
                otp=data["otp"],
                otp_for=OTPFor.UPDATE_EMAIL,
            )
        except OTPToken.DoesNotExist:
            self.fail("invalid_otp")

        if not self.otp.is_valid or not self.otp.email:
            self.fail("invalid_otp")

        return data

    def save(self):
        user = self.context["request"].user
        user.email = self.otp.email
        user.save()
        user.clear_otp_try_out()


class RegisterSerializer(serializers.Serializer):
    fullname = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=5)
    phone = serializers.CharField()

    default_error_messages = {
        "email_exists": _("Email đã tồn tại!"),
        "phone_exists": _("Số điện thọai đã tồn tại!"),
    }

    def validate(self, data):
        if User.objects.filter(email=data["email"]).exists():
            self.fail("email_exists")

        if User.objects.filter(phone=data["phone"]).exists():
            self.fail("phone_exists")

        return data

    def create(self, validated_data):
        user = User(
            fullname=validated_data["fullname"],
            email=validated_data["email"],
            phone=validated_data["phone"],
            is_active=False,
        )
        user.set_password(validated_data["password"])
        user.save()

        otp = OTPToken.objects.create(user, email=user.email, otp_for=OTPFor.REGISTER)
        send_otp(otp)

        return user


class RegisterConfirmSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp_token = serializers.CharField()

    default_error_messages = {
        "invalid_email": _("Email không chính xác"),
        "invalid_otp": _("OTP không chính xác"),
    }

    def validate(self, data):
        try:
            self.user = User.objects.get(email=data["email"])
        except User.DoesNotExist:
            self.fail("invalid_email")

        try:
            self.otp = OTPToken.objects.get(
                user=self.user, otp=data["otp_token"], otp_for=OTPFor.REGISTER
            )
        except OTPToken.DoesNotExist:
            self.fail("invalid_otp")

        if not self.otp.is_valid:
            self.fail("invalid_otp")

        return data

    def save(self):
        self.user.is_active = True
        self.user.save(update_fields=["is_active"])

        self.otp.delete()
        self.user.clear_otp_try_out()

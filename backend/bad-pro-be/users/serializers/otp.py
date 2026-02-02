from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from ..constants import OTPFor
from ..models import User, OTPToken
from ..utils import send_otp


class SendOTPSerializer(serializers.Serializer):
    default_error_messages = {
        "max_otp_reach": _("Quá lần thử OTP. Vui lòng thử lại sau 1 giờ"),
        "invalid_email": _("Email không chính xác"),
        "email_miss": _("Thiếu email"),
    }

    otp_for = serializers.ChoiceField(OTPFor.CHOICES)
    email = serializers.CharField()

    class Meta:
        fields = ["otp_for", "email"]

    def validate(self, data):
        data = super(SendOTPSerializer, self).validate(data)

        if not data.get("email"):
            self.fail("email_miss")

        try:
            user = User.objects.get(email=data["email"])
        except User.DoesNotExist:
            self.fail("invalid_email")

        self.user = user

        # Check for max OTP attempts
        if self.user.is_max_otp_reach():
            self.fail("max_otp_reach")

        return data

    def create(self, validated_data):
        otp = OTPToken.objects.create(self.user, otp_for=validated_data["otp_for"])

        send_otp(otp)

        validated_data["otp"] = otp

        return validated_data


class VerifyOTPSerializer(serializers.Serializer):
    default_error_messages = {
        "max_otp_reach": _("Quá lần thử OTP. Vui lòng thử lại sau 1 giờ"),
        "invalid_email": _("Email không chính xác"),
        "invalid_otp": _("OTP không chính xác"),
    }

    otp_for = serializers.ChoiceField(OTPFor.CHOICES)
    email = serializers.CharField()
    otp_token = serializers.CharField()
    delete_otp = serializers.BooleanField(default=False)

    def validate(self, data):
        data = super(VerifyOTPSerializer, self).validate(data)

        if not data["email"]:
            self.fail("email_miss")

        try:
            self.user = User.objects.get(email=data["email"])
        except User.DoesNotExist:
            self.fail("invalid_email")

        try:
            self.otp = OTPToken.objects.get(
                user=self.user, otp=data["otp_token"], otp_for=data["otp_for"]
            )
        except OTPToken.DoesNotExist:
            self.otp = None

        if not self.otp or not self.otp.is_valid:
            self.fail("invalid_otp")

        return data

    def create(self, validated_data):
        if validated_data["delete_otp"]:
            self.otp.delete()
            self.user.clear_otp_try_out()

        return validated_data

from django.utils.translation import gettext_lazy as _
from rest_framework.permissions import AllowAny

from core.views import BaseSerializerPostView

from ..serializers import SendOTPSerializer, VerifyOTPSerializer


class SendOTPView(BaseSerializerPostView):
    """
    Request to send an OTP to client.
    """

    permission_classes = (AllowAny,)
    serializer_class = SendOTPSerializer
    response_message = _("Tạo thành công OTP.")


class VerifyOTPView(BaseSerializerPostView):
    """
    Verify an OTP sent.
    """

    permission_classes = (AllowAny,)
    serializer_class = VerifyOTPSerializer

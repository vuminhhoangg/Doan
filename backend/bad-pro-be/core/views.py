import json

from django.contrib import admin
from django.utils.translation import gettext_lazy as _
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from rest_framework import generics, permissions, status, views
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from django.template.response import TemplateResponse
from django.contrib.admin.views.decorators import staff_member_required
from core.services.order_statistics import (
    weekly_stats,
    daily_stats,
    monthly_stats,
)
from django.core.serializers.json import DjangoJSONEncoder

from .constants import BaseConstant


SimpleSuccessResponseSchema = openapi.Response(
    description="Return success message after request done.",
    schema=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={
            "message": openapi.Schema(type=openapi.TYPE_STRING),
        },
    ),
)


class BaseSerializerPostView(generics.GenericAPIView):
    response_message = _("Success")
    is_many = False

    @swagger_auto_schema(responses={200: SimpleSuccessResponseSchema})
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(
            data=request.data, context={"request": request}, many=self.is_many
        )
        serializer.is_valid(raise_exception=True)
        serializer_data = serializer.save()
        data = self.response_data(serializer_data)
        return Response(data, status.HTTP_200_OK)

    def response_data(self, serializer_data):
        return {"message": self.response_message}


class CustomPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class BaseViewSetMixin:
    http_method_names = ["get", "post", "patch", "delete"]
    pagination_class = CustomPagination

    def list(self, request, *args, **kwargs):
        """
        List all object.
        """
        return super().list(request, *args, **kwargs)

    def create(self, request, *args, **kwargs):
        """
        Create new object.
        """
        return super().create(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        """
        Retrieve an object.
        """
        return super().retrieve(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        """
        Delete an object.
        """
        return super().destroy(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        """
        Update an object.
        """
        return super().partial_update(request, *args, **kwargs)


class AllConstantView(views.APIView):
    permission_classes = [permissions.AllowAny]

    @swagger_auto_schema(
        responses={
            200: openapi.Response(
                description="Return all constants of project.",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                ),
            )
        }
    )
    def get(self, request):
        """
        List all available constants.
        """
        return Response(
            BaseConstant.dict_of_all_constants_in_dict(), status=status.HTTP_200_OK
        )


class HealthView(views.APIView):
    permission_classes = [permissions.AllowAny]

    @swagger_auto_schema(
        responses={
            200: openapi.Response(
                description="Return health of services.",
            )
        }
    )
    def get(self, request):
        return Response(status=status.HTTP_200_OK)


@staff_member_required
def admin_dashboard_view(request):
    context = dict(
        admin.site.each_context(request),
        weekly=json.dumps(weekly_stats(), cls=DjangoJSONEncoder),
        daily=json.dumps(daily_stats(), cls=DjangoJSONEncoder),
        monthly=json.dumps(monthly_stats(), cls=DjangoJSONEncoder),
    )

    return TemplateResponse(
        request,
        "admin/dashboard.html",
        context,
    )

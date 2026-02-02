from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin
from drf_yasg.openapi import Swagger
from rest_framework.response import Response


class ApiResponseWrapperMiddleware(MiddlewareMixin):
    """
    Middleware to wrap API responses in a consistent format.
    """

    def process_response(self, request, response):
        if isinstance(getattr(response, "data", None), Swagger):
            return response

        # Only wrap DRF responses or JSON responses
        if isinstance(response, Response):
            status = response.status_code
            message = response.status_text
            data = response.data if response.data else None
        elif isinstance(response, JsonResponse):
            status = response.status_code
            message = response.status_text
            data = response.json()
        else:
            # Do not wrap non-JSON responses
            return response

        # Create the standardized response structure
        wrapped_response = {
            "code": status,
            "status": "SUCCESS" if status < 400 else "FAILED",
            "message": message,
            "data": data if status < 400 else {},
            "errors": {} if status < 400 else data,
        }

        # Return a new JsonResponse with the wrapped data
        return JsonResponse(wrapped_response, status=status)

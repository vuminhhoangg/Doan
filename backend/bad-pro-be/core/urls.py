from django.urls import path

from core.views import AllConstantView, HealthView


urlpatterns = [
    path("health/", HealthView.as_view()),
    path("constants/", AllConstantView.as_view()),
]

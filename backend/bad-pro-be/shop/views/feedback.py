from rest_framework import mixins
from rest_framework.viewsets import GenericViewSet
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied, NotFound
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from core.paginations import BaseLimitOffsetPagination
from ..models import Feedback
from ..serializers.feedback import FeedbackSerializer
from ..filters.feedback import FeedbackFilter


class FeedbackViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    GenericViewSet,
):
    queryset = Feedback.objects.select_related("user", "product").all()
    serializer_class = FeedbackSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = FeedbackFilter
    search_fields = ["content", "user__username", "product__name"]
    ordering_fields = ["created_at", "rating"]
    ordering = ["-created_at"]
    pagination_class = BaseLimitOffsetPagination

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        obj = self.get_object()
        if obj.user_id != self.request.user.id:
            raise PermissionDenied(
                detail="You do not have permission to edit this feedback"
            )
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        obj = self.get_object()
        if obj.user_id != request.user.id:
            raise PermissionDenied(
                detail="You do not have permission to delete this feedback"
            )
        return super().destroy(request, *args, **kwargs)

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field) or self.kwargs.get("pk")
        qs = self.get_queryset()
        try:
            return qs.get(pk=lookup)
        except Exception:
            pass
        raise NotFound(detail="Feedback not found")

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.mixins import CreateModelMixin, ListModelMixin
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.viewsets import GenericViewSet

from core.paginations import BaseLimitOffsetPagination
from users.models import Contact
from users.serializers import ContactSerializer


class ContactViewSet(ListModelMixin, CreateModelMixin, GenericViewSet):
    serializer_class = ContactSerializer
    queryset = Contact.objects.all()
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ["phone", "email", "fullname"]
    ordering_fields = ["created_at"]
    ordering = ["-created_at"]
    pagination_class = BaseLimitOffsetPagination

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        if self.request.user:
            serializer.save(user=self.request.user)

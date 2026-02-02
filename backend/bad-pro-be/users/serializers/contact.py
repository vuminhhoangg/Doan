from rest_framework import serializers

from users.models import Contact
from users.serializers import ProfileSerializer


class ContactSerializer(serializers.ModelSerializer):
    user = ProfileSerializer(read_only=True)

    class Meta:
        model = Contact
        fields = [
            "id",
            "fullname",
            "user",
            "email",
            "phone",
            "title",
            "content",
            "created_at",
        ]
        read_only_fields = ["created_at", "id", "user"]

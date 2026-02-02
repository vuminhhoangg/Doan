from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model

User = get_user_model()


class EmailBackend(ModelBackend):
    """
    Custom authentication backend that allows login with email instead of username.
    """

    def authenticate(self, request, email=None, password=None, **kwargs):
        user = None
        try:
            # Try to fetch the user by email (since USERNAME_FIELD is 'email')
            if kwargs.get("username"):
                user = User.objects.get(email=kwargs["username"])
            else:
                user = User.objects.get(email=email)
        except User.DoesNotExist:
            return None

        # Check password
        if user is not None and user.check_password(password):
            return user
        return None

    def get_user(self, user_id):
        try:
            return User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return None

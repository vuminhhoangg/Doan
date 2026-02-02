import logging

from django.core.mail import send_mail
from django.conf import settings

from core.types import EmailMessage
from bad_pro.celery_tasks import celery_app


logger = logging.getLogger(__name__)


@celery_app.task
def send_email(email: str, email_message: EmailMessage):
    try:
        send_mail(
            subject=email_message["subject"],
            message=email_message["plaintext"],
            recipient_list=[email],
            html_message=email_message["html"],
            from_email=settings.FROM_EMAIL,
        )
    except Exception as ex:
        logger.error(
            {
                "message": "Failed to send email",
                "data": {"email": "email", "email_message": email_message},
                "exception": ex,
            }
        )

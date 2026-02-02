import random

from tasks.email import send_email


def generate_otp():
    # Return a 6-digit OTP as string
    return str(random.randint(100000, 999999)).zfill(6)


def send_otp(otp):
    send_email.delay(otp.email, otp.email_message)
    # Update user's OTP try counters
    try:
        otp.user.set_otp_try_out()
    except Exception:
        # If user is not present for any reason, fail silently
        pass

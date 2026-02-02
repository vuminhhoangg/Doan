from typing import TypedDict


class EmailMessage(TypedDict):
    subject: str
    plaintext: str
    html: str

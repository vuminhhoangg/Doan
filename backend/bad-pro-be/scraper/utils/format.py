import unicodedata
import re


def slugify(text: str) -> str:
    text = text.lower()

    text = unicodedata.normalize("NFKD", text)
    text = text.encode("ascii", "ignore").decode("ascii")

    text = re.sub(r"[^a-z0-9]+", "-", text)

    text = text.strip("-")

    return text

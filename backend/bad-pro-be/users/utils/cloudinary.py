import re


def cloudinary_transform(url: str, transform: str) -> str:
    """Insert Cloudinary transformation string right after /upload/."""
    return re.sub(r"/upload/", f"/upload/{transform}/", url)

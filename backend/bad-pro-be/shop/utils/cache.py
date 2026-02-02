import os
import shelve

from django.conf import settings


def get_shelve(name: str):
    path = os.path.join(settings.SHELVE_DIR, name)
    return shelve.open(path, flag="c", writeback=True)

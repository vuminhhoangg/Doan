import decimal
import json
from datetime import date, datetime

from django.db.models.fields.files import FieldFile


class SafeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, decimal.Decimal):
            return float(obj)

        if isinstance(obj, (datetime, date)):
            return obj.isoformat()

        if isinstance(obj, FieldFile):
            return obj.name

        if isinstance(obj, BaseException):
            return {
                "type": obj.__class__.__name__,
                "args": obj.args,
            }

        try:
            return super().default(obj)
        except Exception:
            return str(obj)

import json
import logging

from .json import SafeEncoder


class PrettyStreamHandler(logging.StreamHandler):
    def emit(self, record):
        if not isinstance(record.msg, str):
            record.msg = self.format_record_msg(record.msg)
        return super().emit(record)

    def format_record_msg(self, msg):
        return json.dumps(msg, cls=SafeEncoder)

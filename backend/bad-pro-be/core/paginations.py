from rest_framework.pagination import LimitOffsetPagination
from rest_framework.response import Response


class BaseLimitOffsetPagination(LimitOffsetPagination):
    default_limit = 12

    def get_paginated_response(self, data):
        current_page = (self.offset // self.limit) + 1 if self.limit else 1

        return Response(
            {
                "count": self.count,
                "limit": self.limit,
                "offset": self.offset,
                "current_page": current_page,
                "next": self.get_next_link(),
                "previous": self.get_previous_link(),
                "results": data,
            }
        )

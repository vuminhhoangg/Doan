import json
from django.views import View
from django.http import JsonResponse, HttpRequest
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator

from ..utils.runner import run_scrape


@method_decorator(csrf_exempt, name="dispatch")
class RunScrapeView(View):
    def post(self, request: HttpRequest):
        try:
            data = json.loads(request.body.decode() or "{}")
        except Exception:
            data = {}

        scrape_type = data.get("type")
        source = data.get("source")

        if not scrape_type:
            return JsonResponse(
                {"success": False, "message": 'Missing "type" in request'}, status=400
            )

        result = run_scrape(scrape_type, source=source)
        status_code = 200 if result.get("success") else 400
        return JsonResponse(result, status=status_code)

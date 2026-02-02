from django.urls import path
from .views.ui import ScraperUI
from .views.api import RunScrapeView

app_name = "scraper"

urlpatterns = [
    path("", ScraperUI.as_view(), name="ui"),
    path("run/", RunScrapeView.as_view(), name="run"),
]

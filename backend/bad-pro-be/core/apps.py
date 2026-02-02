import sys

from django.apps import AppConfig


def _run_revenue_dashboard_seed():
    """Run dummy revenue dashboard seed on startup (skip during migrate)."""
    if "migrate" in sys.argv:
        return
    try:
        from core.services.dummy_data import generate_revenue_dashboard_dummy_data

        count = generate_revenue_dashboard_dummy_data()
        if count:
            print(f"[core] Seeded {count} dummy orders for admin revenue dashboard.")
    except Exception as e:
        # Table may not exist yet, or DB not ready
        if "no such table" not in str(e).lower() and "does not exist" not in str(e).lower():
            raise
        pass


class CoreConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "core"

    def ready(self):
        _run_revenue_dashboard_seed()

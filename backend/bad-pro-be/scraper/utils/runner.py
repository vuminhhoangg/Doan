from typing import Optional, Dict, Any
import logging

try:
    from .brand_scraper import BrandScraper
    from .category_scraper import CategoryScraper
    from .racket_scraper import RacketScraper
    from .shoe_scraper import ShoeScraper
    from .sock_scraper import SockScraper
    from .racket_string_scraper import RacketStringScraper
    from .shuttlecock_scraper import ShuttlecockScraper
except Exception:
    BrandScraper = None
    CategoryScraper = None
    RacketScraper = None
    ShoeScraper = None
    SockScraper = None
    RacketStringScraper = None
    ShuttlecockScraper = None

AVAILABLE = {}
if BrandScraper:
    AVAILABLE["brand"] = BrandScraper
if CategoryScraper:
    AVAILABLE["category"] = CategoryScraper
if RacketScraper:
    AVAILABLE["racket"] = RacketScraper
if ShoeScraper:
    AVAILABLE["shoe"] = ShoeScraper
if SockScraper:
    AVAILABLE["sock"] = SockScraper
if RacketStringScraper:
    AVAILABLE["racket_string"] = RacketStringScraper
if ShuttlecockScraper:
    AVAILABLE["shuttlecock"] = ShuttlecockScraper


def run_scrape(scrape_type: str, source: Optional[str] = None) -> Dict[str, Any]:
    scrape_type = (scrape_type or "").lower()

    if scrape_type == "all":
        results = {}
        for key, cls in AVAILABLE.items():
            try:
                scraper = cls()
                scraper.scrape_all_to_db()
                results[key] = "ok"
            except Exception as e:
                logging.exception("Error running scraper %s", key)
                results[key] = f"error: {e}"

        return {"success": True, "message": "Ran all scrapers", "details": results}

    if scrape_type in AVAILABLE:
        cls = AVAILABLE[scrape_type]
        try:
            scraper = cls()
            if source:
                scraper.BASE_URL = source

            scraper.scrape_all_to_db()
            return {
                "success": True,
                "message": f"Scraped {scrape_type} to DB",
                "type": scrape_type,
            }
        except Exception as e:
            logging.exception("Error running scraper %s", scrape_type)
            return {"success": False, "message": str(e), "type": scrape_type}

    return {"success": False, "message": f"Unknown scrape type: {scrape_type}"}

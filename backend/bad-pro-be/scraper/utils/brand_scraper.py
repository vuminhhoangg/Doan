import json
import logging
from typing import List, Dict

import requests
from bs4 import BeautifulSoup
from django.db import IntegrityError

from bad_pro.settings.base import config
from scraper.constants import Category
from scraper.utils.format import slugify
from shop.models import Brand


class BrandScraper:
    BASE_URL = config("BASE_SCRAPER_URL")

    def __init__(self):
        self.session = requests.Session()
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36"
        }

    def scrape_brands(self, category: str) -> List[Dict[str, str]]:
        category_mapping = dict(Category.CHOICES)
        if category not in category_mapping:
            raise ValueError(f"Unknown category: {category}")

        url = self.BASE_URL + category_mapping[category]
        response = self.session.get(url, headers=self.headers)
        if response.status_code != 200:
            logging.error(f"Failed to fetch {url}")
            return []

        soup = BeautifulSoup(response.text, "html.parser")

        brands = []
        ul = soup.find("ul", class_="filter-vendor")
        if ul:
            for tag in ul.find_all("label"):
                name = tag.text.strip()
                code = slugify(tag.text.strip())
                brands.append({"name": name, "code": code})

        return brands

    @staticmethod
    def save_brands(brands: List[Dict[str, str]]):
        for b in brands:
            try:
                Brand.objects.update_or_create(
                    code=b["code"],
                    defaults={
                        "name": b["name"],
                    },
                )
            except IntegrityError:
                continue

    def scrape_all_to_json(self):
        all_brands = {}

        for cat, _ in Category.CHOICES:
            logging.info(f"Scraping brand with category: {cat}")
            brands = self.scrape_brands(cat)
            all_brands[cat] = brands

        with open("data/brands.json", "w", encoding="utf-8") as f:
            json.dump(all_brands, f, ensure_ascii=False, indent=4)
        logging.info("Done scraping all brands!")

    def scrape_all_to_db(self):
        for cat, _ in Category.CHOICES:
            logging.info(f"Scraping brand with category: {cat}")
            brands = self.scrape_brands(cat)
            self.save_brands(brands)
        logging.info("Done scraping all brands!")

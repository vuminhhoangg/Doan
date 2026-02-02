import logging

from django.db import IntegrityError

from shop.models import Category


class CategoryScraper:
    @staticmethod
    def save_categories(categories):
        for c in categories:
            try:
                Category.objects.update_or_create(
                    code=c["code"],
                    defaults={
                        "name": c["name"],
                    },
                )

            except IntegrityError:
                continue

    def scrape_all_to_db(self):
        logging.info("Scraping category")
        categories = [
            {
                "name": "Vợt cầu lông",
                "code": "vot-cau-long",
            },
            {
                "name": "Giày cầu lông",
                "code": "giay-cau-long",
            },
            {
                "name": "Vớ cầu lông",
                "code": "vo-cau-long",
            },
            {
                "name": "Cước đan vợt cầu lông",
                "code": "cuoc-dan-vot-cau-long",
            },
            {
                "name": "Quả cầu lông",
                "code": "qua-cau-long",
            },
        ]
        self.save_categories(categories)
        logging.info("Done scraping all brands!")

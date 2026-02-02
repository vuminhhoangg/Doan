import logging

import requests
from bs4 import BeautifulSoup

from bad_pro.settings.base import config
from scraper.constants import Category as CategoryScrapeConstant
from shop.models import Product, Shoe, Brand, Category


class ShoeScraper:
    BASE_URL = config("BASE_SCRAPER_URL")
    MAX_PAGE = 86
    SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45]

    def __init__(self):
        self.session = requests.Session()
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36"
        }

    def scrape_list_shoes_by_page(self, current_page):
        url = (
            self.BASE_URL
            + dict(CategoryScrapeConstant.CHOICES)["SHOE"]
            + "?page="
            + str(current_page)
        )
        response = self.session.get(url, headers=self.headers)

        if response.status_code != 200:
            logging.error(f"Failed to fetch {url}")
            return None

        soup = BeautifulSoup(response.text, "html.parser")
        products_view = soup.find("div", class_="products-view")
        row = products_view.find("div", class_="row")
        items = row.find_all("div", class_="col-6")

        for item in items:
            name_text = item.select_one("a")["title"]
            url = item.select_one("a")["href"]
            raw_price = item.select_one(".price").get_text(strip=True)
            price_text = int("".join(filter(str.isdigit, raw_price)))

            detail_response = requests.get(
                f"{self.BASE_URL}{url}", headers=self.headers
            )
            if detail_response.status_code != 200:
                logging.error(f"Failed to fetch {url}")
                continue

            detail_soup = BeautifulSoup(detail_response.text, "html.parser")

            code_text = (
                detail_soup.find("span", class_="a-sku").get_text(strip=True)
                if detail_soup.find("span", class_="a-sku")
                else ""
            )
            brand_text = (
                detail_soup.find("a", class_="a-vendor").get_text(strip=True)
                if detail_soup.find("a", class_="a-vendor")
                else "Hãng khác"
            )

            brand = Brand.objects.get(name=brand_text)
            category = Category.objects.get(name="Giày cầu lông")
            colors_json = self.extract_image_with_color(detail_soup)

            product, _ = Product.objects.update_or_create(
                code=code_text,
                defaults={
                    "name": name_text,
                    "code": code_text,
                    "price": price_text,
                    "brand": brand,
                    "category": category,
                    "quantity": 99 * len(colors_json),
                    "colors": colors_json,
                },
            )

            Shoe.objects.update_or_create(
                product=product,
            )

        return None

    def extract_image_with_color(self, soup):
        colors = []
        image_urls = []
        raw_images = soup.select_one("div.product-detail-left")
        group = soup.select_one('div.nhom_sp_html[data-field="chon_nhom_san_pham"]')
        gallery = raw_images.find("div", id="lightgallery")

        if gallery:
            for a in gallery.find_all("a", class_="swiper-slide"):
                url = a.get("href")
                if url:
                    image_urls.append(url)

        if not group or "màu sắc" not in group.text.lower():
            return [
                {
                    "color": "",
                    "images": image_urls,
                    "sizes": [{"size": size, "quantity": 99} for size in self.SIZES],
                }
            ]

        for block in group.select("div.c_m"):
            title = block.select_one(".m_default b")
            if title and "màu sắc" in title.get_text(strip=True).lower():
                items = block.select("bt.item")
                for idx, item in enumerate(items):
                    name_color = item.select_one(".rname")
                    img = item.select_one("img.img_bien_the")

                    colors.append(
                        {
                            "color": name_color.get_text(strip=True)
                            if name_color
                            else "",
                            "images": image_urls
                            if idx == 0
                            else [img["src"].replace("img/50x50/", "")]
                            if img
                            else [],
                            "sizes": [
                                {"size": size, "quantity": 99} for size in self.SIZES
                            ],
                        }
                    )
                break

        return colors

    def scrape_all_to_db(self):
        page = 1
        while page <= self.MAX_PAGE:
            logging.info(f"Scraping page: {page}")
            self.scrape_list_shoes_by_page(page)
            page += 1

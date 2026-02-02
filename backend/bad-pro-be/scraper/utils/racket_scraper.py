import csv
import logging
from datetime import datetime

import requests
from bs4 import BeautifulSoup

from bad_pro.settings.base import config
from scraper.constants import Category as CategoryScrapeConstant
from shop.models import Product, Racket, Brand, Category


class RacketScraper:
    BASE_URL = config("BASE_SCRAPER_URL")
    MAX_PAGE = 152

    def __init__(self):
        self.session = requests.Session()
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36"
        }

    def scrape_list_rackets_by_page(self, current_page):
        url = (
            self.BASE_URL
            + dict(CategoryScrapeConstant.CHOICES)["RACKET"]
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
            suitable_for = self.extract_suitable_for(
                detail_soup, f"{self.BASE_URL}{url}", current_page
            )
            detail_racket = self.extract_detail_racket(detail_soup)
            colors_json = self.extract_image_with_color(detail_soup)

            brand = Brand.objects.get(name=brand_text)
            category = Category.objects.get(name="Vợt cầu lông")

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

            Racket.objects.update_or_create(
                product=product,
                defaults={
                    "suitable_for": suitable_for,
                    **detail_racket,
                },
            )

        return None

    @staticmethod
    def extract_suitable_for(soup, url, page):
        target = None
        for element in soup.find_all(["h2", "p", "h3"]):
            text = element.get_text(strip=True).replace("\xa0", " ")
            if (
                "Đối tượng phù hợp" in text
                or "Những người chơi phù hợp" in text
                or "Đối tượng người chơi" in text
                or "Đối tượng sử dụng" in text
                or "Đối tượng phụ hợp" in text
                or "Người chơi phù hợp" in text
                or "phù hợp đối tượng" in text
                or "phù hợp" in text
                or "Đối tượng" in text
                or "Những ưu điểm" in text
            ):
                target = element
                break

        if not target:
            logging.warning("'Đối tượng phù hợp' not found")
            with open("data/error_urls.csv", "a", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                writer.writerow(
                    [url, "Không tìm thấy suitable_for", page, datetime.now()]
                )
            return ""

        result = []
        for elem in target.find_next_siblings():
            if elem.name == "h2":
                break
            if elem.name == "p":
                if elem.find("strong"):
                    break
                text = elem.get_text(" ", strip=True)
                if text:
                    result.append(text)

        return "\n".join(result)

    @staticmethod
    def extract_detail_racket(soup):
        data = {
            "stiffness": "",
            "weight": "",
            "balance_point": "",
            "grip_size": "",
            "length": "",
            "swing_weight": "",
            "max_tension": "",
        }

        mapping = {
            "độ cứng": "stiffness",
            "độ dẻo": "stiffness",
            "độ linh hoạt": "stiffness",
            "trọng lượng": "weight",
            "cân nặng": "weight",
            "điểm cân bằng": "balance_point",
            "độ cân bằng": "balance_point",
            "cân bằng": "balance_point",
            "chu vi cán": "grip_size",
            "cán vợt": "grip_size",
            "chiều dài": "length",
            "dài": "length",
            "độ dài": "length",
            "swing": "swing_weight",
            "swing weight": "swing_weight",
            "sức căng": "max_tension",
            "mức căng": "max_tension",
            "lực căng": "max_tension",
            "lbs": "max_tension",
        }

        info_section = None
        for element in soup.find_all(["h2", "p"]):
            if "Thông số" in element.get_text().replace("\xa0", " "):
                info_section = element
                break

        if not info_section:
            return data

        paragraphs = []
        for elem in info_section.find_next_siblings():
            if elem.name == "h2":
                break
            if elem.name == "h3":
                break
            if elem.name == "p":
                if elem.find("strong"):
                    break

                text = elem.get_text(" ", strip=True).replace("\xa0", " ")
                if text:
                    paragraphs.append(text)

        if len(paragraphs) == 1 and len(paragraphs[0]) > 255:
            if paragraphs[0].startswith("-"):
                paragraphs = paragraphs[0].split("- ")
            elif paragraphs[0].startswith("–"):
                paragraphs = paragraphs[0].split("– ")

        for p in paragraphs:
            if len(p) > 150:
                continue

            lower = p.lower()
            for key, field in mapping.items():
                if key in lower:
                    if ":" in p:
                        data[field] = p.split(":", 1)[1].strip()
                    else:
                        data[field] = p.strip()
                    break

        return data

    @staticmethod
    def extract_image_with_color(soup):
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
                    "quantity": 99,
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
                            "quantity": 99,
                        }
                    )
                break

        return colors

    def scrape_all_to_db(self):
        page = 1
        while page <= self.MAX_PAGE:
            logging.info(f"Scraping page: {page}")
            self.scrape_list_rackets_by_page(page)
            page += 1

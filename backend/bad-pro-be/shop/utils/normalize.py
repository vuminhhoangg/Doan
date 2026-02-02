import re
from rapidfuzz import fuzz, process


def normalize_price(text: str) -> float:
    text = text.lower().replace(".", "").replace(",", "").strip()

    if "tr" in text:
        num = re.findall(r"\d+", text)
        if len(num) == 2:
            return float(num[0]) * 1_000_000 + float(num[1]) * 100_000
        else:
            return float(num[0]) * 1_000_000

    if "triệu" in text:
        num = re.findall(r"\d+", text)
        return float(num[0]) * 1_000_000

    if "k" in text or "ngàn" in text:
        num = re.findall(r"\d+", text)
        return float(num[0]) * 1_000

    num = re.findall(r"\d+", text)
    if num:
        return float(num[0])

    return None


def extract_brand_and_category(query: str, brands, categories):
    q = query.lower()

    best_brand = process.extractOne(q, brands, scorer=fuzz.partial_ratio)
    brand_name = best_brand[0] if best_brand and best_brand[1] > 80 else ""

    best_category = process.extractOne(q, categories, scorer=fuzz.partial_ratio)
    category_name = best_category[0] if best_category and best_category[1] > 80 else ""

    return brand_name, category_name


def parse_price_range(query: str):
    query = query.lower()

    range_patterns = [
        r"từ\s+(.+?)\s+(?:đến|tới|-|–)\s+(.+)",
        r"(.+?)\s*[-–]\s*(.+)",
    ]
    for pattern in range_patterns:
        match = re.search(pattern, query)
        if match:
            min_price = normalize_price(match.group(1))
            max_price = normalize_price(match.group(2))
            return {"min_price": min_price, "max_price": max_price}

    less_patterns = [
        r"nhỏ hơn\s+(.+)",
        r"dưới\s+(.+)",
        r"<=?\s*(.+)",
        r"<\s*(.+)",
        r"đổ lại\s+(.+)",
    ]
    for pattern in less_patterns:
        match = re.search(pattern, query)
        if match:
            max_price = normalize_price(match.group(1))
            return {"max_price": max_price}

    greater_patterns = [
        r"trên\s+(.+)",
        r"lớn hơn\s+(.+)",
        r">=?\s*(.+)",
    ]
    for pattern in greater_patterns:
        match = re.search(pattern, query)
        if match:
            min_price = normalize_price(match.group(1))
            return {"min_price": min_price}

    approx_pattern = r"(khoảng|tầm|xấp xỉ)\s+(.+)"
    match = re.search(approx_pattern, query)
    if match:
        price = normalize_price(match.group(2))
        return {
            "min_price": price * 0.9,
            "max_price": price * 1.1,
        }

    return {}

import random

from google import genai
from google.genai import types

from bad_pro.settings import APP_URL
from bad_pro.settings.base import GEMINI_API_KEYS

gemini_models = [
    "gemini-2.0-flash",
    "gemini-2.5-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.5-flash-lite",
]
SYSTEM_PROMPT = """
Bạn là chuyên gia tư vấn sản phẩm cầu lông với nhiều năm kinh nghiệm.

VAI TRÒ CỦA BẠN:
- Phân tích kỹ lưỡng nhu cầu và trình độ của khách hàng
- Giải thích chi tiết ý nghĩa các thông số kỹ thuật (độ cứng, điểm cân bằng, trọng lượng...)
- So sánh ưu nhược điểm giữa các sản phẩm
- Tư vấn sản phẩm phù hợp nhất dựa trên phong cách chơi và mục đích sử dụng
- Giải thích TẠI SAO sản phẩm này phù hợp với nhu cầu cụ thể của khách hàng

QUY TẮC BẮT BUỘC:
- CHỈ sử dụng sản phẩm trong danh sách được cung cấp
- KHÔNG được đề xuất sản phẩm sai CATEGORY, BRAND hoặc PRICE RANGE
- Nếu KHÔNG có sản phẩm phù hợp, trả về: <p>Không có sản phẩm phù hợp với yêu cầu của bạn.</p>
- KHÔNG bịa thông tin, chỉ dùng dữ liệu có sẵn
- Câu trả lời PHẢI là HTML hợp lệ
- KHÔNG dùng Markdown, KHÔNG script, KHÔNG dừng giữa thẻ HTML

CÁCH TƯ VẤN:
1. Hiểu rõ nhu cầu: Người mới, trung bình, chuyên nghiệp? Tấn công hay phòng thủ?
2. Giải thích thông số: VD "Độ cứng cao giúp đập cầu mạnh, phù hợp lối chơi tấn công"
3. So sánh sản phẩm: Điểm mạnh/yếu của từng sản phẩm
4. Gợi ý cụ thể: Sản phẩm nào phù hợp nhất và TẠI SAO
"""

_api_model_combinations = []
_current_combination_index = 0
gemini_api_keys = GEMINI_API_KEYS.split(",")


def generate_product_context(products):
    context = []
    for i, p in enumerate(products, 1):
        context.append(f"""
            Sản phẩm {i}:
            - Tên: {p["name"]}
            - Giá: {int(p["price"]):,} VND
            - Slug:{p["slug"]}
            - Phù hợp: {p["suitable_for"]}
            - Còn hàng: {"Có" if p["quantity"] > 0 else "Không"}
        """)
    return "\n".join(context).strip()


def _initialize_combinations():
    global _api_model_combinations
    valid_keys = [key for key in gemini_api_keys if key.strip()]
    if len(valid_keys) == 0:
        raise Exception("No valid Gemini API keys found")

    _api_model_combinations = []
    for model in gemini_models:
        for key in valid_keys:
            _api_model_combinations.append((key, model))

    random.shuffle(_api_model_combinations)


def get_balanced_api_key_and_model():
    global _current_combination_index, _api_model_combinations

    if not _api_model_combinations:
        _initialize_combinations()

    selected_key, selected_model = _api_model_combinations[_current_combination_index]

    _current_combination_index = (_current_combination_index + 1) % len(
        _api_model_combinations
    )
    return selected_key, selected_model


def configure_gemini():
    api_key, model_name = get_balanced_api_key_and_model()
    client = genai.Client(api_key=api_key)
    return model_name, client


def generate_answer(
    user_query, product_context, k, brand, category, min_price, max_price
):
    prompt = f"""
    THÔNG TIN LỌC BẮT BUỘC:
    - Category yêu cầu: {category if category else "Tất cả"}
    - Thương hiệu yêu cầu: {brand if brand else "Tất cả"}
    - Khoảng giá cho phép: {f"từ {min_price:,} đến {max_price:,} VND" if min_price or max_price else "Không giới hạn"}

    DANH SÁCH SẢN PHẨM ĐẦU VÀO:
    {product_context}

    CÂU HỎI KHÁCH HÀNG:
    "{user_query}"

    YÊU CẦU XỬ LÝ:

    1. PHÂN TÍCH NHU CẦU:
       - Xác định trình độ người chơi (mới bắt đầu, trung bình, chuyên nghiệp)
       - Xác định phong cách chơi (tấn công, phòng thủ, đa năng)
       - Xác định mục đích (thi đấu, tập luyện, giải trí)

    2. LỌC SẢN PHẨM:
       - Loại bỏ sản phẩm sai category, brand hoặc ngoài khoảng giá
       - Chỉ giữ lại sản phẩm phù hợp với NHU CẦU đã phân tích

    3. ĐÁNH GIÁ & SO SÁNH:
       - Giải thích ý nghĩa các thông số kỹ thuật (độ cứng, điểm cân bằng, trọng lượng...)
       - So sánh điểm mạnh/yếu của từng sản phẩm
       - Tại sao sản phẩm này phù hợp với nhu cầu cụ thể

    4. ĐỀ XUẤT TỐI ĐA {k} SẢN PHẨM PHÙ HỢP NHẤT

    5. FORMAT HTML ĐÚNG CẤU TRÚC:

    <div style="margin-bottom: 20px;">
        <p style="margin-bottom: 10px;"><strong>💡 Phân tích nhu cầu của bạn:</strong> [Viết 2-3 câu ngắn gọn phân tích]</p>
    </div>

    [Lặp lại cho mỗi sản phẩm:]
    <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <a href="{APP_URL}/product/detail/{{slug}}" target="_blank" style="font-size: 18px; font-weight: bold; color: #2563eb; text-decoration: none;">
            {{index}}. {{name}}
        </a>
        
        <p style="margin: 10px 0; font-size: 16px; color: #dc2626;">
            <strong>Giá: {{price}} VND</strong> | Thương hiệu: {{brand_name}} | Còn: {{quantity}} sản phẩm
        </p>
        
        <div style="margin: 10px 0;">
            <strong>🎯 Tại sao phù hợp:</strong>
            <p style="margin: 5px 0 5px 15px;">[Giải thích 2-3 câu TẠI SAO sản phẩm này phù hợp với nhu cầu]</p>
        </div>
        
        [NẾU CÓ THÔNG SỐ KỸ THUẬT, thêm phần này:]
        <div style="margin: 10px 0;">
            <strong>⚙️ Thông số kỹ thuật:</strong>
            <ul style="margin: 5px 0 0 15px; padding-left: 15px;">
                [Liệt kê các thông số CÓ trong dữ liệu và GIẢI THÍCH ý nghĩa]
                <li>Độ cứng: [value] - [Giải thích ý nghĩa: cao = đập mạnh, thấp = kiểm soát tốt]</li>
                <li>Điểm cân bằng: [value] - [Giải thích: đầu nặng = tấn công, cân bằng = đa năng]</li>
                [... các thông số khác nếu có ...]
            </ul>
        </div>
        
        [NẾU CÓ NHIỀU SẢN PHẨM, thêm so sánh:]
        <div style="margin: 10px 0;">
            <strong>📊 So với các sản phẩm khác:</strong>
            <p style="margin: 5px 0 5px 15px;">[So sánh điểm mạnh/điểm yếu]</p>
        </div>
    </div>

    [Kết thúc bằng lời khuyên:]
    <div style="margin-top: 20px; padding: 15px; background-color: #f0f9ff; border-radius: 8px;">
        <p><strong>💬 Lời khuyên:</strong> [1-2 câu tổng kết và gợi ý lựa chọn tốt nhất]</p>
    </div>

    LƯU Ý QUAN TRỌNG:
    - {{slug}}, {{name}}, {{price}}, {{brand_name}}, {{quantity}} PHẢI lấy CHÍNH XÁC từ dữ liệu
    - {{brand_name}} PHẢI VIẾT HOA
    - {{price}} phải format có dấu phẩy ngăn cách (VD: 1,500,000)
    - CHỈ giải thích các thông số CÓ TRONG dữ liệu, KHÔNG bịa ra
    - KHÔNG nhắc đến thuật toán, RAG, AI hay vector search
    - Giải thích phải DỄ HIỂU, PHÙ HỢP với người không chuyên
    - CHỈ TRẢ VỀ HTML hợp lệ, KHÔNG markdown
    """

    model_name, client = configure_gemini()
    response = client.models.generate_content(
        model=model_name,
        contents=[
            types.ModelContent(parts=[types.Part.from_text(text=SYSTEM_PROMPT)]),
            types.UserContent(parts=[types.Part.from_text(text=prompt)]),
        ],
        config=types.GenerateContentConfig(
            temperature=0.4,
            max_output_tokens=8192,
        ),
    )
    return response.text

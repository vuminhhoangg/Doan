from core.constants import BaseConstant


class Category(BaseConstant):
    RACKET = "RACKET"
    SHOE = "SHOE"
    RACKET_STRING = "RACKET_STRING"
    SHUTTLECOCK = "SHUTTLECOCK"
    SOCK = "SOCK"

    CHOICES = (
        (RACKET, "vot-cau-long.html"),
        (SHOE, "giay-cau-long.html"),
        (RACKET_STRING, "cuoc-dan-vot-cau-long.html"),
        (SHUTTLECOCK, "qua-cau-long.html"),
        (SOCK, "vo-cau-long.html"),
    )

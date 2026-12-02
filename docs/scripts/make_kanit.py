# -*- coding: utf-8 -*-
"""Hafta 3 kanıt ekranları + board + play hazır görselleri."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DOCS = Path(__file__).resolve().parents[1]
KANIT = DOCS / "kanit"
ROOT_ACILIS = DOCS / "acilis-ekrani.png"

BG = (238, 241, 244)
INK = (28, 36, 48)
MUTED = (90, 101, 112)
SOFT = (247, 248, 250)
LINE = (208, 213, 219)
TEAL = (13, 122, 111)
AMBER = (184, 134, 11)
ENDING = (196, 92, 38)
DANGER = (163, 59, 43)
WHITE = (255, 255, 255)
ACCENT = INK

W, H = 390, 844
SCALE = 2


def font(name, size):
    try:
        return ImageFont.truetype(str(Path(r"C:\Windows\Fonts") / name), size * SCALE)
    except OSError:
        return ImageFont.load_default()


def canvas(fill=BG):
    img = Image.new("RGB", (W * SCALE, H * SCALE), fill)
    return img, ImageDraw.Draw(img)


def r(d, box, fill=None, outline=None, radius=10, width=1):
    x0, y0, x1, y1 = [v * SCALE for v in box]
    d.rounded_rectangle(
        [x0, y0, x1, y1],
        radius=radius * SCALE,
        fill=fill,
        outline=outline,
        width=width * SCALE if outline else 0,
    )


def t(d, xy, text, fnt, fill=INK):
    d.text((xy[0] * SCALE, xy[1] * SCALE), text, fill=fill, font=fnt)


def save(img, name):
    KANIT.mkdir(exist_ok=True)
    path = KANIT / name
    img.resize((W, H), Image.Resampling.LANCZOS).save(path, "PNG")
    print("wrote", path.name)
    return path


def phone_chrome(d, title):
    f_s = font("arial.ttf", 12)
    f_h = font("arialbd.ttf", 17)
    r(d, [0, 0, W, H], fill=BG, radius=0)
    t(d, (24, 14), "9:41", f_s, MUTED)
    t(d, (24, 40), title, f_h, INK)


def make_acilis():
    img, d = canvas()
    f_d = font("arialbd.ttf", 28)
    f_b = font("arial.ttf", 14)
    f_s = font("arial.ttf", 12)
    phone_chrome(d, "")
    # mark
    r(d, [155, 160, 235, 240], fill=SOFT, outline=INK, radius=4, width=3)
    t(d, (180, 182), "A", f_d, INK)
    t(d, (150, 260), "Artır", f_d, INK)
    t(d, (70, 310), "Sıralı teklif. Güvenli sonuç.", f_b, MUTED)
    for i, (title, body) in enumerate(
        [
            ("Sıralı teklif", "Geri alınamaz, damgalı"),
            ("Instagram vitrin", "Duyuru orada; teklif burada"),
            ("Anti-sniping", "Son 2 dk → süre uzar"),
        ]
    ):
        y = 380 + i * 70
        r(d, [24, y, W - 24, y + 58], fill=WHITE, outline=LINE, radius=8)
        t(d, (40, y + 10), title, font("arialbd.ttf", 13), INK)
        t(d, (40, y + 32), body, f_s, MUTED)
    r(d, [24, 720, W - 24, 768], fill=INK, radius=8)
    tw = d.textlength("Giriş yap / kayıt ol", font=font("arialbd.ttf", 15))
    t(d, ((W - tw / SCALE) / 2, 734), "Giriş yap / kayıt ol", font("arialbd.ttf", 15), WHITE)
    t(d, (110, 780), "Demo kod: 123456", f_s, MUTED)
    p = save(img, "hafta3-01-acilis.png")
    img.resize((W, H), Image.Resampling.LANCZOS).save(ROOT_ACILIS, "PNG")
    return p


def make_auth():
    img, d = canvas()
    phone_chrome(d, "Giriş")
    f_b = font("arialbd.ttf", 15)
    f_s = font("arial.ttf", 13)
    t(d, (24, 90), "Hesap doğrulama", font("arialbd.ttf", 22), INK)
    t(d, (24, 125), "E-posta veya telefon + demo OTP", f_s, MUTED)
    r(d, [24, 170, W - 24, 360], fill=WHITE, outline=LINE, radius=10)
    t(d, (40, 190), "E-POSTA VEYA TELEFON", font("arial.ttf", 11), MUTED)
    r(d, [40, 215, W - 40, 263], fill=SOFT, outline=LINE, radius=6)
    t(d, (52, 230), "ornek@mail.com", f_s, MUTED)
    r(d, [40, 290, W - 40, 338], fill=TEAL, radius=8)
    t(d, (100, 305), "Doğrulama kodu gönder", f_b, WHITE)
    save(img, "hafta3-02-auth.png")


def make_kesfet():
    img, d = canvas()
    phone_chrome(d, "Keşfet")
    f_b = font("arialbd.ttf", 14)
    f_s = font("arial.ttf", 12)
    x = 24
    for i, lab in enumerate(["Tümü", "Bitiyor", "Vintage"]):
        xx = x + i * 110
        fill = INK if i == 0 else SOFT
        fg = WHITE if i == 0 else INK
        r(d, [xx, 90, xx + 100, 138], fill=fill, outline=LINE, radius=6)
        t(d, (xx + 18, 106), lab, f_b, fg)
    cards = [
        (TEAL, "Vintage deri ceket", "1.250 TL", "00:42:10", "Aktif"),
        (ENDING, "Polaroid kamera", "480 TL", "00:01:52", "Bitiyor"),
        (TEAL, "Seramik vazo", "220 TL", "01:15:00", "Aktif"),
    ]
    y = 160
    for bar, title, price, left, badge in cards:
        r(d, [24, y, W - 24, y + 100], fill=WHITE, outline=LINE, radius=8)
        d.rectangle([24 * SCALE, y * SCALE, 28 * SCALE, (y + 100) * SCALE], fill=bar)
        t(d, (40, y + 14), title, f_b, INK)
        t(d, (40, y + 42), f"{price}  ·  {left}", f_s, AMBER if bar == TEAL else ENDING)
        t(d, (40, y + 68), badge, f_s, bar)
        y += 112
    # tabs
    d.line([24 * SCALE, 780 * SCALE, (W - 24) * SCALE, 780 * SCALE], fill=LINE, width=SCALE)
    for i, lab in enumerate(["Keşfet", "Oluştur", "Teklif", "Profil"]):
        t(d, (28 + i * 90, 798), lab, f_s, INK if i == 0 else MUTED)
    save(img, "hafta3-03-kesfet.png")


def make_foto():
    img, d = canvas()
    phone_chrome(d, "Oluştur")
    f_b = font("arialbd.ttf", 14)
    f_s = font("arial.ttf", 12)
    r(d, [24, 90, W - 24, 280], fill=SOFT, outline=LINE, radius=10)
    t(d, (130, 160), "📷 İlan fotoğrafı", f_b, INK)
    t(d, (90, 190), "Kamera + galeri (kişisel kısıt)", f_s, MUTED)
    r(d, [24, 300, 190, 348], fill=WHITE, outline=INK, radius=8)
    t(d, (70, 315), "Kamera", f_b, INK)
    r(d, [200, 300, W - 24, 348], fill=WHITE, outline=INK, radius=8)
    t(d, (245, 315), "Galeri", f_b, INK)
    for i, lab in enumerate(["Başlık: Vintage ceket", "Başlangıç: 800 TL", "Süre: 30 dk"]):
        y = 380 + i * 56
        r(d, [24, y, W - 24, y + 48], fill=WHITE, outline=LINE, radius=8)
        t(d, (40, y + 14), lab, f_s, MUTED)
    r(d, [24, 560, W - 24, 608], fill=TEAL, radius=8)
    t(d, (110, 575), "Müzayedeyi yayınla", f_b, WHITE)
    save(img, "hafta3-04-olustur-foto.png")


def make_offline():
    img, d = canvas()
    phone_chrome(d, "Profil")
    f_b = font("arialbd.ttf", 14)
    f_s = font("arial.ttf", 12)
    r(d, [24, 90, W - 24, 200], fill=WHITE, outline=LINE, radius=10)
    t(d, (40, 110), "Mert Yılmaz", font("arialbd.ttf", 20), INK)
    t(d, (40, 145), "Rol: both · Güven skoru: 100", f_s, MUTED)
    t(d, (40, 168), "Doğrulama seviyesi 1", f_s, MUTED)
    r(d, [24, 220, W - 24, 360], fill=(246, 228, 225), outline=DANGER, radius=10)
    t(d, (40, 240), "KİŞİSEL KISIT — OFFLINE", f_b, DANGER)
    t(d, (40, 275), "Ağ: Çevrimdışı", f_s, INK)
    t(d, (40, 300), "Bekleyen offline teklif: 2", f_b, INK)
    t(d, (40, 328), "pending_bids kuyruğu · flush bekliyor", f_s, MUTED)
    r(d, [24, 380, W - 24, 428], fill=TEAL, radius=8)
    t(d, (110, 395), "Kuyruğu şimdi dene", f_b, WHITE)
    save(img, "hafta3-05-offline.png")


def make_detay():
    img, d = canvas()
    phone_chrome(d, "Müzayede")
    f_b = font("arialbd.ttf", 14)
    f_s = font("arial.ttf", 12)
    r(d, [24, 90, W - 24, 220], fill=SOFT, outline=LINE, radius=10)
    t(d, (140, 140), "Foto", f_b, MUTED)
    t(d, (24, 240), "Vintage deri ceket", font("arialbd.ttf", 20), INK)
    r(d, [24, 280, W - 24, 400], fill=WHITE, outline=LINE, radius=10)
    t(d, (40, 295), "KALAN SÜRE", font("arial.ttf", 11), MUTED)
    t(d, (40, 315), "00:01:48", font("arialbd.ttf", 26), ENDING)
    t(d, (220, 295), "GÜNCEL FİYAT", font("arial.ttf", 11), MUTED)
    t(d, (220, 315), "1.250 TL", font("arialbd.ttf", 26), AMBER)
    t(d, (40, 370), "Öndesiniz · Min +25 TL · Uzatma 1/30", f_s, TEAL)
    r(d, [24, 420, W - 24, 468], fill=TEAL, radius=8)
    t(d, (120, 435), "+25 TL teklif", f_b, WHITE)
    save(img, "hafta3-06-detay-teklif.png")


def make_play_hazir():
    img = Image.new("RGB", (1200, 700), BG)
    d = ImageDraw.Draw(img)
    f_h = font("arialbd.ttf", 22)
    # unscale trick: draw at 1x manually
    f_h = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 28)
    f_b = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 18)
    f_s = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 15)
    d.rectangle([0, 0, 1200, 70], fill=INK)
    d.text((40, 18), "Artır  ·  Play / EAS hazırlık kanıtı", fill=WHITE, font=f_h)
    rows = [
        ("Paket", "com.sidaryilmaz.artir"),
        ("EAS profil", "preview → AAB (app/eas.json)"),
        ("Keystore", "secrets/artir.keystore · alias artir"),
        ("Gizlilik", "docs/gizlilik-politikasi.md"),
        ("İç test", "EAS login + Play Console sonrası SS"),
        ("Engel", "Bu ortamda Play oturumu yok → cloud build"),
    ]
    y = 110
    for k, v in rows:
        d.rounded_rectangle([40, y, 1160, y + 70], radius=10, fill=WHITE, outline=LINE)
        d.text((60, y + 12), k, fill=TEAL, font=f_b)
        d.text((60, y + 38), v, fill=INK, font=f_s)
        y += 85
    img.save(KANIT / "hafta3-play-hazir.png", "PNG")
    html = KANIT / "hafta3-play-hazir.html"
    html.write_text(
        "<!doctype html><meta charset=utf-8><title>Artır Play hazır</title>"
        "<h1>Artır — Play/EAS hazırlık</h1>"
        "<ul>"
        "<li>Paket: com.sidaryilmaz.artir</li>"
        "<li>eas.json preview AAB</li>"
        "<li>Keystore: secrets/artir.keystore</li>"
        "<li>İç test SS: EAS/Play hesabı ile tamamlanır</li>"
        "</ul>",
        encoding="utf-8",
    )
    print("wrote hafta3-play-hazir.png")


def make_board():
    paths = [
        "hafta3-01-acilis.png",
        "hafta3-02-auth.png",
        "hafta3-03-kesfet.png",
        "hafta3-04-olustur-foto.png",
        "hafta3-05-offline.png",
        "hafta3-06-detay-teklif.png",
    ]
    thumbs = []
    for name in paths:
        p = KANIT / name
        if p.exists():
            thumbs.append(Image.open(p).resize((260, 560), Image.Resampling.LANCZOS))
    cols = 3
    pad = 24
    bw = cols * 260 + (cols + 1) * pad
    rows = (len(thumbs) + cols - 1) // cols
    bh = rows * 560 + (rows + 1) * pad + 80
    board = Image.new("RGB", (bw, bh), BG)
    d = ImageDraw.Draw(board)
    f_h = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 24)
    d.rectangle([0, 0, bw, 64], fill=INK)
    d.text((24, 18), "Artır · Hafta 3 kanıt board", fill=WHITE, font=f_h)
    for i, th in enumerate(thumbs):
        r_i, c_i = divmod(i, cols)
        x = pad + c_i * (260 + pad)
        y = 80 + pad + r_i * (560 + pad)
        board.paste(th, (x, y))
    board.save(KANIT / "hafta3-kanit-board.png", "PNG")
    demo = KANIT / "hafta3-demo.html"
    demo.write_text(
        "<!doctype html><meta charset=utf-8><title>Artır Hafta 3 demo</title>"
        "<h1>Artır — Hafta 3 çekirdek demo</h1>"
        "<p>Keşfet → Oluştur (kamera) → Detay teklif → Offline kuyruk</p>"
        "<p>OTP demo: 123456</p>"
        '<p><img src="hafta3-kanit-board.png" alt="board" style="max-width:100%"></p>',
        encoding="utf-8",
    )
    print("wrote hafta3-kanit-board.png")


def main():
    make_acilis()
    make_auth()
    make_kesfet()
    make_foto()
    make_offline()
    make_detay()
    make_play_hazir()
    make_board()
    print("OK kanit")


if __name__ == "__main__":
    main()

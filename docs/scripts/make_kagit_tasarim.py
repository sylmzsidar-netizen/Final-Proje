# -*- coding: utf-8 -*-
"""Hafta 1 — Artır kağıt / düşük sadakat wireframe (pano + ekranlar)."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

DOCS = Path(__file__).resolve().parents[1]
OUT_JPG = DOCS / "kagit-tasarim.jpg"
OUT_PNG = DOCS / "kagit-tasarim.png"
SCREENS_DIR = DOCS / "kagit-screens"

BG = (238, 241, 244)
INK = (28, 36, 48)
MUTED = (90, 101, 112)
SOFT = (247, 248, 250)
LINE = (208, 213, 219)
ACCENT = (28, 36, 48)
TEAL = (13, 122, 111)
AMBER = (184, 134, 11)
ENDING = (196, 92, 38)
WHITE = (255, 255, 255)

W, H = 1800, 980


def font(name, size):
    try:
        return ImageFont.truetype(str(Path(r"C:\Windows\Fonts") / name), size)
    except OSError:
        return ImageFont.load_default()


def rounded(d, xy, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(xy, radius=r, fill=fill, outline=outline, width=width)


def draw_phone(d, x, y, w, h, title, rows, fonts, active_nav):
    f_h, f_b, f_s = fonts
    rounded(d, [x, y, x + w, y + h], 28, fill=WHITE, outline=ACCENT, width=3)
    rounded(d, [x + w * 0.32, y + 10, x + w * 0.68, y + 22], 6, fill=ACCENT)
    d.text((x + 18, y + 28), "9:41", fill=MUTED, font=f_s)
    d.text((x + 18, y + 52), title, fill=INK, font=f_h)
    d.line([x + 16, y + 82, x + w - 16, y + 82], fill=LINE, width=1)

    yy = y + 96
    for kind, label, sub in rows:
        if kind == "btn":
            fill = TEAL if sub == "live" else ACCENT
            rounded(d, [x + 16, yy, x + w - 16, yy + 40], 10, fill=fill)
            tw = d.textlength(label, font=f_b)
            d.text((x + (w - tw) / 2, yy + 10), label, fill=WHITE, font=f_b)
            yy += 52
            continue
        if kind == "field":
            rounded(d, [x + 16, yy, x + w - 16, yy + 36], 8, fill=SOFT, outline=LINE, width=1)
            d.text((x + 26, yy + 9), label, fill=MUTED, font=f_s)
            yy += 46
            continue
        if kind == "price":
            d.text((x + 18, yy), label, fill=AMBER, font=f_h)
            if sub:
                d.text((x + 18, yy + 28), sub, fill=ENDING if "Bitiyor" in sub else MUTED, font=f_s)
            yy += 56
            continue
        if kind == "tab":
            parts = [t for t in label.split("|") if t != "—"]
            tw = (w - 40) / max(len(parts), 1)
            for i, t in enumerate(parts):
                tx = x + 16 + i * (tw + 4)
                fill = ACCENT if i == 0 else WHITE
                fg = WHITE if i == 0 else INK
                rounded(d, [tx, yy, tx + tw, yy + 26], 6, fill=fill, outline=LINE, width=1)
                twid = d.textlength(t, font=f_s)
                d.text((tx + (tw - twid) / 2, yy + 5), t, fill=fg, font=f_s)
            yy += 38
            continue

        bar = ENDING if kind == "ending" else TEAL if kind == "live" else MUTED
        card_h = 58 if sub else 44
        rounded(d, [x + 16, yy, x + w - 16, yy + card_h], 10, fill=WHITE, outline=LINE, width=1)
        d.rectangle([x + 16, yy, x + 22, yy + card_h], fill=bar)
        d.text((x + 30, yy + 10), label, fill=INK, font=f_b)
        if sub:
            d.text((x + 30, yy + 32), sub, fill=MUTED, font=f_s)
        yy += card_h + 10

    nav_y = y + h - 48
    d.line([x + 16, nav_y, x + w - 16, nav_y], fill=LINE, width=1)
    for i, t in enumerate(["Keşfet", "Oluştur", "Teklif", "Profil"]):
        tx = x + 18 + i * ((w - 40) / 4)
        col = ACCENT if i == active_nav else MUTED
        d.text((tx, nav_y + 14), t, fill=col, font=f_s)


SCREENS = [
    (
        "kesfet",
        "1 · KEŞFET",
        0,
        [
            ("tab", "Tümü|Bitiyor|Vintage", ""),
            ("live", "Vintage deri ceket", "1.250 TL · 12:04"),
            ("ending", "Polaroid kamera", "480 TL · 00:01:52"),
            ("live", "Seramik vazo", "220 TL · 01:10"),
        ],
    ),
    (
        "detay",
        "2 · DETAY + TEKLİF",
        0,
        [
            ("price", "1.250 TL", "00:01:48 · Bitiyor"),
            ("field", "Min artış 25 TL", ""),
            ("btn", "+25 TL teklif", "live"),
            ("btn", "Serbest tutar", ""),
        ],
    ),
    (
        "olustur",
        "3 · OLUŞTUR",
        1,
        [
            ("field", "📷 Kamera / galeri", ""),
            ("field", "Başlık", ""),
            ("field", "Başlangıç fiyatı", ""),
            ("field", "Süre (dk)", ""),
            ("btn", "Yayınla", "live"),
        ],
    ),
]


def main():
    f_h = font("arialbd.ttf", 22)
    f_b = font("arial.ttf", 16)
    f_s = font("arial.ttf", 13)
    f_cap = font("arial.ttf", 15)
    fonts = (f_h, f_b, f_s)

    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 72], fill=ACCENT)
    d.text((40, 18), "Artır  ·  Hafta 1  ·  Kağıt / düşük sadakat wireframe", fill=WHITE, font=f_h)

    rounded(d, [40, 96, 880, 220], 14, fill=WHITE, outline=LINE, width=1)
    d.text((60, 110), "PROBLEM", fill=ENDING, font=f_h)
    d.text((60, 145), "Instagram yorumunda teklif sırası karışıyor, sahte teklif çıkıyor.", fill=INK, font=f_b)
    d.text((60, 172), "Kazanan ödemiyor; satıcı her şeyi elle takip ediyor.", fill=INK, font=f_b)

    rounded(d, [920, 96, W - 40, 220], 14, fill=WHITE, outline=LINE, width=1)
    d.text((940, 110), "ÇÖZÜM", fill=TEAL, font=f_h)
    d.text((940, 145), "Uygulamada sıralı teklif · Instagram yalnız duyuru", fill=INK, font=f_b)
    d.text((940, 172), "Anti-sniping · kazanan otomatik · emanet (ürün)", fill=INK, font=f_b)

    rounded(d, [40, 240, W - 40, 300], 12, fill=SOFT, outline=LINE, width=1)
    d.text(
        (60, 258),
        "Elif 28 · Satıcı    |    Mert 24 · Alıcı    |    Deniz 35 · Satıcı+Alıcı",
        fill=INK,
        font=f_b,
    )

    pw, ph = 340, 560
    gap = 80
    total = 3 * pw + 2 * gap
    start = (W - total) // 2
    y_phone = 330
    for i, (_key, title, nav, rows) in enumerate(SCREENS):
        x = start + i * (pw + gap)
        draw_phone(d, x, y_phone, pw, ph, title, rows, fonts, nav)
        if i < 2:
            ax0, ax1 = x + pw + 18, x + pw + gap - 18
            ay = y_phone + ph // 2
            d.line([ax0, ay, ax1, ay], fill=ACCENT, width=3)
            d.polygon([(ax1, ay), (ax1 - 12, ay - 8), (ax1 - 12, ay + 8)], fill=ACCENT)

    rounded(d, [40, H - 70, W - 40, H - 24], 10, fill=ACCENT)
    flow = "TEMEL AKIŞ    Duyuru (IG)  →  uygulama detay  →  teklif  →  kazanan  →  ödeme (ürün)"
    tw = d.textlength(flow, font=f_cap)
    d.text(((W - tw) / 2, H - 58), flow, fill=WHITE, font=f_cap)

    img.save(OUT_PNG, "PNG")
    img.convert("RGB").save(OUT_JPG, "JPEG", quality=94)

    SCREENS_DIR.mkdir(exist_ok=True)
    pad = 24
    for i, (key, title, nav, rows) in enumerate(SCREENS):
        sw, sh = 390, 780
        phone_img = Image.new("RGB", (sw + pad * 2, sh + pad * 2), BG)
        pd = ImageDraw.Draw(phone_img)
        draw_phone(pd, pad, pad, sw, sh, title, rows, fonts, nav)
        path = SCREENS_DIR / f"{i+1:02d}-{key}.png"
        phone_img.save(path, "PNG")
        print("screen", path.name)

    print("OK", OUT_JPG, OUT_JPG.stat().st_size)


if __name__ == "__main__":
    main()

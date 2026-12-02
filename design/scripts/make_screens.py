# -*- coding: utf-8 -*-
"""Artır — figma-screens + ekran-akisi.png üretimi."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "figma-screens"
FLOW = ROOT / "ekran-akisi.png"

BG = (238, 241, 244)
INK = (28, 36, 48)
MUTED = (90, 101, 112)
SOFT = (247, 248, 250)
LINE = (208, 213, 219)
TEAL = (13, 122, 111)
AMBER = (184, 134, 11)
ENDING = (196, 92, 38)
WHITE = (255, 255, 255)

W, H = 390, 844


def font(name, size):
    try:
        return ImageFont.truetype(str(Path(r"C:\Windows\Fonts") / name), size)
    except OSError:
        return ImageFont.load_default()


def base(title):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 14), "9:41", fill=MUTED, font=font("arial.ttf", 12))
    d.text((24, 40), title, fill=INK, font=font("arialbd.ttf", 17))
    return img, d


def save(img, name):
    OUT.mkdir(exist_ok=True)
    path = OUT / name
    img.save(path, "PNG")
    print(path.name)


def make_all():
    # 01 acilis
    img, d = base("")
    d.rectangle([155, 160, 235, 240], outline=INK, width=3, fill=SOFT)
    d.text((180, 185), "A", fill=INK, font=font("arialbd.ttf", 28))
    d.text((155, 260), "Artır", fill=INK, font=font("arialbd.ttf", 28))
    d.text((70, 310), "Sıralı teklif. Güvenli sonuç.", fill=MUTED, font=font("arial.ttf", 14))
    d.rounded_rectangle([24, 700, W - 24, 748], radius=8, fill=INK)
    d.text((120, 714), "Devam et", fill=WHITE, font=font("arialbd.ttf", 16))
    save(img, "01-acilis.png")

    # 02 otp
    img, d = base("OTP")
    d.text((24, 90), "Hesap doğrulama", fill=INK, font=font("arialbd.ttf", 22))
    d.rounded_rectangle([24, 150, W - 24, 210], radius=8, fill=SOFT, outline=LINE)
    d.text((40, 170), "ornek@mail.com", fill=MUTED, font=font("arial.ttf", 14))
    d.rounded_rectangle([24, 230, W - 24, 278], radius=8, fill=TEAL)
    d.text((110, 245), "Kod gönder", fill=WHITE, font=font("arialbd.ttf", 15))
    d.text((24, 300), "Demo: 123456", fill=TEAL, font=font("arial.ttf", 13))
    save(img, "02-otp.png")

    # 03 kesfet
    img, d = base("Keşfet")
    for i, lab in enumerate(["Tümü", "Bitiyor", "Vintage"]):
        x = 24 + i * 110
        d.rounded_rectangle([x, 90, x + 100, 138], radius=6, fill=INK if i == 0 else SOFT)
        d.text((x + 20, 106), lab, fill=WHITE if i == 0 else INK, font=font("arialbd.ttf", 13))
    y = 160
    for title, price, bar in [
        ("Vintage ceket", "1.250 TL", TEAL),
        ("Polaroid", "480 TL", ENDING),
    ]:
        d.rounded_rectangle([24, y, W - 24, y + 90], radius=8, fill=WHITE, outline=LINE)
        d.rectangle([24, y, 28, y + 90], fill=bar)
        d.text((40, y + 20), title, fill=INK, font=font("arialbd.ttf", 15))
        d.text((40, y + 50), price, fill=AMBER, font=font("arialbd.ttf", 14))
        y += 105
    save(img, "03-kesfet.png")

    # 04 detay
    img, d = base("Detay")
    d.rounded_rectangle([24, 90, W - 24, 220], radius=10, fill=SOFT, outline=LINE)
    d.text((160, 145), "Foto", fill=MUTED, font=font("arial.ttf", 14))
    d.text((24, 245), "00:01:48", fill=ENDING, font=font("arialbd.ttf", 28))
    d.text((24, 290), "1.250 TL", fill=AMBER, font=font("arialbd.ttf", 28))
    d.rounded_rectangle([24, 360, W - 24, 408], radius=8, fill=TEAL)
    d.text((120, 375), "+25 TL teklif", fill=WHITE, font=font("arialbd.ttf", 15))
    save(img, "04-detay.png")

    # 05 olustur
    img, d = base("Oluştur")
    d.rounded_rectangle([24, 90, W - 24, 240], radius=10, fill=SOFT, outline=LINE)
    d.text((120, 150), "Kamera / Galeri", fill=INK, font=font("arialbd.ttf", 14))
    for i, lab in enumerate(["Başlık", "Fiyat", "Süre"]):
        y = 270 + i * 60
        d.rounded_rectangle([24, y, W - 24, y + 48], radius=8, fill=WHITE, outline=LINE)
        d.text((40, y + 14), lab, fill=MUTED, font=font("arial.ttf", 14))
    save(img, "05-olustur.png")

    # 06 profil
    img, d = base("Profil")
    d.rounded_rectangle([24, 90, W - 24, 200], radius=10, fill=WHITE, outline=LINE)
    d.text((40, 115), "Güven: 100", fill=INK, font=font("arialbd.ttf", 18))
    d.text((40, 150), "Offline teklif: 0", fill=MUTED, font=font("arial.ttf", 14))
    d.rounded_rectangle([24, 230, W - 24, 300], radius=10, fill=WHITE, outline=LINE)
    d.text((40, 255), "Instagram bağla (yakında)", fill=MUTED, font=font("arial.ttf", 14))
    save(img, "06-profil.png")

    # board
    thumbs = [Image.open(OUT / f"{i:02d}-{n}.png").resize((200, 430)) for i, n in enumerate(
        ["acilis", "otp", "kesfet", "detay", "olustur", "profil"], start=1
    )]
    board = Image.new("RGB", (3 * 220 + 40, 2 * 450 + 100), BG)
    bd = ImageDraw.Draw(board)
    bd.rectangle([0, 0, board.width, 56], fill=INK)
    bd.text((20, 14), "Artır · 6 ekran (Figma yedek export)", fill=WHITE, font=font("arialbd.ttf", 20))
    for i, th in enumerate(thumbs):
        r, c = divmod(i, 3)
        board.paste(th, (20 + c * 220, 80 + r * 450))
    board.save(OUT / "00-board.png", "PNG")
    print("00-board.png")

    # ekran akisi
    flow = Image.new("RGB", (1400, 420), BG)
    fd = ImageDraw.Draw(flow)
    fd.rectangle([0, 0, 1400, 56], fill=INK)
    fd.text((24, 14), "Artır · Ekran akışı", fill=WHITE, font=font("arialbd.ttf", 22))
    steps = ["Açılış", "OTP", "Rol", "Keşfet", "Detay", "Teklif", "Oluştur", "Profil"]
    for i, s in enumerate(steps):
        x = 30 + i * 170
        fd.rounded_rectangle([x, 160, x + 140, 240], radius=12, fill=WHITE, outline=TEAL, width=2)
        tw = fd.textlength(s, font=font("arialbd.ttf", 16))
        fd.text((x + (140 - tw) / 2, 188), s, fill=INK, font=font("arialbd.ttf", 16))
        if i < len(steps) - 1:
            fd.line([x + 145, 200, x + 165, 200], fill=INK, width=3)
            fd.polygon([(x + 165, 200), (x + 155, 194), (x + 155, 206)], fill=INK)
    fd.text(
        (30, 300),
        "Açılış → OTP → Onboarding → Keşfet ⇄ Oluştur ⇄ Tekliflerim ⇄ Profil  ·  Detay: auction/[id]",
        fill=MUTED,
        font=font("arial.ttf", 15),
    )
    flow.save(FLOW, "PNG")
    print("ekran-akisi.png")


if __name__ == "__main__":
    make_all()

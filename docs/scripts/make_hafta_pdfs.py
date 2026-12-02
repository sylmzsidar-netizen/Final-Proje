# -*- coding: utf-8 -*-
"""Artır Hafta 1–3 PDF raporları."""
from pathlib import Path

from fpdf import FPDF
from fpdf.enums import XPos, YPos

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
REPO = "https://github.com/hbozcal/artir"

ACCENT = (28, 36, 48)
SOFT = (238, 241, 244)
MUTED = (90, 101, 112)
INK = (28, 36, 48)
TEAL = (13, 122, 111)


class Report(FPDF):
    def __init__(self, week: int, pages: int):
        super().__init__()
        self.week = week
        self.pages_total = pages
        self.set_auto_page_break(auto=True, margin=18)
        self.add_font("Arial", "", r"C:\Windows\Fonts\arial.ttf")
        self.add_font("Arial", "B", r"C:\Windows\Fonts\arialbd.ttf")
        self.set_margins(16, 16, 16)

    def footer(self):
        self.set_y(-12)
        self.set_font("Arial", "", 8)
        self.set_text_color(*MUTED)
        self.cell(
            0,
            8,
            f"Artır  ·  Haftalık Rapor  ·  Hafta {self.week}  ·  {self.page_no()}/{self.pages_total}",
            align="C",
        )

    def band(self, title: str):
        self.set_fill_color(*ACCENT)
        self.set_text_color(255, 255, 255)
        self.set_font("Arial", "B", 11)
        self.cell(0, 8, f"  {title}", fill=True, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(3)
        self.set_text_color(*INK)

    def header_block(self, subtitle: str):
        self.set_fill_color(*ACCENT)
        self.set_text_color(255, 255, 255)
        self.set_font("Arial", "B", 16)
        self.cell(
            0,
            12,
            f"  Haftalık Rapor  |  Hafta {self.week}",
            fill=True,
            new_x=XPos.LMARGIN,
            new_y=YPos.NEXT,
        )
        self.set_fill_color(*SOFT)
        self.set_text_color(*TEAL)
        self.set_font("Arial", "", 9)
        self.cell(0, 6, f"  Artır  —  {subtitle}", fill=True, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(4)
        self.set_text_color(*INK)
        self.set_font("Arial", "", 10)
        meta = [
            ("Öğrenci", "Sidar Yılmaz", "Proje", "Artır"),
            ("Paket", "com.sidaryilmaz.artir", "Tarih", "02.12.2026"),
            ("Depo", REPO, "OTP demo", "123456"),
        ]
        for a, b, c, d in meta:
            self.set_font("Arial", "B", 9)
            self.cell(28, 6, a, border=0)
            self.set_font("Arial", "", 9)
            self.cell(70, 6, b, border=0)
            self.set_font("Arial", "B", 9)
            self.cell(28, 6, c, border=0)
            self.set_font("Arial", "", 9)
            self.cell(0, 6, d, new_x=XPos.LMARGIN, new_y=YPos.NEXT)
        self.ln(3)

    def p(self, text: str, bold=False):
        self.set_font("Arial", "B" if bold else "", 10)
        self.set_text_color(*INK)
        self.multi_cell(0, 5.5, text)
        self.ln(1)

    def bullets(self, items):
        self.set_font("Arial", "", 10)
        self.set_x(self.l_margin)
        for it in items:
            self.set_x(self.l_margin)
            self.multi_cell(self.epw, 5.5, f"-  {it}")
        self.ln(2)

    def try_image(self, path: Path, w=170):
        if path.exists():
            self.set_x(self.l_margin)
            self.image(str(path), w=min(w, self.epw))
            self.ln(3)
            self.set_x(self.l_margin)


def make_week1():
    pdf = Report(1, 3)
    pdf.add_page()
    pdf.header_block("problem, persona, fikir ve kısıt")
    pdf.band("1. Problem")
    pdf.p(
        "Instagram gönderi/hikâye/canlı altında yorumla teklif toplanıyor; sıra karışıyor, "
        "sahte teklif çıkıyor, kazanan ödemiyor. Artır teklifi uygulamada sıralı ve geri alınamaz kılar; "
        "Instagram yalnız duyuru vitrinidir (markada Instagram yok)."
    )
    pdf.band("2. Persona")
    pdf.bullets(
        [
            "Elif 28 — vintage satıcı: canlıda yorum kaçırmamak",
            "Mert 24 — koleksiyoncu: şeffaf geçmiş + bildirim",
            "Deniz 35 — galeri: çoklu ilan + sahte teklifi azaltmak",
        ]
    )
    pdf.band("3. AI düzeltmeleri")
    pdf.bullets(
        [
            "Scraping/şifre → resmi API + uygulama resmi kaynak",
            "Adında Instagram → Artır",
            "Kendi cüzdan → lisanslı ödeme kuruluşu (ürün); ders stub",
        ]
    )
    pdf.add_page()
    pdf.band("4. Kişisel kısıt")
    pdf.p("Kamera (ilan fotoğrafı) + offline teklif kuyruğu (pending_bids).")
    pdf.band("5. Kağıt tasarım")
    pdf.try_image(DOCS / "kagit-tasarim.png", w=178)
    pdf.add_page()
    pdf.band("6. Checklist")
    pdf.bullets(
        [
            "Kağıt tasarım görseli",
            "Problem + hedef kullanıcı",
            "3 persona + AI varsayım düzeltmeleri",
            "Fikir tablosu (docs/hafta-1-rapor.md)",
            "Kişisel kısıt planı",
            "Git deposu + README",
            "AI günlüğü ≥3 satır",
        ]
    )
    pdf.band("7. Ekranler")
    for name in ["01-kesfet.png", "02-detay.png", "03-olustur.png"]:
        p = DOCS / "kagit-screens" / name
        if p.exists():
            pdf.p(name, bold=True)
            pdf.try_image(p, w=55)
    out = DOCS / "Hafta-1-Rapor.pdf"
    pdf.output(str(out))
    print("OK", out.name)


def make_week2():
    pdf = Report(2, 3)
    pdf.add_page()
    pdf.header_block("UI/UX, mimari, rakipler")
    pdf.band("1. Ekran akışı")
    pdf.p("Acilis -> OTP -> Rol -> Kesfet / Olustur / Tekliflerim / Profil · Detay auction/[id]")
    pdf.try_image(ROOT / "design" / "ekran-akisi.png", w=178)
    pdf.band("2. Rakipler")
    pdf.bullets(
        [
            "Instagram yorum/canlı — sıra belirsiz, ödeme elle",
            "Klasik müzayede app — IG satıcı alışkanlığına bağlı değil",
            "Fark: IG vitrin + uygulama teklif + (üründe) emanet",
        ]
    )
    pdf.add_page()
    pdf.band("3. Mimari")
    pdf.p("UI (Expo Router) → hooks/session → repository → expo-sqlite")
    pdf.bullets(
        [
            "Seçim: Expo + sqlite (ders MVP)",
            "Alternatif NestJS+Redis: süre sığmaz",
            "AsyncStorage: ilişkisel teklif zayıf",
        ]
    )
    pdf.band("4. Açılış kanıtı")
    pdf.try_image(DOCS / "acilis-ekrani.png", w=70)
    pdf.add_page()
    pdf.band("5. Wireframe / Figma yedek")
    board = ROOT / "design" / "figma-screens" / "00-board.png"
    pdf.try_image(board, w=178)
    pdf.band("6. Checklist")
    pdf.bullets(
        [
            "≥5 ekran wireframe",
            "2+ rakip + tek cümle fark",
            "Mimari diyagram + 3 karşılaştırma",
            "Veri modeli",
            "Açılış SS + ≥3 commit",
            "AI günlüğü ≥3 yeni satır",
        ]
    )
    out = DOCS / "Hafta-2-Rapor.pdf"
    pdf.output(str(out))
    print("OK", out.name)


def make_week3():
    pdf = Report(3, 3)
    pdf.add_page()
    pdf.header_block("çekirdek teklif + kısıt + Play")
    pdf.band("1. Çekirdek")
    pdf.bullets(
        [
            "Keşfet + oluştur + detay teklif",
            "Anti-sniping (son 2 dk +2 dk, max 30)",
            "Kazanan belirleme (ended_winner)",
            "Idempotency + satıcı kendi ilanına teklif yok",
        ]
    )
    pdf.band("2. Kanıt board")
    pdf.try_image(DOCS / "kanit" / "hafta3-kanit-board.png", w=178)
    pdf.add_page()
    pdf.band("3. Kısıt kanıtı")
    pdf.p("Kamera: hafta3-04-olustur-foto.png · Offline: hafta3-05-offline.png")
    for name in ["hafta3-04-olustur-foto.png", "hafta3-05-offline.png"]:
        pdf.try_image(DOCS / "kanit" / name, w=60)
    pdf.add_page()
    pdf.band("4. Play / EAS")
    pdf.try_image(DOCS / "kanit" / "hafta3-play-hazir.png", w=178)
    pdf.bullets(
        [
            "Paket com.sidaryilmaz.artir",
            "eas.json preview AAB",
            "Keystore secrets/artir.keystore (Git dışı)",
            "İç test SS: EAS/Play oturumu sonrası",
        ]
    )
    pdf.band("5. Checklist")
    pdf.bullets(
        [
            "Çekirdek özellik kanıtları",
            "Kişisel kısıt kanıtı",
            "İmzalama notu",
            "AAB/Play SS (açık — hesap gerekli)",
            "AI günlüğü ≥6",
            "≥3 commit",
        ]
    )
    out = DOCS / "Hafta-3-Rapor.pdf"
    pdf.output(str(out))
    print("OK", out.name)


if __name__ == "__main__":
    make_week1()
    make_week2()
    make_week3()

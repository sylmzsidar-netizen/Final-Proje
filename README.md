# Artır

**Instagram’da yorumla yürüyen müzayedeleri sıralı, doğrulanabilir teklife taşıyan Android odaklı mobil uygulama.**

Satıcılar gönderi veya canlı yayın altında yorumla teklif topluyor; sıra karışıyor, sahte teklif çıkıyor, kazanan ödemiyor. **Artır** teklifin resmi kaynağını uygulama yapar; Instagram yalnızca duyuru vitrinidir (ad/logoda Instagram/Meta yok).

| Alan | Değer |
| --- | --- |
| Öğrenci | Sidar Yılmaz · _(numara karttan doldurun)_ |
| Ders | Mobil Uygulama Geliştirme — Final (6 hafta) |
| Uygulama adı | Artır |
| Paket | `com.sidaryilmaz.artir` |
| Platform | Android (öncelik) · Expo SDK 58 · Expo Go / emülatör |
| Dil | TypeScript · React Native · React 19 |
| Navigasyon | Expo Router (Stack + Tabs) |
| Yerel veri | `expo-sqlite` (Room karşılığı) |
| Auth | E-posta/telefon + demo OTP `123456` |
| Kişisel kısıt | Kamera (ilan) + offline teklif kuyruğu |
| Depo | [github.com/hbozcal/artir](https://github.com/hbozcal/artir) |
| Figma | [Artır — MVP 6 Ekran](https://www.figma.com/design/sTPQoJZ6ZIucM67u9G9T0H) |
| Wireframe | [`design/prototype.html`](design/prototype.html) · [`design/figma-screens/`](design/figma-screens/) |
| Sürüm | `1.0.0` (ders prototipi) |
| Durum | Hafta 1–3 + Faz 0 · kanıt/PDF hazır · **Play AAB / iç test SS açık** |

---

## İçindekiler

1. [Özet](#özet)
2. [Problem ve değer önerisi](#problem-ve-değer-önerisi)
3. [Özellikler](#özellikler)
4. [Ekranlar](#ekranlar)
5. [Teknoloji](#teknoloji)
6. [Hızlı başlangıç](#hızlı-başlangıç)
7. [Proje yapısı](#proje-yapısı)
8. [Mimari](#mimari)
9. [Kişisel kısıt](#kişisel-kısıt)
10. [Play / EAS](#play--eas)
11. [Dokümantasyon](#dokümantasyon)
12. [Haftalık yol haritası](#haftalık-yol-haritası)
13. [Bilinen sınırlar](#bilinen-sınırlar)
14. [Gizlilik](#gizlilik)

---

## Özet

Artır, **Instagram müzayede kaosunu uygulama içi sıralı teklife** çevirir:

- Teklif kaynağı uygulama (yorum ikincil / Faz 2+)
- Min artış, anti-sniping, idempotency
- Kamera ile ilan + offline teklif kuyruğu
- Kazanan otomatik; ödeme ürün vizyonunda emanet (ders stub)

---

## Problem ve değer önerisi

| | Instagram yorum | Artır |
| --- | --- | --- |
| Sıra | Karışık | Sunucu/sqlite zaman damgası |
| Geri çekme | Kolay | Kural: yasak |
| Ödeme | Elle | Emanet (ürün) / stub (ders) |
| Kimlik | Belirsiz | OTP + hesap |

**Tek cümlelik fark:** Instagram’ı vitrin yapıp teklifi uygulamada sıralı ve geri alınamaz kılar.

Persona özeti: Elif (satıcı), Mert (alıcı), Deniz (ikisi) — [docs/hafta-1-rapor.md](docs/hafta-1-rapor.md).

---

## Özellikler

| Özellik | Açıklama |
| --- | --- |
| OTP giriş | Demo `123456` |
| Keşfet | Filtre, geri sayım, durum şeridi |
| Oluştur | Kamera/galeri, fiyat, süre |
| Teklif | +min / +2× / +5× / serbest; onay uyarısı |
| Anti-sniping | Son 2 dk → +2 dk (max 30) |
| Kazanan | `ended_winner` / `ended_unsold` |
| Offline | `pending_bids` + flush |
| Instagram | Stub “bağla (yakında)” |

---

## Ekranlar

```
Açılış → OTP → Rol → Keşfet ⇄ Oluştur ⇄ Tekliflerim ⇄ Profil
                              ↓
                       auction/[id] → teklif
```

Görseller: [design/ekran-akisi.png](design/ekran-akisi.png) · [docs/kanit/](docs/kanit/) · [design/figma-screens/](design/figma-screens/)

---

## Teknoloji

Expo SDK 58 · TypeScript · Expo Router · expo-sqlite · expo-image-picker · expo-network · Source Sans 3 · EAS preview AAB

---

## Hızlı başlangıç

```bash
cd app
npm install --legacy-peer-deps
npm start
npm run typecheck
```

Kanıt/PDF yenileme:

```bash
python docs/scripts/make_kagit_tasarim.py
python docs/scripts/make_kanit.py
python design/scripts/make_screens.py
python docs/scripts/make_hafta_pdfs.py
```

---

## Proje yapısı

```
/
├── README.md · AGENTS.md · .env.example
├── app/                 ← Expo (çalıştırılacak kök)
├── design/              ← DESIGN-SYSTEM, prototype, figma-screens
├── docs/                ← raporlar, PDF, kanit, Faz 0
└── secrets/             ← keystore (Git dışı)
```

---

## Mimari

UI → hooks/session → repository (auctions/bids/users) → expo-sqlite  
Ayrıntı: [docs/mimari-diyagram.md](docs/mimari-diyagram.md)

---

## Kişisel kısıt

- **Kamera:** `app/(tabs)/olustur.tsx` · `src/lib/photos.ts`  
- **Offline:** `pending_bids` · `flushPendingBids` · Profil sayaç  
Kanıt: `docs/kanit/hafta3-04-olustur-foto.png` · `hafta3-05-offline.png`

---

## Play / EAS

- Paket `com.sidaryilmaz.artir` · alias `artir`  
- Fingerprint: [docs/play-eas-notlari.md](docs/play-eas-notlari.md)  
- Kanıt: `docs/kanit/hafta3-play-hazir.png`  
- Açık: EAS AAB + Play iç test SS

---

## Dokümantasyon

| Belge | İçerik |
| --- | --- |
| [docs/hafta-1-rapor.md](docs/hafta-1-rapor.md) / PDF | Problem, persona |
| [docs/hafta-2-rapor.md](docs/hafta-2-rapor.md) / PDF | UI, mimari |
| [docs/hafta-3-rapor.md](docs/hafta-3-rapor.md) / PDF | Çekirdek + Play |
| [docs/ai-gunlugu.md](docs/ai-gunlugu.md) | AI kaydı |
| [docs/prd.md](docs/prd.md) | Ürün PRD |
| [docs/faz0-*.md](docs/) | Meta / ödeme / mevzuat |
| [docs/Final_Projesi_Ogrenci_Kilavuzu.pdf](docs/Final_Projesi_Ogrenci_Kilavuzu.pdf) | Ders kılavuzu |
| [design/DESIGN-SYSTEM.md](design/DESIGN-SYSTEM.md) | Tokenlar |

---

## Haftalık yol haritası

| Hafta | Odak | Durum |
| --- | --- | --- |
| 1 | Problem, persona, kağıt | ✓ |
| 2 | UI, mimari, açılış | ✓ |
| 3 | Teklif, kısıt, Play yolu | ✓ (AAB SS açık) |
| 4–6 | AI sorgulama, test, mağaza, final | Bekliyor |

---

## Bilinen sınırlar

- Gerçek Instagram OAuth yok (Faz 2)
- Gerçek emanet ödeme yok (stub)
- Tek cihaz sqlite
- Play iç test SS hesap gerektirir

---

## Gizlilik

[docs/gizlilik-politikasi.md](docs/gizlilik-politikasi.md)

## Lisans

Ders projesi — eğitim amaçlı.

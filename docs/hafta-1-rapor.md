# Haftalık Rapor – Hafta 1

| | | | |
| --- | --- | --- | --- |
| Öğrenci | Sidar Yılmaz | Numara | _(öğrenci kartından doldurun)_ |
| Proje | Artır | Tarih | 02.12.2026 |
| Ders | Mobil Uygulama Geliştirme | Paket | `com.sidaryilmaz.artir` |
| Depo | https://github.com/hbozcal/artir | PDF | `docs/Hafta-1-Rapor.pdf` |

## 1. Hedef

Kılavuzun sorduğu soru “hangi uygulamayı yapayım?” değil, “hangi gerçek problemi çözüyorum?”. Bu hafta Instagram altında **yorumla teklif** toplayan satıcıların sıra karışıklığı, sahte teklif ve ödenmeyen kazanan sorununu sabitledim; ürünü scraping botu değil **uygulama-resmi teklif + Instagram vitrin** olarak tanımladım.

## 2. Problem ve hedef kullanıcı

Satıcılar Instagram gönderi/hikâye/canlı yayın altında yorumla teklif topluyor. Teklif sırası karışıyor, geri çekilen veya sahte teklifler çıkıyor, kazanan ödemiyor; satıcı her şeyi elle takip ediyor.

**Artır**, satıcının ilanı uygulamadan açmasını, duyuruyu Instagram’da paylaşmasını ve tekliflerin uygulamada sıralı / geri alınamaz olmasını sağlar. Kazanan otomatik belirlenir; ödeme (ürün vizyonunda) emanette tutulur. Ders MVP’sinde ödeme stub’tır; teklif motoru ve ilan akışı çalışır.

**Hedef kullanıcı:** Instagram’da koleksiyon, vintage, giyim, sanat, elektronik satan bireysel/kurumsal satıcılar; teklif veren takipçiler ve müzayede meraklıları (Türkiye, TRY).

## 3. Üç persona

| Persona | Rol | Uygulamayı neden kullanır |
| --- | --- | --- |
| Elif, 28, vintage satıcı | Satıcı | Canlı yayında yorumları kaçırmamak; tek panelden müzayede + kargo |
| Mert, 24, koleksiyoncu | Alıcı | Şeffaf teklif geçmişi, geçilince bildirim, güvenli ödeme |
| Deniz, 35, galeri | Satıcı + alıcı | Birden fazla ilanı yönetmek; sahte teklifi azaltmak |

## 4. AI gerçek dışı varsayımlar (≥2)

| AI varsayımı | Neden gerçek dışı | Düzeltme (üründe) |
| --- | --- | --- |
| Instagram şifresi / scraping ile yorum çek | Meta şart ihlali, hesap kapanır | Yalnız OAuth + resmi API (Faz 2); MVP’de teklif uygulamadan |
| Uygulama adında “Instagram” | Marka kuralları | Ad: **Artır** |
| Kendi emanet cüzdanı | Lisans riski | Lisanslı ödeme ortağı (Faz 0); MVP stub |
| DM ile kritik bildirim | Mesajlaşma penceresi kısıtı | Push / e-posta / SMS (ürün); MVP yerel uyarı |

## 5. Fikir tablosu (AI → benim değişiklik)

| AI önerisi | Benim değişikliğim | Neden |
| --- | --- | --- |
| Yalnız Instagram yorum teklifi | Hibrit: uygulama resmi, yorum ikincil | Kimlik + sıra doğrulanabilir |
| Uygulama içi canlı video | Instagram yayını vitrin; teklif uygulamada | Kapsam / mağaza politikası |
| Kapalı zarf + Hollanda usulü | İngiliz usulü artan teklif | MVP sade |
| Anında kripto ödeme | TRY + 3DS (ürün); stub (ders) | Mevzuat / ders süresi |
| Sosyal liderlik skoru | Güven skoru + ihlal puanı | İtibar; oyunlaştırma yok |

## 6. Kişisel kısıt (plan → uygulamada)

**Kısıt:** kamera + offline çalışma.

| Plan (Hafta 1) | Uygulamada (kanıt) |
| --- | --- |
| İlanda 1–10 fotoğraf | `app/(tabs)/olustur.tsx` · `expo-image-picker` · `src/lib/photos.ts` |
| Ağ yokken teklif kaybı yok | `pending_bids` + `flushPendingBids` · Profil’de bekleyen sayaç |

## 7. Veri modeli (özet)

| Tablo | Alanlar | Erişim / kural |
| --- | --- | --- |
| `users` | phone/email, role, trust, verification_level | Oturum |
| `auctions` | title, start/current price, ends_at, status, photo | Keşfet / detay |
| `bids` | auction_id, bidder_id, amount, idempotency_key, ts | Append-only |
| `pending_bids` | offline kuyruk | Yalnız cihaz (kısıt) |
| `meta` | session anahtarları | Cihaz |

Şema: `app/src/lib/db.ts` · tipler: `app/src/types.ts` · ürün SQL: `docs/sql-sema.md`.

## 8. Kağıt tasarım (AI’siz)

- Pano: `docs/kagit-tasarim.jpg` / `.png` (`docs/scripts/make_kagit_tasarim.py`)
- Ekranlar: `docs/kagit-screens/` (01–03)
- HTML yedek: `design/prototype.html`
- Not: `docs/kagit-cizim.md`

## 9. Git

- Depo: https://github.com/hbozcal/artir  
- İlk commit’ler: iskelet + kanıt paketi (≥3)

## 10. Kanıt checklist (kılavuz)

- [x] Kağıt tasarım fotoğrafı / wireframe
- [x] Problem ≤3 cümle + hedef kullanıcı
- [x] 3 persona + AI varsayım düzeltmeleri
- [x] Fikir tablosu (öneri / değişiklik / neden)
- [x] Kişisel kısıt + kullanım planı (kamera + offline)
- [x] Git deposu + ilk commit
- [x] AI günlüğü ≥3 satır (`docs/ai-gunlugu.md`)

## 11. Uygulama ile eşleşme

| Rapor iddiası | Kod |
| --- | --- |
| OTP giriş | `app/auth.tsx` · demo OTP `123456` |
| Müzayede listesi | `(tabs)/index` |
| Teklif motoru | `src/repository/bidsRepo.ts` |
| Offline kuyruk | `pending_bids` · Profil sayaç |

## 12. Gelecek hafta

≥6 ekran, rakip, mimari diyagram, 3 mimari karşılaştırma, açılış kanıtı — Hafta 2.

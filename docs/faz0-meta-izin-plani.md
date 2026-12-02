# Faz 0 — Meta / Instagram izin planı

> Bu belge hukuki tavsiye değildir. İzin adları ve limitler Meta geliştirici dokümantasyonundan **yayın öncesi yeniden doğrulanmalıdır**.

## Hedef model

- Satıcı: Instagram **Professional** (Business/Creator) hesabını OAuth ile bağlar.
- Teklif resmi kaynağı: **Artır uygulaması**.
- Yorumdan teklif: ikincil (Faz 2+); IG kimliği uygulama hesabıyla eşleşmeli.

## Yapılacaklar (kapı ölçütü)

| # | Görev | Durum |
| --- | --- | --- |
| 1 | Meta Developer App oluştur | Bekliyor (öğrenci/ürün hesabı) |
| 2 | Instagram API with Instagram Login / Graph API ürününü ekle | Bekliyor |
| 3 | Gerekli izinleri listele ve App Review notlarını hazırla | Taslak aşağıda |
| 4 | Webhook doğrulama + imza kontrolü tasarımı | `docs/api-sozlesmesi.md` |
| 5 | Data deletion callback URL planı | Gizlilik politikasında not |
| 6 | Marka: uygulama adı/logosunda Instagram yok | **Artır** ✓ |

## İzin taslağı (doğrulanacak)

Muhtemel kapsam örnekleri (isimler değişebilir — dokümandan teyit):

- `instagram_business_basic`
- `instagram_business_manage_comments`
- `instagram_business_manage_messages` (yalnız pencere içi; kritik bildirim için güvenilmez)

**Kullanılmayacak:** şifre isteme, scraping, otomasyon botları.

## MVP (ders) kararı

Gerçek OAuth App Review süresi 6 haftalık derse sığmayabilir → uygulamada **“Instagram bağla (yakında)” stub** + paylaşım kartı metni/deep link simülasyonu. Üretim yolu bu belgede tutulur.

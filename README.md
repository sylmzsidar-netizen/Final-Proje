# Artır

**Instagram'da yorumla yürüyen müzayedeleri gerçek zamanlı, sıralı, zaman damgalı ve çakışmaya dayanıklı teklife taşıyan Android mobil uygulaması.**

Satıcılar gönderi veya canlı yayın altında yorumla teklif toplarken sıra karışıyor, eş zamanlı tekliflerde "kim önce verdi" tartışması çıkıyor ve son saniye (sniping) teklifleri adaleti bozuyor. **Artır**, teklifin tek resmî kaynağı olarak sunucu zaman damgası ve veritabanı satır kilidi (`SELECT … FOR UPDATE`) kullanır; Instagram yalnızca duyuru vitrini olarak kalır.

| Alan | Değer |
| --- | --- |
| **Öğrenci** | Sidar Yılmaz · **No:** `231903036` |
| **Ders** | Mobil Uygulama Geliştirme — 6 Haftalık Final Projesi |
| **Uygulama Adı** | Artır |
| **Android Paket Adı** | `com.sidaryilmaz.artirapp` |
| **Final Sürüm** | `1.0.6` (`versionCode: 4`) |
| **Kesin Kişisel Kısıt** | **Gerçek zamanlı teklif + en yüksek teklif tutarlılığı (eş zamanlı çakışma çözümü)** |
| **Platform & Yığın** | Android · Expo SDK 58 · React Native 0.88 · React 19 · TypeScript · Expo Router |
| **Sunucu & Veri** | Supabase (PostgreSQL 17, Auth, Realtime, RLS, `SECURITY DEFINER` RPC) + `AsyncStorage` (oturum & çevrimdışı teklif kuyruğu) |
| **GitHub Deposu** | [github.com/sylmzsidar-netizen/Final-Proje](https://github.com/sylmzsidar-netizen/Final-Proje) |
| **Figma Tasarımı** | [Artır — 13 Ekran (`01`–`13`)](https://www.figma.com/design/0uga7h3y9WctG2thPsG3L0) |
| **Gizlilik Politikası** | [sites.google.com/view/aritir-gizlilik/ana-sayfa](https://sites.google.com/view/aritir-gizlilik/ana-sayfa) |
| **Google Play Durumu** | Dahili test & Kapalı test (`Artır Test`) · İmzalı AAB (Play) + İmzalı APK (canlı demo) |

---

## İçindekiler

1. [Problem ve Değer Önerisi](#problem-ve-değer-önerisi)
2. [Özellikler](#özellikler)
3. [Kesin Kişisel Kısıt — Gerçek Zamanlı Teklif ve Çakışma Çözümü](#kesin-kişisel-kısıt--gerçek-zamanlı-teklif-ve-çakışma-çözümü)
4. [Ekran Akışı ve Tasarım](#ekran-akışı-ve-tasarım)
5. [Teknik Mimari](#teknik-mimari)
6. [Kurulum ve Çalıştırma](#kurulum-ve-çalıştırma)
7. [İmzalı APK ve AAB Üretimi](#imzalı-apk-ve-aab-üretimi)
8. [AI Günlüğü ve AI Hataları Özeti](#ai-günlüğü-ve-ai-hataları-özeti)
9. [Proje Yapısı ve Haftalık Raporlar](#proje-yapısı-ve-haftalık-raporlar)
10. [Bilinen Sınırlar ve Gizlilik](#bilinen-sınırlar-ve-gizlilik)

---

## Problem ve Değer Önerisi

| Boyut | Instagram Yorumları | Artır |
| --- | --- | --- |
| **Teklif Sırası** | Karışık, istemci saatine bağlı | PostgreSQL sunucu zaman damgası (`HH:mm:ss`) |
| **Eş Zamanlı Çakışma** | İki kişi aynı fiyatı yazabiliyor | `SELECT … FOR UPDATE` satır kilidi + `conflict` yanıtı |
| **Mükerrer / Çift Tıklama** | Aynı teklif iki kez düşebiliyor | Kilit içi `idempotency_key` kontrolü |
| **Son Saniye (Sniping)** | Korumasız | Son 2 dk içinde teklif gelirse +2 dk uzatma (maks. 30) |
| **Takip Yükü** | Sürekli yenilemek gerekiyor | eBay tarzı Otomatik Teklif (Proxy) + "Teklifiniz geçildi!" bildirimi |

**Tek cümlelik fark:** Instagram'ı duyuru vitrini olarak bırakıp müzayede teklifini gerçek zamanlı, sunucu zaman damgalı ve eş zamanlı çakışmaya dayanıklı hâle getirir.

---

## Özellikler

| Özellik | Uygulamadaki Karşılığı |
| --- | --- |
| **Kimlik Doğrulama & Profil** | Yeni kayıtlarda `@alparslan.edu.tr` + uygulama içi 6 haneli telefon OTP + tek kişi/tek hesap kilidi (`Seviye 2`); mevcut test hesapları giriş yapabilir |
| **Shill Bidding Koruması** | Sunucuda `seller_id = auth.uid()` engeli + aynı cihazdan ikinci hesapla teklif/otomatik teklif engeli (`dev_*` cihaz kimliği) |
| **Sahte İlan & Teslim Güvencesi** | Satıcı itibar puanı & tamamlanan teslim sayısı, canlı kamera / galeri fotoğraf kaynağı sinyali, 6 haneli yüz yüze teslim kodu + kanıt fotoğrafı ve sahte ilan ihbarı |
| **Fiziksel Güvenlik (Yüz Yüze Teslim)** | 4 kamuya açık/kameralı kampüs teslim noktası, **"Buluşma Yerimi Paylaş"** ve tek dokunuş **"Acil Durum (112)"** butonu |
| **Keşfet (Canlı Akış)** | Kategori filtre çipleri, geri sayım ve Supabase Realtime ile sayfa yenilemeden fiyat güncelleme |
| **Müzayede Oluşturma** | Kamera / galeri ile ilan fotoğrafı (`expo-image-picker`), başlangıç fiyatı, süre ve durum notu |
| **Gerçek Zamanlı Teklif** | `+min` / `+2×` / `+5×` / serbest tutar, `● Canlı senkron` göstergesi, `HH:mm:ss` sunucu zaman damgası |
| **Eş Zamanlı Çakışma & İdempotency** | Sunucuda `FOR UPDATE` satır kilidi; çakışmada `conflict: true`, `current_price` ve `min_required` döner |
| **Anti-Sniping Koruması** | Bitişe son 2 dakika kala gelen her geçerli teklifte süre otomatik `+2 dk` uzar (en fazla 30 uzatma) |
| **Otomatik Teklif (Proxy Bidding)** | `auto_bids` tablosu (yalnız kendi üst limitini okuyan RLS), `set_auto_bid` & `resolve_auto_bids` motoru, geçmişte `Oto` etiketi |
| **Anlık Geçilme Bildirimi** | `expo-notifications` + Realtime `bids` INSERT dinleyicisi; bildirim izni reddedilse bile çalışan kırmızı uygulama içi uyarı bandı |
| **Çevrimdışı (Offline) Dayanıklılık** | Ağ kesilince son bilinen veri korunur; `AsyncStorage` içindeki `artir_pending_bids` kuyruğu ağ hatasını (`retryable`) saklar, kural reddini kuyruktan düşer |
| **Otomatik Kapanış & Kazanan** | `close_expired_auctions` RPC ile süresi dolan müzayedelerde `ended_winner` / `ended_unsold` ve kazanan kartı |

---

## Kesin Kişisel Kısıt — Gerçek Zamanlı Teklif ve Çakışma Çözümü

Uygulamanın kişisel kısıtı olan **"Gerçek zamanlı teklif + en yüksek teklif tutarlılığı (eş zamanlı çakışma çözümü)"** üç katmanda birlikte çalışır:

1. **Veritabanı Satır Kilidi (`app/supabase-schema.sql` → `place_bid`):**
   - Her teklif `SECURITY DEFINER` PostgreSQL RPC fonksiyonu olan `place_bid` üzerinden geçer (`bids` tablosuna doğrudan istemci `INSERT` yetkisi kapalıdır).
   - Fonksiyon ilk adımda `SELECT … FROM public.auctions WHERE id = p_auction_id FOR UPDATE` ile ilgili müzayede satırını kilitler.
   - Kilit alındıktan **sonra** `idempotency_key` kontrol edilir (böylece eş zamanlı çift tıklamada yarış penceresi tamamen kapanır).
   - Tutar geçerliliği (`NaN`, `±Infinity`, `≤ 0`, `> 10.000.000` reddi), satıcı kısıtı ve minimum artış doğrulanır. Eş zamanlı başka bir teklif fiyatı yükselttiyse `conflict: true`, `current_price` ve `min_required` döndürülür.
   - Kilit serbest bırakılmadan `resolve_auto_bids` çağrılır; kayıtlı otomatik teklif üst limitleri aynı atomik işlem içinde karşılaştırılıp yeni en yüksek teklif tek seferde kesinleştirilir.
2. **Gerçek Zamanlı Yayın (Supabase Realtime):**
   - `supabase_realtime` yayınında `public.auctions` ve `public.bids` tabloları açıktır.
   - Keşfet (`app/(tabs)/index.tsx`), Tekliflerim (`app/(tabs)/tekliflerim.tsx`) ve Detay (`app/auction/[id].tsx`) ekranları WebSocket üzerinden anlık güncellenir; Detay ekranında `● Canlı senkron` göstergesi ve sunucu `HH:mm:ss` zaman damgası yer alır.
   - `useOutbidNotifications` hook'u Realtime `bids` INSERT olaylarını dinleyerek kullanıcının teklifi geçildiğinde anlık Android bildirimi ve uygulama içi uyarı bandı gösterir.
3. **Çevrimdışı Kuyruk ve Hata Ayrımı (`app/src/repository/bidsRepo.ts`):**
   - Ağ kesintisinde gönderilemeyen teklifler `retryable: true` olarak `AsyncStorage` (`artir_pending_bids`) kuyruğuna kaydedilir; bağlantı geri gelince aynı `idempotency_key` ile güvenle yeniden gönderilir.
   - Kural reddi veya çakışma (`retryable: false`) kuyrukta sonsuza dek bırakılmaz; kullanıcıya yeni minimum tutar gösterilir.
4. **Canlı Doğrulama — 50 Realtime Teklif + 10× Çakışma Fırtınası (`10/10 PASS`):**
   - Supabase (`fbsmegicjinipkdxpvvb`) üzerinde tek birleşik WebSocket kanalı (`subscribeToAuctionLive`) ile **`rpcOk=50/50`**, **`rtBids=50/50`**, **`rtAuctionUpdates=50`**, `dbCount=50`, `price=600` (ort. RPC `368 ms`, ort. Realtime `613 ms`, P95 `825 ms`, maks. `1565 ms`).
   - Aynı `610 TL` tutara 10 paralel istek (`Promise.all`): **tam `1` kabul (`ok=1`), `9` çakışma reddi (`conflict=9`), `dbCount=51`**. Idempotency, geçersiz tutar (`0/-50/99M`), shill bidding ve `set_auto_bid` (`700 TL`) tümü geçti.

---

## Ekran Akışı ve Tasarım

```text
Açılış (/) ──► Giriş (/auth) ──► Profil Kurulum (/onboarding)
                                       │
                                       ▼
        ┌──────────────┬───────────────┼───────────────┐
        ▼              ▼               ▼               ▼
     Keşfet         Oluştur       Tekliflerim       Profil
  (Canlı liste)  (Kamera/ilan)   (Canlı takip)  (Kuyruk/kısıt)
        │                              │
        └──────────────► Detay (/auction/[id]) ◄───────┘
                         • Canlı teklif + HH:mm:ss
                         • Otomatik teklif (Proxy)
                         • Çakışma / Kazandınız / Offline
```

- **Figma (13 ekran):** `01 Açılış`, `02 Auth`, `03 Rol`, `04 Keşfet`, `05 Detay`, `06 Teklif`, `07 Oluştur`, `08 Profil`, `09 Bağlantı yok`, `10 Kazandınız`, `11 Eş zamanlı çakışma`, `12 Otomatik teklif (Proxy)`, `13 Teklifiniz geçildi bildirimi` — [Figma dosyası](https://www.figma.com/design/0uga7h3y9WctG2thPsG3L0)
- **Tasarım Sistemi:** Lacivert-teal marka paleti (`#23394d` / `#13828a`), amber fiyat vurgusu, **Source Sans 3** yazı tipi, 48dp dokunma hedefi — [`design/DESIGN-SYSTEM.md`](design/DESIGN-SYSTEM.md)

---

## Teknik Mimari

```text
Expo Router UI (Keşfet · Oluştur · Tekliflerim · Profil · auction/[id])
        │
        ▼
Hooks & Servisler (useAppBootstrap · useOutbidNotifications · notifications · network)
        │
        ▼
Repository Katmanı (usersRepo · auctionsRepo · bidsRepo)
        ├──────────────────────────────┐
        ▼                              ▼
Supabase Cloud (PostgreSQL 17)    Yerel Depolama
• Auth + RLS politikaları         • AsyncStorage (`artir_pending_bids`)
• Realtime (auctions, bids)       • AsyncStorage (Supabase kalıcı oturum)
• RPC: place_bid (FOR UPDATE)
       set_auto_bid / resolve_auto_bids
       close_expired_auctions
```

Ayrıntılı katman, tablo ve RLS diyagramı: [`docs/mimari-diyagram.md`](docs/mimari-diyagram.md)

---

## Kurulum ve Çalıştırma

### Ön Koşullar
- Node.js 20+ ve npm
- Android Studio / Android SDK (yerel emülatör veya derleme için)
- Supabase proje anahtarları (`app/.env` dosyasına yazılır; Git'e eklenmez)

### Adımlar

```bash
# 1. Depoyu klonlayın
git clone https://github.com/sylmzsidar-netizen/Final-Proje.git
cd Final-Proje/app

# 2. Ortam değişkenlerini oluşturun (.env.example referansıyla)
# EXPO_PUBLIC_SUPABASE_URL=https://<proje>.supabase.co
# EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key>

# 3. Bağımlılıkları kurun ve tip denetimini çalıştırın
npm install --legacy-peer-deps
npm run typecheck

# 4. Geliştirme sunucusunu başlatın
npm start
```

> **Not:** Veritabanı şeması ve tüm RPC/RLS migration'ları [`app/supabase-schema.sql`](app/supabase-schema.sql) dosyasında yer alır.

---

## İmzalı APK ve AAB Üretimi

- **Paket:** `com.sidaryilmaz.artirapp` · **Sürüm:** `1.0.6` (`versionCode: 4`)
- **Play Upload Key SHA-1:** `BD:5D:67:BF:4E:82:79:AB:1D:19:21:EB:F3:24:73:B7:DA:50:EA:ED`
- Keystore (`.jks`) ve `credentials.json` dosyaları `.gitignore` ile Git dışında tutulur.
- Hem Google Play için **imzalı AAB** (`bundleRelease`) hem de canlı cihaz demosu için **imzalı APK** (`assembleRelease`) aynı Upload Key ile imzalanıp `jarsigner` + `apksigner` ile doğrulanır.
- Ayrıntılar ve imza doğrulama komutları: [`docs/play-eas-notlari.md`](docs/play-eas-notlari.md)

---

## AI Günlüğü ve AI Hataları Özeti

Tüm 6 haftalık birikimli kayıt [`docs/ai-gunlugu.md`](docs/ai-gunlugu.md) dosyasında tutulmaktadır (eski satırlar silinmeden büyütüldü). Öne çıkan ve doğrudan düzeltilen 4 kritik AI hatası:

1. **Kilit sırası yarış penceresi (`place_bid`):** AI ilk sürümde `idempotency_key` kontrolünü `SELECT … FOR UPDATE` satır kilidinden önce yazmıştı; eş zamanlı iki istek aynı anda kilide ulaşmadan geçebiliyordu. Kilit başa alınarak yarış penceresi kapatıldı (`2ce00d9`).
2. **Geçersiz sayı doğrulaması (`place_bid`):** Sunucu fonksiyonu `NaN` ve `Infinity` tutarlarını reddetmiyordu; `place_bid_validate_amount` migration'ı ile `0 < tutar ≤ 10.000.000` ve sonlu sayı kontrolü eklendi (`2ce00d9`).
3. **Çevrimdışı kuyruk ve açılış kilidi (`bidsRepo.ts`, `useAppBootstrap.ts`):** AI, kural ihlaliyle reddedilen teklifleri kuyrukta bırakıyor ve internetsiz açılışta `getUserById` boş dönünce oturumlu kullanıcıyı giriş ekranına atıyordu. `retryable` ayrımı ve `AsyncStorage` oturum önceliği ile çözüldü.
4. **Yanlış paket/keystore eşleşmesi & mağaza metni abartısı:** AI paket adını yalnız `app.json`'da güncelleyip `build.gradle`'ı unutmuştu ve mağaza açıklamasında olmayan "emanet ödeme" vaadi yazmıştı. Her ikisi manuel denetimle düzeltildi.

---

## Proje Yapısı ve Haftalık Raporlar

```text
Final-Proje/
├── README.md                  ← Final proje tanıtımı ve kurulum rehberi
├── STATE.md                   ← Proje durum özeti
├── .env.example               ← Supabase ortam değişkeni şablonu
├── app/                       ← Expo SDK 58 / React Native uygulaması + supabase-schema.sql
├── design/                    ← DESIGN-SYSTEM.md, Source Sans 3 fontları, ekran görselleri
└── docs/                      ← Hafta 1–6 raporları (PDF/HTML/MD), kanıtlar, mağaza paketi
```

| Hafta | Odak | Rapor |
| --- | --- | --- |
| **Hafta 1** | Problem, 3 persona, kağıt tasarım, fikir tablosu, kişisel kısıt | [`docs/Hafta-1-Rapor.pdf`](docs/Hafta-1-Rapor.pdf) |
| **Hafta 2** | 8 ekran wireframe/Figma, 3 mimari karşılaştırması, rakip incelemesi | [`docs/Hafta-2-Rapor.pdf`](docs/Hafta-2-Rapor.pdf) |
| **Hafta 3** | Çekirdek teklif motoru, Supabase geçişi, imza anahtarı & Play yolu | [`docs/Hafta-3-Rapor.pdf`](docs/Hafta-3-Rapor.pdf) |
| **Hafta 4** | Gerçek zamanlı teklif, `FOR UPDATE` kilidi, AI kod sorgulama, offline | [`docs/Hafta-4-Rapor.pdf`](docs/Hafta-4-Rapor.pdf) |
| **Hafta 5** | Test planı (10 senaryo), Proxy Bidding, anlık bildirim, mağaza/ASO | [`docs/Hafta-5-Rapor.pdf`](docs/Hafta-5-Rapor.pdf) |
| **Hafta 6** | Kod donması, `PGRST201` + fotoğraf düzeltmesi, 4 güven kısıtı, `1.0.6 (vc4)` APK/AAB & savunma | [`docs/Hafta-6-Rapor.pdf`](docs/Hafta-6-Rapor.pdf) |

Diğer belgeler: [`docs/ai-gunlugu.md`](docs/ai-gunlugu.md) · [`docs/mimari-diyagram.md`](docs/mimari-diyagram.md) · [`docs/play-store/magaza-bilgileri.md`](docs/play-store/magaza-bilgileri.md) · [`docs/gizlilik-politikasi.md`](docs/gizlilik-politikasi.md) · [`docs/savunma-hazirlik.md`](docs/savunma-hazirlik.md)

---

## Bilinen Sınırlar, Güven Modeli ve Gizlilik

- **Ödeme aracılığı yoktur — güveni ne sağlıyor?** Artır ödeme/emanet (escrow) işlemi yapmaz (6493/BDDK kapsamında lisanssız para tutmamak için). Bunun yerine güven 4 katmanlı olarak sağlanır: (1) `@alparslan.edu.tr` + telefon OTP ile gerçek kişi ve tek hesap doğrulaması, (2) sunucuda `seller_id` kontrolü + aynı cihazdan ikinci hesapla teklif (shill bidding) engeli, (3) satıcı itibar puanı, tamamlanan teslim sayısı, canlı kamera/galeri fotoğraf sinyali, 6 haneli teslim onay kodu ve sahte ilan ihbarı, (4) kamuya açık/kameralı kampüs teslim noktaları, *"Buluşma Yerimi Paylaş"* ve **112 Acil Durum** butonu.
- **Gerçek SMS sağlayıcı:** Uygulama içi telefon OTP akışı şu an demo simülasyonu (180 sn / 3 deneme) ile çalışır; canlı üretimde SMS sağlayıcı (Twilio / Netgsm) bağlantısı Faz 2'dedir.
- **Instagram bağlantısı:** Gerçek Meta Graph API OAuth entegrasyonu App Review gerektirdiğinden Profil ekranında "yakında" olarak konumlandırılmıştır.
- **Gizlilik politikası:** [https://sites.google.com/view/aritir-gizlilik/ana-sayfa](https://sites.google.com/view/aritir-gizlilik/ana-sayfa) · Yerel kopya: [`docs/gizlilik-politikasi.md`](docs/gizlilik-politikasi.md)
- **Lisans:** Eğitim amaçlı ders projesi.

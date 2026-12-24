# Artır — Proje Durum Özeti (`STATE.md`)

**Son güncelleme:** 24.12.2026  
**Öğrenci:** Sidar Yılmaz · **No:** 231903036 · **Ders:** Mobil Uygulama Geliştirme (6 Haftalık Final Projesi)

---

## 1. Proje Kimliği ve Bağlı Hesaplar

| Alan | Değer |
| --- | --- |
| **Uygulama Adı** | Artır |
| **Android Paket Adı** | `com.sidaryilmaz.artirapp` *(eski `com.sidaryilmaz.artir` keystore çakışması yüzünden yenilendi)* |
| **Final Sürüm** | **`1.0.6` (`versionCode: 4`)** |
| **Kesin Kişisel Kısıt** | **Gerçek zamanlı teklif + en yüksek teklif tutarlılığı (eş zamanlı çakışma çözümü)** |
| **Aktif GitHub Deposu** | `https://github.com/sylmzsidar-netizen/Final-Proje` (`main`) |
| **Aktif Yerel Repo** | `C:\Users\sylmz\.gemini\antigravity\scratch\Final-Proje` |
| **Çalışma / Yedek Klasörü** | `C:\Users\sylmz\.gemini\antigravity\scratch\Artir-Sidar-Yilmaz-mobil` *(yerel `node_modules`, `builds/` ve keystore yedeği)* |
| **Supabase Projesi** | `fbsmegicjinipkdxpvvb` (`https://fbsmegicjinipkdxpvvb.supabase.co`, PostgreSQL 17 + Auth + Realtime) |
| **Figma Dosyası** | `https://www.figma.com/design/0uga7h3y9WctG2thPsG3L0` *(13 ekran: `01`–`13`)* |
| **Expo / EAS Projesi** | `@sidar_07/artir` (`projectId: 689e7618-c47d-4b4f-a21b-020093940d45`) |
| **Gizlilik Politikası URL** | `https://sites.google.com/view/aritir-gizlilik/ana-sayfa` |
| **Google Play Durumu** | `com.sidaryilmaz.artirapp` · Dahili test & Kapalı test (`Artır Test`) · Önceki yükleme `2 (1.0.4)`; final `artirapp-1.0.6-vc4-imzali.aab` hazır |
| **Play İmza Anahtarı (Upload Key)** | SHA1: `BD:5D:67:BF:4E:82:79:AB:1D:19:21:EB:F3:24:73:B7:DA:50:EA:ED` (`OPJxwNnS6w`). Yerel yedek: `Artir-Sidar-Yilmaz-mobil\app\credentials\android\keystore.jks` + `credentials.json` **(Git dışında tutuluyor!)** |

---

## 2. Tamamlanan Çalışmalar (Hafta 1–6 — Final Teslim Paketi Hazır)

### Hafta 1–5 Özeti
- **Supabase Migration'lar:** `profiles_insert_own`, `api_grants_and_bid_rpc`, `place_bid_validate_amount`, `place_bid_concurrency_and_idempotency` (`FOR UPDATE` başta), `add_proxy_bidding` (`auto_bids`, `set_auto_bid`, `resolve_auto_bids`).
- **Mobil Uygulama:** Keşfet, Oluştur (kamera/galeri), Tekliflerim, Profil, Detay (`● Canlı senkron`, `HH:mm:ss`, Proxy Bidding, `expo-notifications` geçilme bildirimi + uygulama içi kırmızı band).
- **Figma & Play:** 13 ekran (`01`–`13`), gizlilik politikası URL'si, 512×512 simge, 1024×500 özellik grafiği, ASO ve 4 haftalık tanıtım planı.

### Hafta 6 (Kod Donması, Gerçek Cihaz Düzeltmesi, 4 Güven Kısıtı ve 50 Realtime Teklif Testi)
- **Gerçek cihaz hata düzeltmesi (`PGRST201` + fotoğraf):** `auto_bids` sonrası oluşan çift FK (`HTTP 300 / PGRST201`) `profiles!auctions_seller_id_fkey` açık ilişkisiyle çözüldü (`auctionsRepo.ts`); yerel `file://` yerine cihazlar arası çalışan sıkıştırılmış JPEG / Storage yapısına geçildi (`photos.ts`).
- **Çevrimdışı açılış & manifest temizliği:** `useAppBootstrap.ts` / `profil.tsx` offline koruması eklendi; `POST_NOTIFICATIONS` izni manifestte etkin, kullanılmayan medya/depolama izinleri `tools:node="remove"` ile temizlendi.
- **4 kritik güven ve güvenlik kısıtı (`src/lib/trustSafety.ts` + UI + `supabase-trust-safety.sql`):**
  1. **Gerçek kişi doğrulama:** Kayıt Ol'da `@alparslan.edu.tr` + uygulama içi 6 haneli telefon OTP (180 sn / 3 deneme) + tek kişi = tek hesap kilidi (`Seviye 2`). Mevcut test hesapları Giriş Yap'ta korunuyor.
  2. **Shill bidding koruması:** Sunucu `seller_id = auth.uid()` engeli + aynı cihaz kimliği (`dev_*`) ile ikinci hesaptan teklif/otomatik teklif engeli.
  3. **Sahte ilan & teslim güvencesi:** Satıcı itibar puanı & tamamlanan teslim sayısı kartı, canlı kamera vs galeri fotoğraf uyarı sinyali, 6 haneli yüz yüze teslim onay kodu + kanıt fotoğrafı, *"Sahte ilan / sorun bildir"* ihbarı.
  4. **Fiziksel güvenlik:** 4 kamuya açık/kameralı kampüs teslim noktası, *"Buluşma Yerimi Paylaş"* ve **"Acil Durum (112)"** butonu.
- **50 Realtime teklif + 10× paralel çakışma fırtınası (`10/10 PASS`):**
  - `subscribeToAuctionLive` tek birleşik kanalı, `SUBSCRIBED` senkronu, 250–300 ms coalesce, eski HTTP yanıtı ezme koruması (`seqRef`) ve 3 sn OS bildirim throttle eklendi.
  - Canlı Supabase (`fbsmegicjinipkdxpvvb`) testi (`auction_rt50_my1uufa5`): `rpcOk=50/50`, `rtBids=50/50`, `rtAuctionUpdates=50`, `dbCount=50`, `price=600` (RPC ort. `368 ms`, RT ort. `613 ms`, P95 `825 ms`, maks. `1565 ms`).
  - 10× paralel `610 TL` çakışma: `ok=1`, `conflict=9`, `dbCount=51`; idempotency, geçersiz tutar (`0/-50/99M`), shill bidding ve Proxy Bidding (`700 TL`) tümü geçti.
- **Final dokümanlar & rapor:** `README.md`, `docs/mimari-diyagram.md`, `docs/play-eas-notlari.md`, `docs/ai-gunlugu.md` (43 satır + 4 somut AI hatası), `docs/savunma-hazirlik.md`, `docs/hafta-6-rapor.html` ve **`docs/Hafta-6-Rapor.pdf`** (4 sayfa).
- **Final imzalı çıktılar (`Artir-Sidar-Yilmaz-mobil/builds/`):**
  - `artirapp-1.0.6-vc4-imzali.aab` (Google Play Console)
  - `artirapp-1.0.6-vc4-imzali.apk` (Gerçek cihaz & canlı demo)

---

## 3. Kullanıcı Tarafından Yapılacak Son Opsiyonel Adımlar
1. `Artir-Sidar-Yilmaz-mobil\builds\artirapp-1.0.6-vc4-imzali.aab` dosyasını Play Console **Dahili test** / **Kapalı test – Artır Test** kanalına `4 (1.0.6)` sürümü olarak yükle.
2. *(İsteğe bağlı)* `app/supabase-trust-safety.sql` dosyasını Supabase Dashboard → SQL Editor'de çalıştırarak `UNIQUE (phone)`, `delivery_confirmations` ve `fraud_reports` tablolarını sunucuda da aktif et.
3. Final oturumundan sonraki 24 saat içinde `Hafta-6-Rapor.pdf` Sayfa 4'teki **Change Request sonuç notu** bölümünü doldur.

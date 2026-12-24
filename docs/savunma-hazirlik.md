# Artır — Canlı Savunma ve Change Request Hazırlık Rehberi (Hafta 6)

**Öğrenci:** Sidar Yılmaz (`231903036`) · **Paket:** `com.sidaryilmaz.artirapp` · **Sürüm:** `1.0.6 (vc4)`  
**Kesin Kişisel Kısıt:** Gerçek zamanlı teklif + en yüksek teklif tutarlılığı (eş zamanlı çakışma çözümü)

---

## 1. 5 Dakikalık Sunum Akışı

1. **Problem (45 sn):** Instagram gönderi/canlı yayın altındaki yorum mezatlarında sıra karışıyor, iki kişi aynı fiyatı yazdığında tartışma çıkıyor ve son saniye teklifleri adaleti bozuyor.
2. **Kullanıcı & Fark (45 sn):** 3 persona — Elif (vintage satıcı), Mert (koleksiyoncu alıcı), Deniz (galeri sahibi). **Tek cümlelik fark:** Instagram yalnızca duyuru vitrini; teklif Artır'da gerçek zamanlı, sunucu zaman damgalı ve geri alınamaz.
3. **Mimari & Kişisel Kısıt (1.5 dk):** Expo Router + Supabase (PostgreSQL 17, Auth, Realtime, RLS) + `AsyncStorage` çevrimdışı kuyruk. Tüm teklifler `SECURITY DEFINER` `place_bid` RPC'sinden geçer; `SELECT … FOR UPDATE` satır kilidi + `idempotency_key` + `resolve_auto_bids` tek atomik işlemde çalışır.
4. **AI Kullanımı & Kalite (1 dk):** 6 haftada birikimli AI günlüğü (39 satır), AI'ın ürettiği kodda yakalanan 4 somut hata (kilit sırası yarış penceresi, `NaN` kabulü, offline kuyruk/başlatma hatası, mağaza metni abartısı).
5. **Yayın & Sonuç (1 dk):** `com.sidaryilmaz.artirapp` (`1.0.5 / vc3`) imzalı AAB Play Console Dahili & Kapalı test (`Artır Test`) kanallarında, canlı gizlilik politikası ve ASO/tanıtım paketi hazır.

---

## 2. 5 Dakikalık Canlı Demo Senaryosu (Gerçek Cihaz · İmzalı APK)

1. **Açılış & Giriş:** İmzalı `artirapp-1.0.6-vc4-imzali.apk` açılır; Kayıt Ol ekranında `@alparslan.edu.tr` + telefon OTP (`Seviye 2`) ve tek hesap kilidi gösterilir, ardından mevcut oturumla Keşfet ekranına geçilir.
2. **Gerçek Zamanlı Teklif & Zaman Damgası:** Bir müzayede detayı açılır (`● Canlı senkron` göstergesi). Hızlı teklif (`+min`) verilir; sunucu `HH:mm:ss` zaman damgası ve güncel fiyat anında güncellenir.
3. **Otomatik Teklif (Proxy Bidding):** Detay ekranındaki *"Otomatik teklif (Üst limit)"* kartından tavan tutar girilir; ikinci cihaz/hesaptan daha düşük teklif gelince sunucunun otomatik `+min` karşı teklif (`Oto` etiketi) verdiği ve geçilen kullanıcıda **"Teklifiniz geçildi!"** bildiriminin / kırmızı uyarı bandının çıktığı gösterilir.
4. **Çevrimdışı (Offline) Davranış:** Telefon Uçak Moduna alınır. Ekran çökmez, son veri korunur, teklif verilirse *"Bağlantı yok — kuyruğa alındı"* mesajı çıkar. Profil ekranında bekleyen teklif sayısı (`1`) görülür. İnternet açılıp *"Kuyruğu şimdi dene"* denince aynı `idempotency_key` ile sunucuya iletilir (veya fiyat yükseldiyse kural reddiyle temizlenir).

---

## 3. Kod Savunması — Örnek Sorular ve Net Cevaplar (10 dk)

| Olası Soru | Net Cevap ve Kod Konumu |
| --- | --- |
| **Giriş işlemi kodun neresinde gerçekleşiyor?** | Ekran: [`app/app/auth.tsx`](../app/app/auth.tsx) (`onSubmit`). Supabase Auth çağrıları: [`app/src/lib/auth.ts`](../app/src/lib/auth.ts) (`signInWithEmail`, `signUpWithEmail`). Oturum kontrolü ve yönlendirme: [`app/src/hooks/useAppBootstrap.ts`](../app/src/hooks/useAppBootstrap.ts) ve [`app/app/index.tsx`](../app/app/index.tsx). |
| **Bu veriyi neden böyle saklıyorsunuz?** | Müzayedeler, teklifler ve otomatik teklif limitleri tek doğru sunucu saati ve `FOR UPDATE` kilidi gerektirdiği için **Supabase PostgreSQL 17**'de tutulur. Yalnızca çevrimdışı teklif kuyruğu (`artir_pending_bids`) ve Supabase oturum belirteci cihazda **`AsyncStorage`** içinde saklanır ([`app/src/repository/bidsRepo.ts`](../app/src/repository/bidsRepo.ts), [`app/src/lib/supabase.ts`](../app/src/lib/supabase.ts)). |
| **İki kişi aynı anda aynı fiyatı verirse ne olur?** | [`app/supabase-schema.sql`](../app/supabase-schema.sql) içindeki `place_bid` RPC ilk satırda `SELECT … FROM auctions WHERE id = p_auction_id FOR UPDATE` ile satır kilidi alır. İlk istek teklifi yazar ve fiyatı artırır; bekleyen ikinci istek kilidi aldığında yeni fiyatı görür ve `conflict: true, current_price, min_required` ile reddedilir. UI bunu [`app/app/auction/[id].tsx`](../app/app/auction/[id].tsx) içinde kullanıcıya bildirir. |
| **İnternet yokken bu ekran ne yapıyor?** | `useAppBootstrap` kalıcı `session.userId` ile kullanıcının girişini korur. Keşfet, Tekliflerim ve Detay ekranları ağ hatasını `try/catch` ile yakalayıp son bilinen veriyi silmeden *"Bağlantı yok"* uyarısı gösterir. Teklif verilirse `bidsRepo.placeBid` teklifi `AsyncStorage` kuyruğuna (`artir_pending_bids`) yazar. |
| **API çağrısı başarısız olursa ne olur?** | `bidsRepo.ts` iki hatayı ayırır: ağ/bağlantı hatasında `retryable: true` dönüp teklifi kuyruğa alır; iş kuralı reddinde (düşük tutar, bitmiş ilan, kendi ilanı) `retryable: false` döner, kuyruktan düşer ve kullanıcıya net Türkçe neden gösterir. |
| **Otomatik teklifte rakibin üst limitini biri görebilir mi?** | Hayır. `public.auto_bids` tablosunda RLS politikası yalnızca `bidder_id = auth.uid()` satırlarını okumaya izin verir; karşılaştırma sunucuda `SECURITY DEFINER` `resolve_auto_bids` içinde yapılır. |
| **Bu kodu AI mı yazdı? Neyi neden değiştirdiniz?** | Evet, ilk taslakları AI üretti; ancak kod incelemesinde (1) `place_bid`'de `idempotency_key` kontrolünün `FOR UPDATE` kilidinden önce olduğunu görüp kilidi başa aldım, (2) `NaN`/`Infinity` doğrulama migration'ını ekledim, (3) `bidsRepo` kuyruk silme mantığını `retryable` ile ayırdım, (4) internetsiz açılışta `useAppBootstrap`'ın oturumu sıfırlamasını düzelttim. |
| **Mağaza sayfanızdaki iddiaları uygulama karşılıyor mu?** | Evet. Kısa/tam açıklamada yalnızca çalışan özellikler (gerçek zamanlı teklif, sunucu zaman damgası, anti-sniping, otomatik teklif, bildirim, çevrimdışı kuyruk) yer alır; ödeme aracılığı olmadığı ve Instagram entegrasyonunun Faz 2 olduğu açıkça yazılıdır. |
| **Kişi gerçek değilse / bot kendi ilanına teklif verirse ne olur?** | Kayıt Ol'da `@alparslan.edu.tr` + 6 haneli telefon OTP + tek kişi/tek hesap kilidi (`src/lib/trustSafety.ts`, `app/auth.tsx`). Shill bidding için hem sunucuda `place_bid` `seller_id = auth.uid()` engeli hem de aynı cihaz kimliği (`dev_*`) ile 2. hesaptan teklif engeli (`app/auction/[id].tsx`). |
| **"Ödeme aracılığı yapmaz" dediniz — o zaman güveni ne sağlıyor?** | 4 katman: (1) Kurumsal kimlik (`@alparslan.edu.tr` + OTP), (2) satıcı itibar puanı & tamamlanan teslim sayısı, (3) canlı kamera vs galeri uyarı sinyali + 6 haneli teslim onay kodu/kanıt fotoğrafı + sahte ilan ihbarı, (4) kamuya açık/kameralı kampüs teslim noktaları, *"Buluşma Yerimi Paylaş"* ve **112 Acil Durum** butonu. |

---

## 4. Olası Change Request Senaryoları (30–40 dk Hazırlık Haritası)

| Olası Değişiklik İsteği | Değişecek Dosyalar | Hızlı Uygulama Planı |
| --- | --- | --- |
| *"Keşfet'te arama kutusu veya fiyata göre sıralama ekle"* | `app/app/(tabs)/index.tsx` | State (`query`, `sortBy: 'ending' \| 'price_desc'`), `useMemo` ile filtre/sıralama, `Field` + `FilterChip`. |
| *"Kullanıcı kendi aktif teklif sayısını veya son baktığı ilanı üstte görsün"* | `app/app/auction/[id].tsx`, `app/app/(tabs)/index.tsx` | Detay açıldığında `AsyncStorage.setItem('artir_last_viewed', id)` yaz; Keşfet üstünde "Son incelediğin" kartı göster. |
| *"Teklif verirken onay diyaloğu veya maksimum artış sınırı ekle"* | `app/app/auction/[id].tsx` | `Alert.alert('Teklif onayı', ...)` ile onay adımı veya `amount > currentPrice * 10` uyarısı. |
| *"Müzayede detayında kalan süre son 1 dakikada kırmızı yanıp sönsün"* | `app/app/auction/[id].tsx`, `app/src/theme.ts` | `remainingMs < 60_000` koşuluyla `colors.danger` stil ve vurgu. |
| *"Çevrimdışı bekleyen teklifleri Profil'de listeleyip tek tek silebileyim"* | `app/app/(tabs)/profil.tsx`, `app/src/repository/bidsRepo.ts` | `listPendingBids()` verisini listele + `removePendingBid(localId)` helper'ı ekle. |
| *"İlan oluştururken minimum artış tutarını satıcı belirlesin"* | `app/app/(tabs)/olustur.tsx`, `app/src/repository/auctionsRepo.ts` | Form alanı (`minIncrement`), pozitif sayı doğrulaması, `createAuction` parametresine geçir. |

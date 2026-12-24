# AI günlüğü

Eski satırlar silinmez. Hedef: haftalık ≥6 satır; her satırda AI çıktısı → benim düzeltmem.

| Hafta | Aşama | AI'a verilen görev (özet) | AI çıktısı | Benim yaptığım | Neden? |
| --- | --- | --- | --- | --- | --- |
| 1 | Problem | Instagram müzayede uygulaması tanımla | Scraping / şifre ile giriş önerdi | Yalnız Meta resmi API + uygulama resmi teklif kaynağı | Platform şartları / hesap riski |
| 1 | Marka | “Instagram Mezat” adı | Marka adı Instagram içeriyordu | **Artır** (Meta markası yok) | Meta marka kuralları |
| 1 | Persona | 3 persona yaz | Herkese açık şehir pazarı | Satıcı / alıcı / platform; Instagram Professional satıcı | Hedef kitle netliği |
| 1 | Emanet | Kendi cüzdan sistemi | Lisanssız para tutma | Lisanslı ödeme kuruluşu pazaryeri (Faz 0 notu) | 6493 / BDDK riski |
| 1 | Şema | 30+ tablo mikroservis | Aşırı parçalı | users, auctions, bids, orders, drafts (MVP) | 6 hafta ders kapsamı |
| 1 | Auth | Firebase + KYC zorunlu | Ağır KYC | Demo OTP `123456` + seviye 0/1 stub | Sürtünmesiz prototip |
| 2 | Rakip | eBay / GittiGidiyor klonu | Genel pazaryeri | Fark: IG duyuru + uygulama teklif + emanet | Tek cümlelik fark |
| 2 | Mimari | NestJS + K8s + Redis cluster | Üretim yığını | Expo Router + expo-sqlite + yerel teklif motoru | Ders MVP |
| 2 | Wireframe | Canlı video yayın ekranı | Uygulama içi yayın | Instagram yayını vitrin; teklif uygulamada | Kapsam dışı: video yayın |
| 2 | HCI | Mor gradient / hap rozet | AI klişe UI | Lacivert-teal + amber fiyat; 48dp | DESIGN-SYSTEM |
| 2 | Tipografi | Inter / Roboto | Sistem fontu | Source Sans 3 | Marka tutarlılığı |
| 2 | Mikro metin | “Bid failed error 500” | Teknik jargon | “Teklif alınamadı, yeniden dene” | Suçlamayan Türkçe |
| 3 | Teklif | İstemci tarafı sıralama | Client timestamp | Sunucu/sqlite zaman damgası + idempotency | Çift teklif / yarış |
| 3 | Anti-sniping | Uzatma yok | Sniping açık | Son 2 dk → +2 dk, max 30 | İş kuralı |
| 3 | Proxy | Tam eBay proxy | Karmaşık | MVP’de manuel hızlı teklif; proxy Faz 2 | Kapsam |
| 3 | Room | Native Room zorunlu | Android Room | **expo-sqlite** + pending_bids | Expo SDK gerçeği |
| 3 | Kısıt | Kamera + offline | Ağır sync | `pending_bids` + image-picker + flush | Kişisel kısıt |
| 3 | Play/EAS | Yerel gradle AAB | Manuel imza | `eas.json` preview + play notları | İç test yolu |
| 3 | Instagram | Yorum webhook MVP | Graph API tam | Stub “bağlan” ekranı; gerçek OAuth Faz 2 | App Review süresi |
| 4 | Denetim | Supabase'i güvenlik açısından tara | 2 uyarı (SECURITY DEFINER fonksiyonlar; sızan parola koruması kapalı) | Yetkileri sorguladım: anon kapalı, authenticated kasıtlı; parola koruması açılmadı | Fonksiyonlar tek giriş yolu; ayar panel gerektirir |
| 4 | Sunucu | place_bid kodunu incele | NaN tutarı kabul ediyordu | Geçersiz/aşırı tutarı reddeden migration (place_bid_validate_amount) | Fiyatı bozabilirdi |
| 4 | Ekran | Detay ekranını ağ kesilince test et | Hatada ekran "Yükleniyor…" kalıyordu | Repo hata fırlatıyor, ekran son veriyi koruyor | Boş ekran |
| 4 | Offline | Teklif kuyruğunu incele | Reddedilen teklif sonsuza dek kuyrukta; ağ hatasında teklif kaybolabiliyordu | retryable bayrağı: ağ → kuyruk, kural reddi → çıkar | Teklif kaybı |
| 4 | Tip | npm run typecheck | seedIfEmpty sayıyı data'dan okuyordu | { count } olarak düzelttim | Demo veri çoğalırdı |
| 4 | Özellik | Canlı teklif akışı | Realtime fonksiyonları yazılmış, kullanılmıyordu | Detay ekranına bağladım, kanalı kapattım | Anlık sıralı teklif |
| 4 | Doğrulama | Serbest tutar alanı | Yalnız sayı kontrolü; 0 ve negatif geçiyordu | 0 < tutar ≤ 10.000.000 | Anlamsız teklif |
| 4 | Çakışma | Eş zamanlı teklif & mükerrer kontrolü incele | idempotency_key kontrolü FOR UPDATE kilidinden önceydi (yarış penceresi) | Kilidi başa aldım, çakışmada conflict+current_price döndüren migration uyguladım | İki kişi/çift tıklamada tutarlılık |
| 4 | Canlı UI | Keşfet + Detay ekranlarını kısıta bağla | Keşfet 5 sn polling yapıyordu; geçmişte zaman damgası yoktu | Keşfet'e Realtime, Detay'a HH:mm:ss sunucu zaman damgası ve çakışma uyarısı ekledim | Gerçek zamanlı teklif kısıtı |
| 4 | Emülatör UI | Pixel 6 üzerinde sekmeleri kontrol et | Alt sekme çubuğunda ikon tanımlanmadığı için ☒ kutucukları çıkıyordu | `(tabs)/_layout.tsx` içinde `tabBarIconStyle: { display: 'none' }` ile Figma'daki metin sekme yapısına eşitledim | Bozuk ikon görünümü giderildi |
| 5 | Git | Git kurulumu ve H1-H4 commit geçmişi oluştur | winget ile Git 2.56 kuruldu, .gitignore gizli dosyalar için sıkılaştırıldı | H1-H4 için 4, H5 için 3 ayrı commit oluşturdum (keystore/credentials hariç) | Haftalık Git kanıtı ve güvenli geçmiş |
| 5 | Proxy Bid | eBay tarzı otomatik teklif motoru tasarla | auto_bids tablosu + set_auto_bid/resolve_auto_bids RPC + detay UI üretildi | FOR UPDATE kilidi içine alıp 130→160→210 TL senaryosunu canlı test ettim | Hocanın önerisi; eş zamanlı tutarlılık |
| 5 | Bildirim | Teklif geçildi anlık bildirimi ekle | expo-notifications + Realtime dinleyici + uygulama içi uyarı bandı üretildi | İzin reddedilirse çökmeden uygulama içi banda düşecek şekilde doğruladım | Hocanın önerisi; kullanıcıyı geri çekme |
| 5 | Hata | Tekliflerim ekranını incele | Ağ hatasında try/catch ve Realtime yenileme eksikti | Hata yakalama, uyarı satırı ve Realtime aboneliği ekledim (6d4b94b) | Test planı kapsamı |
| 5 | Mağaza/ASO | Play Store metinleri, gizlilik politikası ve ASO hazırla | Taslak metinlerde ödeme/canlı yayın gibi olmayan vaatler çıkabiliyordu | Yalnızca çalışan özellikleri bıraktım; ödeme olmadığını açıkça not düştüm | Play politikası ve savunma tutarlılığı |
| 5 | Politika | Play Console kurumsal hesap reddi incele | Finansal özellikler / kategori nedeniyle red geldiği tespit edildi | Finansal özellikler "sağlamıyor" ve kategori "Araçlar" yapılıp tekrar gönderildi | Kişisel geliştirici hesabı uyumu |
| 6 | Kod donması | İnternetsiz açılış ve Profil ekranını denetle | `useAppBootstrap` çevrimdışıyken `user=null` olduğu için kullanıcıyı giriş ekranına atıyordu; `profil.tsx` de `setUser(null)` ile adı siliyordu | Oturum kontrolünü kalıcı `session.userId` üzerine alıp Profil'de son kullanıcı bilgisini korudum | Çevrimdışı prova ve kod donması kararlılığı |
| 6 | Cihaz Hatası | Gerçek cihazda ilan yayınlama ve fotoğraf yükleme hatasını çöz | Hafta 5 `auto_bids` tablosu `auctions↔profiles` arasında 2. ilişki oluşturduğu için PostgREST `PGRST201` (HTTP 300) hatası veriyordu; ayrıca `photos.ts` yalnızca tek cihazda kalan `file://` kaydediyordu | `profiles!auctions_seller_id_fkey` açık ilişkisiyle `PGRST201` giderildi; `photos.ts` tüm cihazlarda açılan sıkıştırılmış JPEG / Storage yapısına geçirildi | Gerçek cihaz testi bulgusu; çoklu cihaz fotoğraf desteği |
| 6 | Android/İzin | Final `1.0.5 (vc3)` native manifesti kontrol et | Eski `android/AndroidManifest.xml` içinde `POST_NOTIFICATIONS` yoktu; engellenmiş medya izinleri duruyordu | `expo prebuild --platform android` yenilendi, `POST_NOTIFICATIONS` ve `tools:node="remove"` doğrulandı | Gerçek cihaz bildirimi ve Play izin uyumu |
| 6 | Dokümantasyon | Final README ve mimari diyagramı güncelle | Taslakta yerel kuyruk hâlâ `expo-sqlite` yazılıyordu; gerçek kod (`bidsRepo.ts`) `AsyncStorage` kullanıyordu | Kodla birebir eşleşmesi için `README.md` ve `mimari-diyagram.md` `AsyncStorage` olarak düzeltildi | Kod–doküman tutarlılığı ve savunma hazırlığı |
| 6 | Derleme/İmza | Final `1.0.5 (vc3)` imzalı APK ve AAB üret | `build.gradle` `release` bloğu `signingConfigs.debug` kullanıyordu | `credentials.json` üzerinden `BD:5D:67:BF` Upload Key ile imzalama yapılandırılıp AAB + APK doğrulandı | Play Console imza uyumu ve demo APK |
| 6 | Güven & Güvenlik | 4 güven kısıtını (kimlik, shill bidding, teslim kanıtı, fiziksel güvenlik) uygulamaya ekle | İlk taslak `profiles.UPDATE` ile telefon/doğrulama seviyesi güncellemeyi öneriyordu | Canlı Supabase yetkisi test edildi (`42501`); `phone`/`verification_level` yalnız `INSERT` anında, teslim/fotoğraf metaverisi `auctions.description` içinde tutuldu | Sunucu RLS/GRANT uyumu ve güvenli çok katmanlı mimari |
| 6 | Sürüm `1.0.6 (vc4)` | Final imzalı APK ve AAB sürümünü 4 güven kısıtıyla yeniden üret | Windows 260 karakter CMake yolu derlemeyi düşürüyordu | `buildStagingDirectory` ve `CMAKE_OBJECT_PATH_MAX=240` ile kısa yolda temiz release imzası alındı | Play Console ve canlı savunma APK hazırlığı |
| 6 | Yük Testi (50 RT) | Canlı Supabase'te 50 Realtime teklif + 10× paralel çakışma fırtınası test et | İlk testte 2 ayrı kanal aynı yükte `46/50` olay aldı ve Node soketi açık kaldı | `subscribeToAuctionLive` tek birleşik kanal + `SUBSCRIBED` senkronu + 250 ms coalesce + bildirim throttle ile `50/50` (`10/10 PASS`, P95 `825 ms`) sağlandı | Kesin kişisel kısıtın yüksek trafik altında sıfır kayıpla kanıtlanması |

---

## AI Hataları Bölümü (6 Haftalık Kritik Bulgular ve Düzeltmeler)

Aşağıdaki 4 bulgu, AI tarafından üretilen kod veya metinlerin körü körüne kabul edilmeyip kod incelemesi ve testlerle yakalanarak düzeltildiği somut örneklerdir:

1. **Eş zamanlı yarış penceresi (`app/supabase-schema.sql` → `place_bid`):**
   - *AI hatası:* İlk RPC sürümünde `idempotency_key` mükerrer kontrolü `SELECT … FOR UPDATE` satır kilidinden önce yapılıyordu; eş zamanlı çift tıklamada iki istek kilide girmeden önce kontrolü geçebiliyordu.
   - *Düzeltme:* `FOR UPDATE` satır kilidi fonksiyonun en başına alındı; `conflict: true`, `current_price` ve `min_required` döndüren `place_bid_concurrency_and_idempotency` migration'ı uygulandı (`2ce00d9`).
2. **Geçersiz sayı doğrulaması (`app/supabase-schema.sql` → `place_bid`):**
   - *AI hatası:* İstemci ve sunucu tarafında `NaN`, `±Infinity`, `≤ 0` ve aşırı büyük tutarlar reddedilmiyordu; tek bir bozuk istek müzayede fiyatını bozabiliyordu.
   - *Düzeltme:* Sunucuda `place_bid_validate_amount` migration'ı (`0 < tutar ≤ 10.000.000` ve sonlu sayı kontrolü) eklendi (`2ce00d9`).
3. **Çevrimdışı kuyruk ve internetsiz açılış hatası (`app/src/repository/bidsRepo.ts`, `app/src/hooks/useAppBootstrap.ts`):**
   - *AI hatası:* Kural ihlaliyle reddedilen teklifler kuyruktan çıkarılmıyordu; ayrıca uygulama internetsiz açıldığında `getUserById` boş dönünce `needsAuth = true` olarak oturumlu kullanıcıyı giriş ekranına atıyordu.
   - *Düzeltme:* `retryable` bayrağı ile ağ hatası / kural reddi ayrıldı (`2ce00d9`); `useAppBootstrap` içinde kalıcı `session.userId` esas alınarak çevrimdışı açılış korundu.
4. **Keystore/paket uyumsuzluğu ve mağaza metni abartısı (Hafta 5):**
   - *AI hatası:* Paket adı yalnızca `app.json`'da değiştirilip `android/app/build.gradle` güncellenmediği için yanlış keystore indirildi; mağaza taslak metninde uygulanmamış "emanet ödeme" vaadi yer aldı.
   - *Düzeltme:* `build.gradle` ve `prebuild` senkronize edilip doğru `BD:5D:67:BF` Upload Key ile imzalama doğrulandı; mağaza metninden olmayan tüm vaatler çıkarılıp *"Artır şu an ödeme aracılığı yapmaz"* notu eklendi.

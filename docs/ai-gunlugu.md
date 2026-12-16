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

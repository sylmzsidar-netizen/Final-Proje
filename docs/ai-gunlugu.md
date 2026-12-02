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

# Artır — Play Console'a girilecek bilgiler

Bu dosyadaki metinleri Play Console'daki ilgili alanlara kopyala-yapıştır yap. Uygulamada olmayan bir özellik vaat edilmemiştir.

## Mağaza girişi (Ana mağaza girişi)

**Uygulama adı (≤30):**
```
Artır – Sıralı Müzayede
```

**Kısa açıklama (≤80):**
```
Müzayede aç, teklif ver: teklifler sıralı, zaman damgalı ve geri alınamaz.
```

**Tam açıklama (≤4000):**
```
Artır, sosyal medyada yorumla yürüyen müzayedeleri düzenli hale getirir. Duyurunuzu istediğiniz yerde yapın, teklifleri Artır'da toplayın: kimin önde olduğu ve kimin kazandığı tartışmaya yer bırakmadan belli olur.

SATICI İÇİN
• Ürün fotoğrafını kameradan çekin ya da galeriden seçin
• Başlık, kategori, başlangıç fiyatı ve süreyi girip müzayedeyi yayınlayın
• Her teklif en az belirlediğiniz artış kadar yüksek olmak zorunda

ALICI İÇİN
• Aktif müzayedeleri kategoriye göre süzün, bitmek üzere olanları görün
• Tek dokunuşla hızlı teklif (+artış) ya da serbest tutarla teklif verin
• Kalan süre, güncel fiyat ve teklif geçmişi tek ekranda
• "Tekliflerim" ekranında önde mi, geçildiniz mi hemen görün

ADİL MÜZAYEDE
• Teklifler sunucuda zaman damgasıyla sıralanır ve geri alınamaz
• Son 2 dakikada gelen teklif süreyi 2 dakika uzatır; son saniye "kapma" olmaz
• Aynı teklif iki kez kaydedilmez

İNTERNET YOKKEN DE
• Bağlantınız koptuğunda verdiğiniz teklif kaybolmaz; telefonda bekler ve bağlantı gelince gönderilir

Not: Bu sürümde uygulama içi ödeme yoktur; kazanan belirlendikten sonra ödeme ve teslimat alıcı ile satıcı arasında yapılır.
```

**Uygulama kategorisi:** Alışveriş
**İletişim e-postası:** s.ylmzsidar@gmail.com
**Gizlilik politikası URL:** https://github.com/sylmzsidar-netizen/Final-Proje/blob/main/docs/gizlilik-politikasi.md

**Grafikler (bu klasörde):**
- Uygulama simgesi 512×512: `play-icon-512.png`
- Öne çıkan grafik 1024×500: `feature-graphic-1024x500.png`
- Telefon ekran görüntüleri (en az 2, en fazla 8; 1080×1920 veya benzeri): emülatörde uygulamayı açıp Keşfet, Müzayede detayı, Oluştur ve Tekliflerim ekranlarından al (emülatör araç çubuğundaki kamera simgesi). Figma tasarımları gerçek ekran görüntüsü olmadığı için kullanma.

## Uygulama içeriği (Policy → App content)

| Bölüm | Cevap |
| --- | --- |
| Gizlilik politikası | Yukarıdaki URL |
| Reklamlar | Uygulamada reklam yok |
| Uygulama erişimi | "Tüm işlevler veya bazı işlevler kısıtlı" → Giriş gerekir. İnceleme için bir test hesabı oluştur (uygulamada Kayıt ol) ve e-posta/şifresini buraya yaz. |
| İçerik derecelendirmesi | Anketi doldur: Kategori "Tüm diğer uygulama türleri". Şiddet, cinsellik, küfür, uyuşturucu: Hayır. Kullanıcılar etkileşime girebilir mi / içerik paylaşabilir mi: **Evet** (ilan ve teklif). Konum paylaşımı: Hayır. Dijital ürün satın alma: Hayır. |
| Hedef kitle | **18 ve üzeri** (müzayede ve para teklifi) |
| Haber uygulaması | Hayır |
| Devlet uygulaması | Hayır |
| Finansal özellikler | Hiçbiri (uygulama ödeme almıyor) |
| Sağlık | Hayır |

## Veri güvenliği formu (Data safety)

**Veri topluyor veya paylaşıyor mu?** Evet, topluyor. Paylaşmıyor.
**Aktarım sırasında şifreleniyor mu?** Evet (HTTPS).
**Kullanıcı verilerin silinmesini isteyebilir mi?** Evet — gizlilik politikasındaki e-posta yolu.
**Hesap silme URL'si:** gizlilik politikası URL'si + `#4-hesabınızı-ve-verilerinizi-silme`

| Veri türü | Toplanıyor | Paylaşılıyor | Zorunlu mu | Amaç |
| --- | --- | --- | --- | --- |
| Kişisel bilgi → E-posta adresi | Evet | Hayır | Zorunlu | Hesap yönetimi |
| Kişisel bilgi → Ad | Evet | Hayır | Zorunlu | Uygulama işlevi |
| Uygulama etkinliği → Diğer kullanıcı içeriği (ilan, teklif) | Evet | Hayır | Zorunlu | Uygulama işlevi |
| Fotoğraflar | **Hayır** — fotoğraf yalnız cihazda kalır, sunucuya gönderilmez | — | — | — |
| Konum, rehber, finansal bilgi, sağlık, mesaj, dosya, cihaz kimliği | Hayır | — | — | — |

## Mağazanın istediği ama uygulamada henüz eksik olanlar

- **Uygulama içinden hesap silme:** Play, hesap oluşturulabilen uygulamalarda uygulama içinden de silme yolu istiyor. Şu an yalnız e-posta ile talep var. Profil ekranına "Hesabımı sil" eklenmeli (Hafta 4).
- **Kötüye kullanımı bildir / engelle:** Kullanıcı içeriği (ilan) olan uygulamalardan bekleniyor. İlan detayına "Bildir" eklenmeli.
- **Kapalı test:** Yeni kişisel geliştirici hesabında üretime çıkmak için 12 testçiyle 14 gün kapalı test gerekir. Ders için zorunlu olan yalnız **iç test**.

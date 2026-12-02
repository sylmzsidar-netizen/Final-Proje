# Artır — Gizlilik politikası (taslak)

**Son güncelleme:** 2 Aralık 2026  
**Uygulama:** Artır (`com.sidaryilmaz.artir`)  
**İletişim:** _(öğrenci / proje e-postası doldurulacak)_

Bu metin ders prototipi için hazırlanmış bir taslaktır; ticari yayın öncesi KVKK uzmanıyla güncellenmelidir.

## Toplanan veriler

| Veri | Amaç | Saklama |
| --- | --- | --- |
| E-posta / telefon | Hesap, OTP | Hesap silinene dek |
| Ad / rol | Profil | Hesap silinene dek |
| İlan fotoğrafları | Müzayede | İlan + yasal süre |
| Teklif kayıtları | Sıralama / anlaşmazlık | Denetim politikasına göre |
| Cihaz içi taslak / offline kuyruk | Offline çalışma | Cihazda |

Demo OTP sürümünde veriler **cihazdaki sqlite** içinde tutulur; bulut senkronu yoktur.

## Kullanıcı hakları

- Hesap silme (uygulama içi Profil → çıkış / sil stub)
- Veri erişim talebi için iletişim kanalı
- Instagram bağlantısı (ürün) istediği an kaldırılabilir

## Meta

Üretimde Instagram bağlantısı açılırsa Meta data deletion callback desteklenecektir (`docs/faz0-meta-izin-plani.md`).

## Üçüncü taraflar

Ders MVP’sinde ödeme / analitik SDK yoktur. Üretimde lisanslı ödeme kuruluşu ve bildirim sağlayıcıları ayrı aydınlatmaya eklenir.

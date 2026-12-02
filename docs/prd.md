# Ürün gereksinimleri (PRD) — Artır · Faz 0 / Hafta 1–3 kesiti

## Vizyon

Instagram’da yorumla yürüyen müzayedeleri tek mobil uygulamada sıralı, doğrulanabilir ve (üründe) ödemeye bağlı hale getirmek.

## Kapsam — ders MVP (Hafta 1–3)

### Dahil

- Rol seçimi (alıcı / satıcı / ikisi)
- Demo OTP ile kayıt/giriş
- Müzayede oluşturma (fotoğraf, fiyat, süre)
- Keşfet + detay + geri sayım
- Teklif (min artış, anti-sniping, idempotency)
- Kazanan belirleme
- Kamera + offline teklif kuyruğu
- Güven skoru stub / ihlal puanı stub

### Hariç (ilk sürüm / ders)

- Gerçek Instagram OAuth & yorum webhook
- Gerçek emanet ödeme
- Uygulama içi video yayın
- Proxy (otomatik) teklif motorunun tam hali
- Kapalı zarf / Hollanda usulü
- Web alıcı arayüzü
- Uluslararası ödeme / kripto

## Kullanıcı hikâyeleri (MVP)

1. **Satıcı** olarak ilan fotoğrafı çekip müzayede açmak istiyorum; böylece duyuruyu Instagram’da paylaşabilirim.  
2. **Alıcı** olarak güncel fiyatı ve kalan süreyi görüp tek dokunuşla teklif vermek istiyorum.  
3. **Alıcı** olarak ağ yokken teklifimin kaybolmamasını istiyorum (kuyruk).  
4. **Sistem** olarak süre bitince en yüksek geçerli teklifi kazanan yapmalı.  
5. **Satıcı** olarak kendi müzayedema teklif verememeliyim.

## Kabul kriterleri (çekirdek)

- Aynı tutarda önce yazılan teklif geçerli (DB zaman damgası).  
- Son 2 dakikada teklif → süre +2 dk (≤30 uzatma).  
- Min artış altı teklif reddedilir.  
- Teklif geri alınamaz (UI uyarısı).  
- Offline teklif flush sonrası çifte yazılmaz (idempotency).

## Uç durumlar

| Durum | Beklenen |
| --- | --- |
| Süre bitiminde eşzamanlı teklif | Yazım sırası; süre kontrolü placeBid içinde |
| Ağ koptu | pending_bids; kullanıcıya mesaj |
| Satıcı kendi ilanı | Red |
| Teklif yok + süre bitti | ended_unsold |
| Max uzatma | Daha fazla uzatma yok; süre biter |

# Faz 0 — Ödeme / emanet ortağı görüşme notu

> Hukuki veya mali tavsiye değildir. Lansmandan önce avukat + mali müşavir + lisanslı ödeme kuruluşu ile doğrulayın.

## Neden kendi cüzdan yok?

Alıcı parasını platform hesabında tutmak **6493 sayılı Kanun** çerçevesinde ödeme hizmeti sayılabilir; lisansız emanet yüksek risklidir.

## Hedef ürün

Lisanslı ödeme kuruluşunun **pazaryeri / alt üye işyeri / ödeme havuzu** ürünü:

1. Alıcı 3D Secure ile öder  
2. Tutar bloke (escrow)  
3. Teslim onayı / otomatik onay → serbest bırakma  
4. Komisyon düşülür → satıcı IBAN  

## Görüşülecek sorular (şablon)

- Escrow / marketplace split destekleniyor mu?
- Chargeback ve itiraz süreci kimde?
- KYC satıcı/alıcı için zorunluluklar?
- TRY settlement süresi?
- Sandbox ve webhook imza modeli?
- Komisyon kesintisi API’de mi, panelde mi?

## Ders MVP

Ödeme ekranı **stub** (“Ödeme simülasyonu — demo”). Gerçek entegrasyon Faz 1+ kapı ölçütü.

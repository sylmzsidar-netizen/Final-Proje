# Haftalık Rapor – Hafta 3

| | | | |
| --- | --- | --- | --- |
| Öğrenci | Sidar Yılmaz | Numara | _(öğrenci kartından doldurun)_ |
| Proje | Artır | Tarih | 02.12.2026 |
| Ders | Mobil Uygulama Geliştirme | Paket | `com.sidaryilmaz.artir` |
| Depo | https://github.com/hbozcal/artir | PDF | `docs/Hafta-3-Rapor.pdf` |

## 1. Bu hafta hedefim

1. **Çekirdek özellik:** Keşfet + müzayede oluştur + teklif + anti-sniping + kazanan belirleme çalışsın.  
2. **Kişisel kısıt prototipi:** kamera fotoğrafı + offline teklif kuyruğu görünsün.  
3. **Play yolu:** paket adı, EAS/imza notu, iç test checklist hazır olsun.

## 2. Durum makinesi (MVP)

```
draft ──► active ──► ended_winner / ended_unsold
              │              │
              │              └─► payment_pending (stub)
              └─(iptal, teklif yoksa)─► cancelled
```

| Geçiş | Kim / ne | Etki |
| --- | --- | --- |
| draft → active | Satıcı yayınlar / seed | Keşfet’te görünür; sayaç işler |
| active → active (uzatma) | Son 2 dk teklif | `ends_at` +2 dk; `extension_count`++ (max 30) |
| active → ended_winner | Süre bitti + ≥1 teklif | `winner_bid_id` set |
| active → ended_unsold | Süre bitti + teklif yok | Yeniden listele mümkün |
| Teklif append | Alıcı | Min artış; satıcı kendi ilanına teklif yok |

Kod: `src/repository/bidsRepo.ts` · `auctionsRepo.ts`.

## 3. Ne tamamlandı?

| Madde | Kanıt (ekran / kod) |
| --- | --- |
| Çekirdek — keşfet | `(tabs)/index` · `docs/kanit/hafta3-03-kesfet.png` |
| Çekirdek — oluştur | `(tabs)/olustur` · `hafta3-04-olustur-foto.png` |
| Çekirdek — teklif | `auction/[id]` · `hafta3-06-detay-teklif.png` |
| Anti-sniping | `bidsRepo` uzatma kuralı |
| Kazanan | süre bitince `ended_winner` |
| Kısıt — kamera | `photos.ts` · `hafta3-04-olustur-foto.png` |
| Kısıt — offline | `pending_bids` · `hafta3-05-offline.png` |
| Auth OTP | `app/auth.tsx` · `hafta3-02-auth.png` |
| Açılış | `app/index` · `hafta3-01-acilis.png` · `docs/acilis-ekrani.png` |
| Play / EAS | `play-eas-notlari.md` · `hafta3-play-hazir.png` · keystore fingerprint |
| AI günlüğü ≥6 | `docs/ai-gunlugu.md` |
| Ajan tartışması | `docs/ajan-tartisma-hafta3.md` |
| Board | `docs/kanit/hafta3-kanit-board.png` |

## 4. Kişisel kısıt — uygulama eşleşmesi

| Beklenen | Gerçek |
| --- | --- |
| Kamera / galeri ile ilan görseli | Oluştur: kamera + galeri; URI kalıcı kopya |
| Offline teklif kaybı yok | Ağ yoksa `enqueuePendingBid`; ağ gelince flush |
| Kullanıcıya görünür | Offline banner + Profil “Bekleyen offline teklif: N” |

## 5. Play Console / imza

| Adım | Durum |
| --- | --- |
| Paket adı | `com.sidaryilmaz.artir` (`app.json`) |
| Keystore | `secrets/artir.keystore` (Git dışı) · alias `artir` · SHA1/SHA256 `play-eas-notlari.md` |
| AAB yolu | `eas.json` preview → `eas build -p android --profile preview` |
| Gizlilik | `docs/gizlilik-politikasi.md` · `play-console-checklist.md` |
| Hazırlık SS | `docs/kanit/hafta3-play-hazir.png` |

Engel: EAS/Play oturumu ortamda yok → keystore + fingerprint + hazırlık SS yazıldı; iç test SS hesapla tamamlanır.

## 6. Engel / çözüm

| Engel | Çözüm |
| --- | --- |
| “Room zorunlu” dili | **expo-sqlite** = Room karşılığı + pending_bids |
| Gerçek SMS OTP | Demo OTP `123456` |
| Gerçek Instagram OAuth | Stub bağlan; Faz 2 / Meta App Review |
| Gerçek emanet ödeme | Stub + Faz 0 ödeme ortağı belgesi |
| Eşzamanlı teklif yarışı | Idempotency key + sqlite tek yazım noktası |

## 7. Git (≥3 commit bu dönem)

- docs: Hafta 1–3 + Faz 0  
- feat(app): Expo MVP — auth, müzayede, teklif, kamera/offline  
- design: DESIGN-SYSTEM + prototype.html  

## 8. Zorunlu kanıt checklist (kılavuz)

- [x] Çekirdek özellik akışı belgelendi / kodda çalışır
- [x] Kişisel kısıt kanıtı (kamera + offline)
- [x] İmzalama / EAS adım notu
- [ ] İmzalı AAB Play iç testte *(EAS login + yükleme)*
- [ ] Play Console iç test SS
- [x] AI günlüğü ≥6 + en az 1 AI düzeltmesi
- [x] ≥3 commit (yerel)
- [x] Durum makinesi + teklif kuralları belgelendi

## 9. Mimari (özet)

UI → hooks/session → repository (auctions/bids/trust/pending) → expo-sqlite (+ demo OTP).

## 10. Gelecek hafta (Hafta 4 hazırlığı)

1. EAS AAB → iç test SS  
2. AI kod sorgulama (3 sorun + düzeltme)  
3. Hata yönetimi / offline smoke test  
4. (Opsiyonel) Proxy teklif + ödeme stub ekranı  

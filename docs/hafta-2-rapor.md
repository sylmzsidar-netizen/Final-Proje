# Haftalık Rapor – Hafta 2

| | | | |
| --- | --- | --- | --- |
| Öğrenci | Sidar Yılmaz | Numara | _(öğrenci kartından doldurun)_ |
| Proje | Artır | Tarih | 02.12.2026 |
| Ders | Mobil Uygulama Geliştirme | Paket | `com.sidaryilmaz.artir` |
| Depo | https://github.com/hbozcal/artir | PDF | `docs/Hafta-2-Rapor.pdf` |

## 1. Hedef

Kodlamaya geçmeden / çekirdek öncesi: ekran akışı (≥5), rakip farkı, mimari seçimi, veri modeli ve açılış ekranı kanıtını sabitlemek; HCI kararlarını (canlı fiyat, geri sayım, hızlı teklif) göstermek.

## 2. Ekran akışı (≥6) + wireframe

```
Açılış → OTP → Onboarding (rol) → Keşfet ⇄ Oluştur ⇄ Tekliflerim ⇄ Profil
                                      ↓
                               Müzayede detay → Teklif onayı
```

| # | Ekran | Rota | İş |
| --- | --- | --- | --- |
| 1 | Açılış | `app/index` | Marka + CTA |
| 2 | Auth | `app/auth` | Telefon/e-posta + demo OTP |
| 3 | Onboarding | `app/onboarding` | Rol: alıcı / satıcı / ikisi |
| 4 | Keşfet | `(tabs)/index` | Aktif müzayedeler, filtre |
| 5 | Detay | `auction/[id]` | Fiyat, sayaç, teklif geçmişi, teklif ver |
| 6 | Oluştur | `(tabs)/olustur` | İlan + kamera + başlangıç fiyatı |
| + | Tekliflerim | `(tabs)/tekliflerim` | Verdiğim teklifler / kazandıklarım |
| + | Profil | `(tabs)/profil` | Güven, offline kuyruk, çıkış |

**HTML prototip:** `design/prototype.html` · Tasarım: `design/DESIGN-SYSTEM.md`  
**Ekran akışı:** `design/ekran-akisi.png` · **Figma yedek:** `design/figma-screens/`

## 3. Rakipler

| Uygulama / kanal | Ne yapıyor | Zayıf yön |
| --- | --- | --- |
| Instagram yorum / canlı | Hızlı duyuru + teklif | Sıra belirsiz; sahte; ödeme elle |
| GittiGidiyor / eBay tarzı | Klasik müzayede | Instagram satıcı alışkanlığına bağlı değil |
| WhatsApp / DM satış | Kişisel satış | Ölçek yok; emanet yok |

**Fark (tek cümle):** Artır, Instagram’ı yalnızca **duyuru vitrini** yapıp teklifi **uygulamada sıralı ve geri alınamaz** kılar; kazananı otomatik belirler (ürün vizyonunda emanet ödeme).

## 4. Mimari diyagram

```
UI (Expo Router Stack+Tabs)
        ↓
Hooks / Session (demo OTP, rol)
        ↓
Repository (auctions · bids · users · pending_bids)
        ↓
expo-sqlite  (+ yerel sayaç / teklif motoru)
```

Ayrıntı: `docs/mimari-diyagram.md`.

### 3 mimari karşılaştırma

| Seçenek | Artı | Eksi |
| --- | --- | --- |
| Expo Router + expo-sqlite | Tek dil, hızlı MVP | Çok cihaz senkron yok (demo) |
| NestJS + Redis + RN | Gerçek zamanlı üretim | Backend süresi 6 haftaya sığmaz |
| Yalnız AsyncStorage | Basit | İlişkisel teklif geçmişi zayıf |

**Seçim:** Expo SDK · TypeScript · Expo Router · **expo-sqlite** · demo OTP.  
**Kişisel kısıt etkisi:** offline teklif için `pending_bids`; kamera URI’si `photos.ts` ile kalıcı.

## 5. Veri modeli (erişim)

| Varlık | Nerede | Kim erişir |
| --- | --- | --- |
| users | sqlite | Oturum sahibi |
| auctions | sqlite | Tüm oturumlu kullanıcılar (demo) |
| bids | sqlite | İlgili müzayede izleyicileri |
| pending_bids | sqlite | Yalnız cihaz (offline) |
| session meta | sqlite/meta | Cihaz |

## 6. HCI kararları

- Detayda **en belirgin**: kalan süre + güncel fiyat + tek dokunuş teklif
- Geçilme / kazanma / süre bitti renk + metinle ayrışır
- Dokunma ≥48dp · Source Sans 3 · Türkçe suçlamayan mikro metin
- Ayrıntı: `docs/hci-shneiderman.md` · `design/DESIGN-SYSTEM.md`

## 7. Açılış ekranı + Git

- Açılış kanıtı: `docs/acilis-ekrani.png` · `docs/kanit/hafta3-01-acilis.png` · rota `app/index.tsx`
- Depo: https://github.com/hbozcal/artir · ≥3 commit

## 8. Kanıt checklist (kılavuz)

- [x] ≥5 ekran wireframe / HTML + geçişler
- [x] 2+ rakip incelemesi + tek cümle fark
- [x] Mimari diyagram
- [x] 3 mimari karşılaştırma + gerekçe (+ kısıt etkisi)
- [x] Veri modeli
- [x] Açılış ekranı + commit’ler
- [x] AI günlüğü ≥3 yeni satır (Hafta 2 bloğu)

## 9. Uygulama ile eşleşme

| Rapor | Kod |
| --- | --- |
| 4 sekme | `app/(tabs)/_layout.tsx` |
| Keşfet | `(tabs)/index.tsx` |
| Oluştur | `(tabs)/olustur.tsx` |
| Tema | `src/theme.ts` · DESIGN-SYSTEM |

## 10. Gelecek hafta

Çekirdek teklif motoru + kişisel kısıt prototipi + Play/EAS — Hafta 3.

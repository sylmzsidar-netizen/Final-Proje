# Mimari Diyagram — Artır (Final Sürüm `1.0.6`)

Bu belge, Hafta 2'deki başlangıç mimarisinin Hafta 3–6 boyunca **Supabase (PostgreSQL 17 + Realtime + RLS)** ve **gerçek zamanlı teklif / eş zamanlı çakışma çözümü** kişisel kısıtına göre evrilmiş **son hâlini** belgeler.

## 1. Katmanlı Sistem Mimarisi

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│  1. SUNUM KATMANI — Expo Router UI (React Native 0.88 · TypeScript)          │
│     • / (Açılış) · /auth (@alparslan.edu.tr + OTP) · /onboarding (Rol)       │
│     • /(tabs): Keşfet, Oluştur (kamera sinyali + teslim noktası), Tekliflerim│
│     • /auction/[id]: Canlı teklif, Proxy, İtibar, Teslim Kodu, 112/Paylaş    │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │
┌────────────────────────────────────▼─────────────────────────────────────────┐
│  2. DURUM, OTURUM VE CANLI DİNLEYİCİ KATMANI (src/hooks · src/lib)           │
│     • useAppBootstrap (kalıcı oturum + çevrimdışı başlatma koruması)         │
│     • useOutbidNotifications (Realtime bids INSERT → Push + in-app band)     │
│     • notifications.ts (expo-notifications) · trustSafety.ts (4 güven kısıtı)│
│     • network.ts (expo-network ağ durumu) · photos.ts (expo-image-picker)    │
└────────────────────────────────────┬─────────────────────────────────────────┘
                                     │
┌────────────────────────────────────▼─────────────────────────────────────────┐
│  3. REPOSITORY KATMANI (src/repository)                                      │
│     • usersRepo: profil okuma/güncelleme (e-posta/telefon sütun kısıtlı)     │
│     • auctionsRepo: liste, detay, ilan oluşturma, Realtime abonelik/kapatma  │
│     • bidsRepo: placeBid (retryable / conflict / idempotent ayrımı),         │
│                 getMyAutoBid / setAutoBid / cancelAutoBid, flushPendingBids  │
└──────────────────┬───────────────────────────────────────┬───────────────────┘
                   │                                       │
┌──────────────────▼──────────────────┐ ┌──────────────────▼───────────────────┐
│  4A. YEREL KATMAN (Cihaz İçi)       │ │  4B. SUNUCU KATMANI (Supabase Cloud) │
│  • AsyncStorage:                    │ │  Proje: fbsmegicjinipkdxpvvb         │
│    ├─ artir_pending_bids (çevrimdışı│ │  • Supabase Auth (JWT + e-posta)     │
│    │  teklif kuyruğu + idempotency) │ │  • Supabase Realtime Publication:    │
│    └─ Supabase oturum belirteci     │ │    └─ public.auctions, public.bids   │
│  (Hafta 2-3 expo-sqlite prototipi   │ │  • PostgreSQL 17 + RLS + RPC:        │
│   yerini bulut+AsyncStorage aldı)   │ │    ├─ place_bid (FOR UPDATE kilidi)  │
│                                     │ │    ├─ set_auto_bid / resolve_auto_bid│
│                                     │ │    └─ close_expired_auctions         │
└─────────────────────────────────────┘ └──────────────────────────────────────┘
```

## 2. Eş Zamanlı Teklif ve Proxy Bidding Akışı (`place_bid` Atomik İşlemi)

```text
İstemci A (150 TL) ──┐
                     ├──► RPC: place_bid(auction_id, amount, idempotency_key)
İstemci B (150 TL) ──┘          │
                                ▼
                    1. SELECT ... FROM auctions WHERE id = ... FOR UPDATE
                       (Satır kilidi — eş zamanlı ikinci istek burada bekler)
                                │
                                ▼
                    2. idempotency_key kontrolü (mükerrer istek → idempotent: true)
                                │
                                ▼
                    3. Tutar doğrulama (NaN / Infinity / ≤0 / >10.000.000 reddi)
                       & kural kontrolü (satıcı kendi ilanına teklif veremez,
                       süre dolmuşsa red, tutar < min_required → conflict: true)
                                │
                                ▼
                    4. bids INSERT (sunucu zaman damgası) + auctions UPDATE
                       + Anti-Sniping (son 2 dk → ends_at +2 dk, max 30 uzatma)
                                │
                                ▼
                    5. resolve_auto_bids(auction_id)  [aynı kilit içinde!]
                       (Rakip auto_bids üst limiti varsa otomatik +min karşı teklif)
                                │
                                ▼
                    6. COMMIT → Supabase Realtime (auctions & bids)
                       ├─► Tüm açık ekranlarda anlık fiyat + HH:mm:ss güncelleme
                       └─► Geçilen kullanıcıya Android bildirimi + uyarı bandı
```

## 3. Veri Modeli ve Güvenlik (RLS) Özeti

| Tablo / Depo | Konum | Erişim / RLS Politikası | Amaç |
| --- | --- | --- | --- |
| `public.profiles` | Supabase PG | Herkes genel profil alanlarını okur; kullanıcı yalnız kendi profilini oluşturur/günceller (`email`/`phone` API'den çekilmez) | Kullanıcı rolü, güven ve ihlal skoru |
| `public.auctions` | Supabase PG | Okuma herkese açık; `INSERT` yalnız kimlikli kullanıcı (`seller_id = auth.uid()`); fiyat/durum yalnız `SECURITY DEFINER` RPC ile güncellenir | Müzayede durumu, güncel fiyat, anti-sniping, `description` güven metaverisi (fotoğraf kaynağı, teslim noktası, cihaz ID) |
| `public.bids` | Supabase PG | Okuma herkese açık; doğrudan `INSERT/UPDATE/DELETE` kapalı — tek yazma yolu `place_bid` / `resolve_auto_bids` | Değiştirilemez, sunucu zaman damgalı teklif geçmişi (`manual` / `proxy`) |
| `public.auto_bids` | Supabase PG | Yalnızca `bidder_id = auth.uid()` kendi üst limitini okuyabilir/silebilir; diğer kullanıcılar kimsenin üst limitini göremez | eBay tarzı otomatik teklif tavan tutarları |
| `delivery_confirmations` / `fraud_reports` | Supabase SQL (`supabase-trust-safety.sql`) + yerel `AsyncStorage` | İlgili taraflar (`buyer_id`/`seller_id`) veya ihbar sahibi (`reporter_id`) | 6 haneli yüz yüze teslim kanıtı ve sahte ilan / çalıntı fotoğraf ihbarları |
| `artir_pending_bids` | Yerel `AsyncStorage` | Cihaz içi özel uygulama depolaması | Ağ kesildiğinde `retryable` teklifleri `idempotency_key` ile saklayıp geri gelince iletmek |

## 4. Mimari Karar Gerekçesi (Hafta 2 → Hafta 6 Evrimi)

- **Neden yalnız `expo-sqlite` değil?** Hafta 2–3'te ilk prototip yerel SQLite ile doğrulandı; ancak kesin kişisel kısıt (*gerçek zamanlı teklif ve eş zamanlı çakışma çözümü*) birden fazla cihaz arasında tek doğru sunucu saati ve satır kilidi gerektirdiği için ana veri katmanı Supabase PostgreSQL 17'ye taşındı.
- **Neden Firebase yerine Supabase (PostgreSQL)?** `SELECT … FOR UPDATE` ile atomik teklif + proxy bidding çözümlemesi, SQL düzeyinde sayı doğrulaması (`NaN`/`Infinity`) ve tablo bazlı RLS politikaları ilişkisel veritabanında doğrudan ve deterministik biçimde uygulanabiliyor.
- **Neden yerel depolama hâlâ projede?** Çevrimdışı dayanıklılık için oturum belirteci ve `artir_pending_bids` kuyruğu `AsyncStorage` içinde tutuluyor; böylece bulut otoritesi (Supabase) ile yerel dayanıklılık hibrit biçimde birleşiyor.

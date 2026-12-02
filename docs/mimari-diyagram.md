# Mimari diyagram — Artır (ders MVP)

```
┌─────────────────────────────────────────────┐
│  Expo Router UI                             │
│  Açılış · Auth · Tabs · auction/[id]        │
└───────────────────┬─────────────────────────┘
                    │
┌───────────────────▼─────────────────────────┐
│  Hooks / Session                            │
│  useAppBootstrap · demo OTP · rol           │
└───────────────────┬─────────────────────────┘
                    │
┌───────────────────▼─────────────────────────┐
│  Repository                                 │
│  usersRepo · auctionsRepo · bidsRepo        │
│  (anti-sniping, min artış, kazanan)         │
└───────────────────┬─────────────────────────┘
                    │
┌───────────────────▼─────────────────────────┐
│  expo-sqlite                                │
│  users · auctions · bids · pending_bids · meta │
└─────────────────────────────────────────────┘

Dış sistemler (ürün vizyonu / Faz 2+, MVP stub):
  Meta Graph API ──OAuth──► instagram_accounts
  Ödeme kuruluşu ──webhook─► payments / escrow
  FCM / APNs ──────────────► notifications
```

## Üretim hedefi (Faz 1+ notu)

Mobil → API Gateway → Auction Service (tek sıra) + Redis + PostgreSQL; Instagram ve ödeme yalnızca kenar servisler. Ders MVP’si bu sınırı sqlite ile simüle eder.

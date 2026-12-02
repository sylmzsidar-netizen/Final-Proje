# SQL şeması (ürün + MVP eşlemesi)

## Ürün (PostgreSQL hedefi)

Ana tablolar: `users`, `instagram_accounts`, `listings`, `auctions`, `bids`, `proxy_limits`, `orders`, `payments`, `shipments`, `reviews`, `reports`, `notifications`, `audit_logs`.

## Ders MVP (expo-sqlite)

```sql
users (
  id, email, phone, full_name, role, verification_level,
  trust_score, violation_score, created_at
)

auctions (
  id, seller_id, title, category, condition_note, description,
  start_price, current_price, min_increment, reserve_price,
  starts_at, ends_at, extension_count, status, winner_bid_id,
  photo_uri, created_at
)

bids (
  id, auction_id, bidder_id, amount, source, -- app | pending_flush
  idempotency_key UNIQUE, created_at
)

pending_bids (
  local_id, auction_id, amount, idempotency_key, created_at
)

meta (key, value)
```

`bids` append-only; güncelleme yok, silme yok (moderasyon hariç ürün kuralı).

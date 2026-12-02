# API sözleşmesi (OpenAPI özeti) — ürün hedefi

Ders MVP yerel repository kullanır. Aşağısı Faz 1+ backend sözleşmesi taslağıdır.

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/otp/verify`
- `POST /auth/instagram/connect`

## Listings / Auctions

- `POST /listings`
- `GET /listings/:id`
- `POST /auctions`
- `GET /auctions`
- `GET /auctions/:id`
- `POST /auctions/:id/cancel`

## Bids

- `POST /auctions/:id/bids` — body: `{ amount, idempotencyKey }`
- `POST /auctions/:id/proxy-bid`
- `GET /auctions/:id/bids`

## Orders

- `GET /orders/:id`
- `POST /orders/:id/pay`
- `POST /orders/:id/ship`
- `POST /orders/:id/confirm`
- `POST /orders/:id/dispute`

## Webhooks

- `POST /webhooks/instagram` — imza doğrulamalı, kuyruklu
- `POST /webhooks/payment` — imza doğrulamalı, kuyruklu

## WebSocket olayları

- `auction.bid_placed`
- `auction.extended`
- `auction.ended`
- `auction.outbid`

## Admin

- `GET /admin/reports`
- `POST /admin/users/:id/suspend`
- `PATCH /admin/settings/commission`

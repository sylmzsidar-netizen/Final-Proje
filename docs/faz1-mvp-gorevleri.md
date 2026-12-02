# Faz 1 MVP görev listesi (tahmini)

Kapı: Faz 0 checklist + Hafta 1–3 ders çıktıları tamam.

| # | Görev | Tahmini | Bağımlılık |
| --- | --- | --- | --- |
| 1 | NestJS/Go API iskeleti + PostgreSQL şema | 1 hafta | sql-sema |
| 2 | Auth OTP gerçek SMS + JWT | 3–4 gün | ödeme/SMS sağlayıcı |
| 3 | Teklif servisi (Redis kilit + WS) | 1–1.5 hafta | API |
| 4 | Mobil → API geçişi (sqlite kaldır / sync) | 1 hafta | 3 |
| 5 | Admin panel (komisyon, askıya alma) | 1 hafta | 1 |
| 6 | Ödeme sandbox (escrow) | 1–2 hafta | ödeme ortağı |
| 7 | Bildirim FCM/APNs | 3–4 gün | 3 |
| 8 | Test müzayedesi uçtan uca | 3 gün | 4+6 |

**Başarı ölçütü:** Test müzayedesi hatasız (ilan → teklif → kazanan → ödeme stub/sandbox).

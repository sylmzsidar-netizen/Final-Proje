# Artır — Agent kuralları

Bu depo **Mobil Uygulama Geliştirme** ders projesi iskeletidir. Referans kalıp: `Mertcan-pala-mobil` (KampüsDevir) / `mobil-uygulama-final`.

## Yapı

```
/
├── README.md
├── app/                 ← Expo uygulaması (çalıştırılacak kök)
│   ├── app/             ← Expo Router rotaları
│   └── src/             ← components, hooks, lib, repository, theme, types
├── design/              ← tasarım sistemi + HTML prototip
├── docs/                ← hafta-1|2|3 raporları, Faz 0, ajan tartışması, AI günlüğü
└── secrets/             ← Git dışı (keystore)
```

## Expo

- SDK major: `app/package.json` içindeki `expo` sürümü.
- Rotalar: `app/app/` — `_layout.tsx` navigator, dosya = ekran.
- Non-route kod: `app/src/`.
- Bağımlılık: `npx expo install <paket>` (SDK uyumlu sürüm).
- Çalıştır: `cd app && npm start`
- Bitirmeden: `npm run typecheck`

## Ürün

- Ad: **Artır** — Instagram’da yorumla yürüyen müzayedeleri uygulama içi sıralı teklife taşır (adında Instagram/Meta yok).
- Auth: telefon veya e-posta + demo OTP
- Teklif kaynağı: uygulama (resmi); Instagram yorumu ikincil (Faz 2+)
- Durum makinesi: taslak → aktif → bitti_kazanan_var / bitti_satılmadı → ödeme_bekliyor → …
- Anti-sniping: son 2 dk teklif → +2 dk (max 30)
- Kişisel kısıt: **kamera (ilan fotoğrafı) + offline teklif kuyruğu**

## Haftalık fazlar

| Hafta | Odak |
| --- | --- |
| 1 | Problem, persona, şema, wireframe, OTP giriş |
| 2 | Keşfet, müzayede oluştur, detay/geri sayım, profil |
| 3 | Teklif motoru, anti-sniping, kazanan, kamera/offline, Play/EAS |

## Kurallar

- Türkçe UI metinleri; suçlamayan mikro kopya.
- Markada “Instagram” / Meta logosu yok.
- Commit’e Cursor imzası / Co-authored-by ekleme.
- AI kullanımı `docs/ai-gunlugu.md` satırına yazılır.
- Hukuki/ödeme/Meta konularında uydurma yok; doğrulanacak kaynak belirtilir.

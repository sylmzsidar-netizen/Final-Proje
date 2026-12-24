# Play Console / İmza ve Sürüm Notları — Artır

## 1. Uygulama ve İmza Kimliği

| Alan | Değer |
| --- | --- |
| **Uygulama Adı** | Artır |
| **Android Paket Adı** | `com.sidaryilmaz.artirapp` *(eski `com.sidaryilmaz.artir` keystore çakışması nedeniyle yenilendi)* |
| **Expo / EAS Projesi** | `@sidar_07/artir` (`projectId: 689e7618-c47d-4b4f-a21b-020093940d45`) |
| **İmza Anahtarı Yedeği** | `credentials/android/keystore.jks` + `credentials.json` **(Git dışında — `.gitignore` ile korunur)** |
| **Play App Signing** | Aktif (Upload Key ile imzalanır) |

### Upload Key Parmak İzi (Aktif Anahtar)

```text
SHA1:   BD:5D:67:BF:4E:82:79:AB:1D:19:21:EB:F3:24:73:B7:DA:50:EA:ED
SHA256: 54:47:46:60:0D:88:67:EE:4A:84:41:89:A2:3C:50:6D:B3:2E:32:BB:25:03:47:96:63:6A:D9:76:9B:D1:3F:A3
```

> **Güvenlik kuralı:** `.jks`, `.keystore`, `.pem`, `credentials.json`, `keystore.properties` ve `.env` dosyaları asla Git deposuna eklenmez.

---

## 2. Sürüm Geçmişi

| Sürüm | `versionCode` | Çıktılar | Kanal & Durum |
| --- | --- | --- | --- |
| `1.0.0` | `1` | İlk prototip AAB (eski paket `com.sidaryilmaz.artir`) | Hafta 3 — Dahili test doğrulaması |
| `1.0.4` | `2` | `artirapp-1.0.4-vc2-imzali.aab` | Hafta 4–5 — Dahili test & Kapalı test (`Artır Test`), mağaza girişi ve gizlilik politikası ile incelemeye gönderildi |
| `1.0.5` | `3` | `artirapp-1.0.5-vc3-imzali.aab` + `.apk` | Hafta 6 — `PGRST201` ilişki hatası & cihazlar arası fotoğraf düzeltmesi, `POST_NOTIFICATIONS` manifesti |
| `1.0.6` | `4` | `artirapp-1.0.6-vc4-imzali.aab` (Play) + `artirapp-1.0.6-vc4-imzali.apk` (Demo) | Hafta 6 (Final) — 4 güven & güvenlik kısıtı (`@alparslan.edu.tr` + OTP, shill bidding cihaz+sunucu kilidi, teslim kanıtı & ihbar, kamuya açık kampüs teslimi + 112) |

---

## 3. Yerel İmzalı AAB ve APK Üretimi

1. `app/app.json` içinde `version` ve `android.versionCode` artırılır.
2. Native Android projesi güncellenir:
   ```bash
   npx expo prebuild --platform android --no-install
   ```
3. `android/app/build.gradle` `release` imzalama yapılandırması `credentials.json` üzerinden Upload Key'i okur (şifreler kaynak koda yazılmaz).
4. Tek komutla hem **Play Console AAB** hem de **canlı demo APK** üretilir:
   ```bash
   cd android
   ./gradlew bundleRelease assembleRelease --no-daemon
   ```
5. Çıktıların aynı Upload Key (`BD:5D:67:BF:...`) ile imzalandığı doğrulanır:
   ```bash
   jarsigner -verify artirapp-1.0.6-vc4-imzali.aab
   apksigner verify --verbose --print-certs artirapp-1.0.6-vc4-imzali.apk
   ```

---

## 4. Play Console Politika & Beyan Notları

- **Kategori:** `Araçlar`
- **Finansal özellikler:** `Sağlamıyor` *(uygulama ödeme aracılığı veya emanet işlemi yapmaz)*
- **İzinler:** Yalnızca `INTERNET`, `CAMERA` ve `POST_NOTIFICATIONS` etkindir; kullanılmayan medya/depolama/ses izinleri `blockedPermissions` (`tools:node="remove"`) ile kaldırılmıştır.
- **Gizlilik politikası:** `https://sites.google.com/view/aritir-gizlilik/ana-sayfa`

# Secrets (Git dışı)

Bu klasöre keystore ve şifre dosyaları konur; `.gitignore` ile hariç tutulur.

| Dosya | Amaç |
| --- | --- |
| `artir.jks` / `artir.keystore` | Android imza |
| `keystore.properties` | storePassword, keyPassword, alias |

**Alias önerisi:** `artir`  
**Paket:** `com.sidaryilmaz.artir`

Keystore’u kaybetmek Play güncellemelerini engeller; yedek alın.

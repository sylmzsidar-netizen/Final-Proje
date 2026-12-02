# Play Console / EAS imza notları — Artır

## Paket

- Uygulama adı: Artır  
- Android paket: `com.sidaryilmaz.artir`  
- Alias: `artir`  
- Keystore dosyası: `secrets/artir.keystore` (**Git dışı**)

## Fingerprint (üretim keystore)

```
Alias: artir
SHA1:   6E:A1:E3:33:CB:40:E8:25:A5:76:48:7A:74:A2:32:42:D1:09:09:75
SHA256: 69:B5:FB:AD:AB:5E:C4:74:83:B4:D8:39:25:D5:E9:07:41:EC:79:12:E4:D5:7F:3C:0C:76:00:7F:7F:B2:2E:54
```

Şifreler parola yöneticisinde; Git’e yazılmaz. Örnek şablon: `secrets/keystore.properties.example`.

## Keystore üretimi (yedek)

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore secrets/artir.keystore -alias artir -keyalg RSA -keysize 2048 -validity 10000
```

## EAS

`app/eas.json` profili: `preview` → AAB.

```bash
cd app
npx eas-cli login
npx eas build -p android --profile preview
```

## İç test

1. Play Console’da uygulama kaydı  
2. İç test kanalına AAB yükle  
3. Kendine davetiye gönder  
4. SS: sürüm numarası görünsün → `docs/kanit/hafta3-play-ic-test.png`

## Engel kaydı

Yerel Windows AAB / EAS oturumu bu ortamda tamamlanmadı → keystore + fingerprint + `eas.json` + `docs/kanit/hafta3-play-hazir.png` hazır; iç test SS hesapla tamamlanır.

Kanıt: `docs/kanit/hafta3-play-hazir.png` · `hafta3-play-hazir.html`

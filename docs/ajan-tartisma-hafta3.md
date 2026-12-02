# Ajan tartışması – Hafta 3

## Konu

Teklif sıralaması istemcide mi, sqlite/repository tek noktasında mı?

## AI önerisi

Her cihaz kendi saatine göre teklifi kaydetsin; WebSocket sonra birleştirsin.

## Sorun

Aynı anda iki teklifte yarış koşulları; geri alınmış gibi görünen tutarsız fiyat; çift kayıt.

## Düzeltme

- `placeBid` tek repository fonksiyonu
- `idempotency_key` zorunlu
- Zaman damgası yazım anında DB
- Önce satır yaz, sonra UI yenile
- Offline’da kuyruk; flush aynı `placeBid` yolundan

## Sonuç

Ders prototipinde bile “sunucu tek sıra” ilkesini yerel katmanda simüle etmek, sonraki NestJS/Redis geçişini kolaylaştırır.

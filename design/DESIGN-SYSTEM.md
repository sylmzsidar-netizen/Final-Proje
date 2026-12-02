# Artır — tasarım sistemi

Kaynaklar: müzayede HCI · WCAG 2.2 AA · Material 3 (48dp) · wireframe [`prototype.html`](prototype.html).

## Renk teorisi

Lacivert-gri zemin (güven) + teal aksan (canlı müzayede) + amber (fiyat / önde). Mor gradient ve krem+terracotta klişelerinden kaçınılır.

| Rol | Token | Hex | Anlam |
| --- | --- | --- | --- |
| Canvas | `canvas` | `#EEF1F4` | Açık nötr zemin |
| Soft | `soft` | `#F7F8FA` | Input / yüzey |
| Ink | `ink` | `#1C2430` | Metin + birincil CTA |
| Muted | `muted` | `#5A6570` | İkincil metin |
| Live | `live` | `#0D7A6F` | Aktif müzayede / öndesiniz |
| LiveBg | `liveBg` | `#D8EFEB` | Rozet arka plan |
| Bid | `bid` | `#B8860B` | Güncel fiyat vurgusu |
| BidBg | `bidBg` | `#F5ECD3` | Fiyat yüzeyi |
| Ending | `ending` | `#C45C26` | Bitmek üzere |
| Danger | `danger` | `#A33B2B` | Geçildiniz / hata |
| DangerBg | `dangerBg` | `#F6E4E1` | Uyarı yüzeyi |
| Line | `line` | `#D0D5DB` | Ayırıcı |

## Tipografi

**Source Sans 3**: Regular 400 · SemiBold 600 · Bold 700.

Ölçek: display 28 · title 22 · headline 17 · body 15 · label 12 · caption 13.

## Dokunma & hareket

- Minimum dokunma: **48dp**
- Geçişler: fade (açılış/tabs) · slide_from_right (detay) · slide_from_bottom (auth)
- Süre: 200 / 300 / 450 ms

## Bileşen notları

- Açılış: kartsız; marka **Artır** hero düzeyinde
- Detay: süre + fiyat + teklif en belirgin üçlü
- Liste satırları: sol durum şeridi (aktif / bitiyor / bitti)
- Filtre çipleri ≥48dp; hap zorunlu değil

## Erişilebilirlik

- Durum yalnız renkle değil; metin rozeti
- Kontrast AA hedefi
- `accessibilityLabel` kritik butonlarda

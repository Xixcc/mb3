# Fener Sıçrayışı

Tek elle oynanan, dikey zıplama ve koleksiyon oyunu (test sürümü).

## Çalıştırma
`index.html` dosyasını tarayıcıda aç, ya da `python3 -m http.server` ile sunup telefondan bağlan.

## Oynanış
- Platformdayken parmağını aşağı çek, nişan al, bırak.
- Havadayken ekranın sağına/soluna dokun: yana hamle.
- Platformun ortasına inmek seri bonusu verir. Alttan yükselen sise yakalanma.

## Ekonomi
| Kaynak | Nasıl kazanılır | Ne alır |
|---|---|---|
| ★ Yıldız | Yalnızca oynayarak | Yıldız Kapsülü (rastgele, oranlar açık, garantili) |
| 💎 Elmas | Satın alma, görev, sezon | Açık Vitrin (sıradaki parça görünür) |
| ✨ Toz | Tekrar çıkan fener, sezon | İstediğin feneri doğrudan üretme |

## Testler
    node --test tests/logic.test.js
    NODE_PATH=$(npm root -g) node tests/smoke.js /tmp

## Yayına çıkmadan önce eksikler
- Gerçek ödeme (Google Play Billing / Apple IAP) ve ödüllü reklam SDK'sı. Şu an ikisi de taklit.
- Sunucu: bakiye, kapsül ve satın alma doğrulaması. Şu an her şey cihazda, hile yapılabilir.
- Gerçek veli onayı (Google Play / Apple aile özellikleri). Şu anki düğme yalnızca yer tutucu.
- Mobil paket (ör. Capacitor), ikon, ses, gizlilik politikası, kullanım koşulları.
- `docs/YASAL.md` içindeki kontrol listesi.

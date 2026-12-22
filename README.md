# Yurt Kur

Tek elle oynanan şehir kurma oyunu. Tek başına bir insan kamp ateşinden şehre uzanır.

**Döngü:** ağaç kes, taş kır, avlan → köye dön → sat ya da inşa et → güçlen → daha uzağa git.

- Ormanda parmağını sürükle; ağacın yanında durunca kesersin, hayvana yaklaşınca vurursun.
- Domuz, kurt ve ayı karşılık verir. Yaralanırsan yükünün yarısı kalır.
- Ev ve beş bina; binalar kurdukça köy ekranda büyür ve kalabalıklaşır.

## Çalıştırma ve test
`index.html` dosyasını tarayıcıda aç.

    node --test tests/logic.test.js
    NODE_PATH=$(npm root -g) node tests/smoke.js /tmp

Henüz yok: gacha, gerçek ödeme, reklam, ses. Yasal notlar: `docs/YASAL.md`.

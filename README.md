# Hurdacı

Tek elle oynanan döngü oyunu (ilk test sürümü): **topla → sat → geliştir → savaş → tekrar topla**.

- **Topla:** 25 saniyelik sefer, parmağını sürükle.
- **Sat:** fiyatlar değişir; çok satılan mal ucuzlar.
- **Geliştir:** para ve parça ister, bu yüzden her şeyi satmak iyi fikir değildir.
- **Savaş:** nişan imi ortadayken vur, saldırı gelirken savun. Kazanınca yeni bölge açılır.

## Çalıştırma ve test
`index.html` dosyasını tarayıcıda aç.

    node --test tests/logic.test.js
    NODE_PATH=$(npm root -g) node tests/smoke.js /tmp

Henüz yok: gacha, gerçek ödeme, reklam, ses. Yasal notlar: `docs/YASAL.md`.

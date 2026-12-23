# Ocakbaşı

Tek elle oynanan şehir kurma oyunu. Tek başına bir insan kamp ateşinden şehre uzanır.

**Döngü:** ağaç kes, taş kır, avlan → köye dön → sat ya da inşa et → güçlen → daha uzağa git.

- Ormanda parmağını sürükle ya da hedefe (ağaç, kaya, hayvan, yer) dokun; yaklaşınca kesme ve vurma kendiliğinden olur.
- **Atıl** düğmesi (klavyede boşluk) kısa bir atılma yapar; kurttan kaçmaya yarar.
- Köyde bir binaya dokunursan inşa listesinde o bina açılır.
- Domuz, kurt ve ayı karşılık verir. Yaralanırsan yükünün yarısı kalır.
- Binalar ancak en az 6 parçayla dönülen 15 saniyeden uzun seferden sonra üretir.
- Ev ve beş bina; binalar kurdukça köy ekranda büyür ve kalabalıklaşır.

## Çalıştırma ve test
`index.html` dosyasını tarayıcıda aç.

    node --test tests/logic.test.js
    NODE_PATH=$(npm root -g) node tests/smoke.js /tmp

Dil: Türkçe ve İngilizce (`js/i18n.js`); telefon dili Türkçe değilse İngilizce açılır. İngilizcede oyunun adı Kindlestead. İngilizce mağaza taslağı: `docs/STORE_EN.md`.

Henüz yok: gacha, gerçek ödeme, reklam. Yasal notlar: `docs/YASAL.md`.
Yazı tipi: Baloo 2 (`fonts/`, lisansı `fonts/OFL.txt`).

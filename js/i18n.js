// Metinler Türkçe yazılır; İngilizce karşılıkları burada. {0}, {1} yer tutucudur.
(function (root) {
  const EN = {
    'Odun': 'Wood', 'Taş': 'Stone', 'Et': 'Meat', 'Deri': 'Hide',
    'Ev': 'House', 'Can artar, yeni bölgeler açılır': 'More health, unlocks new areas',
    'Pazar tezgâhı': 'Market stall', 'Satış fiyatı +%10': 'Sell prices +10%',
    'Oduncu kulübesi': 'Woodcutter’s hut', 'Her seferden sonra odun getirir': 'Brings wood after each trip',
    'Demirci': 'Blacksmith', 'Aletlerin üst seviyesini açar': 'Unlocks better tools',
    'Avcı kulübesi': 'Hunter’s lodge', 'Her seferden sonra et ve deri getirir': 'Brings meat and hide after each trip',
    'Sur ve kule': 'Walls and tower', 'Can artar': 'More health',
    'Balta': 'Axe', 'Daha hızlı kes ve kır': 'Chop and mine faster',
    'Mızrak': 'Spear', 'Daha güçlü avlan': 'Hit animals harder',
    'Sırt çantası': 'Backpack', 'Daha çok taşı': 'Carry more',
    'Koru': 'Grove', 'Derin Orman': 'Deep Forest', 'Dağ Eteği': 'Foothills',
    'Kamp': 'Camp', 'Yurt': 'Homestead', 'Köy': 'Village', 'Kasaba': 'Town', 'Şehir': 'City',
    'En üst seviye': 'Max level', 'Önce evini kur': 'Build your house first', 'Demirci gerekli': 'Needs blacksmith', 'Malzeme eksik': 'Not enough',
    'Pazar': 'Market', 'İnşa': 'Build', 'Sıradaki unvana': 'Progress to next rank',
    'Şehrin tamam!': 'Your city is complete!', 'Bütün binalar en üst seviyede.': 'Every building is at max level.',
    'Kulübeni kur': 'Build your cabin', '{0}: büyüt': 'Upgrade: {0}', '{0}: kur': 'Build: {0}', 'İnşa et': 'Build it',
    'Köyün. Bir binaya dokunursan inşa listesi açılır.': 'Your village. Tap a building to open the build list.',
    'Yola çık': 'Set out', 'Orman': 'Forest', 'Köye dön': 'Go home', 'Atıl': 'Dash',
    'Yaralandın! Yükün yarısı kaldı {0}': 'You got hurt! Only half your load is left {0}',
    'Depoya {0}': 'Stored {0}', 'Çanta boş döndün': 'You came back empty-handed', 'köyden {0}': 'from the village {0}',
    'Bir maldan çok satarsan ucuzlar. Fiyatlar her seferden sonra değişir.': 'Selling a lot of one good lowers its price. Prices change after each trip.',
    'elinde {0}': 'you have {0}', 'pahalı': 'high', 'ucuz': 'low', 'normal': 'normal',
    '5 sat': 'Sell 5', 'Hepsi': 'All', 'Satıldı': 'Sold',
    'Tamam': 'Done', 'Büyüt': 'Upgrade', 'Kur': 'Build', 'Seviye {0} / {1}': 'Level {0} / {1}',
    'Binalar': 'Buildings', 'Aletler': 'Tools',
    'Artık bir {0}!': 'You are now a {0}!', 'Hazır!': 'Ready!',
    'Sesi aç': 'Turn sound on', 'Sesi kapat': 'Turn sound off', 'Dili değiştir': 'Change language',
    'Çanta dolu': 'Bag full', 'Çanta dolu: köye dön': 'Bag full: head home', 'Sürükle ya da hedefe dokun': 'Drag, or tap a target',
  };
  let lang = 'tr';
  const T = (s, ...args) => (lang === 'en' && EN[s] !== undefined ? EN[s] : s).replace(/\{(\d)\}/g, (_, i) => args[i]);
  const api = { T, EN, setLang(l) { lang = l === 'en' ? 'en' : 'tr'; return lang; }, get lang() { return lang; } };
  if (typeof module !== 'undefined') module.exports = api; else { root.I18N = api; root.T = T; }
})(this);

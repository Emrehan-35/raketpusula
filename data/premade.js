/* ==========================================================================
   RaketPusula — Hazır Raket (Premade) Karşılaştırma Verileri
   --------------------------------------------------------------------------
   Güncelleme Notu:
   - Tüm `bladeId`, `fhId` ve `bhId` değerleri `data/blades.js` ve
     `data/rubbers.js` içindeki gerçek kimliklerle birebir eşleşir.
   ========================================================================== */

window.RaketPusula = window.RaketPusula || {};

window.RaketPusula.PREMADE = [
  {
    id: 'butterfly-boll-bronze',
    name: 'Butterfly Timo Boll Bronze (Hazır)',
    brand: 'Butterfly',
    priceTry: 1090,
    boxClaims: 'Kutu İddiası: Hız 50 / Spin 50 / Kontrol 100',
    realMetrics: {
      speed: 36,
      spin: 34,
      control: 68,
      feel: 32
    },
    replacementYears: 1.0,
    problems: [
      'İnce ve cansız süngeri yüzünden gerçek topspin tekniğini üretmez.',
      'Lastik yüzeyi fabrika tutkalıyla tahtaya kalıcı yapıştırılmıştır; sökülüp yenilenemez.',
      'Aynı paranın biraz üzerine ömürlük tahtalı bir toplama rakete başlanabilir.'
    ],
    customAlt: {
      bladeId: 'lkt-instinct',
      fhId: 'yinhe-mercury-2',
      bhId: 'yinhe-mercury-2',
      fhThickness: '1.8 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Toplama kurulum gerçek ağaç hissi verir, servis ve kesmede iki kat fazla spin üretir; 1 yıl sonra sadece lastikleri değiştirerek tahtayı yıllarca kullanırsın.'
    }
  },
  {
    id: 'decathlon-ttr500',
    name: 'Decathlon Pongori TTR 500 5★ (Hazır)',
    brand: 'Pongori',
    priceTry: 1200,
    boxClaims: 'Kutu İddiası: 5 Yıldız Kulüp Seviyesi — Hız 8 / Spin 8 / Kontrol 7',
    realMetrics: {
      speed: 44,
      spin: 42,
      control: 62,
      feel: 38
    },
    replacementYears: 1.0,
    problems: [
      'Üzerindeki “5 Yıldız” ibaresi standartlaştırılmış bir performans ölçütü değil, yalnızca pazarlama etiketidir.',
      'Lastiği 6-9 ay içinde parlaklığını ve tutuşunu kaybeder; çöpe atmak zorunda kalırsın.',
      'Kafası genellikle ağır ve dengesizdir, bilek hareketlerini yavaşlatır.'
    ],
    customAlt: {
      bladeId: 'yinhe-n11s',
      fhId: 'yinhe-mercury-2',
      bhId: 'yinhe-mercury-2',
      fhThickness: '1.8 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Yinhe N-11s + çift Yinhe Mercury II seti, TTR 500’den çok daha yüksek spin ve top hissi verir. Üstelik bir sonraki yıl yalnızca 840 TL ödeyerek iki lastiği de sıfırlayabilirsin.'
    }
  },
  {
    id: 'butterfly-boll-gold',
    name: 'Butterfly Timo Boll Gold (Hazır)',
    brand: 'Butterfly',
    priceTry: 1750,
    boxClaims: 'Kutu İddiası: Hız 70 / Spin 70 / Kontrol 90',
    realMetrics: {
      speed: 48,
      spin: 46,
      control: 60,
      feel: 40
    },
    replacementYears: 1.2,
    problems: [
      'Bu bütçede hâlâ sökülemeyen hazır raket yapısındadır; gerçek profesyonel tahta kalitesi sunmaz.',
      'Lastikleri topu kavramak yerine sertçe ittirir, falsolu açılışları zorlaştırır.',
      'Aynı bütçeye sıfırdan kaliteli bir toplama raket almak mümkündür.'
    ],
    customAlt: {
      bladeId: 'yinhe-n11s',
      fhId: 'lkt-rapid-soft',
      bhId: 'lkt-rapid-soft',
      fhThickness: '1.8 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Neredeyse aynı paraya gerçek 5 katman ağaç hissi ve yumuşak LKT Rapid Soft kontrolü alırsın. Teknik geliştikçe lastikleri Xiom Vega veya Palio ile güncelleyebilirsin.'
    }
  },
  {
    id: 'butterfly-ovtcharov',
    name: 'Butterfly Dimitrij Ovtcharov (Hazır)',
    brand: 'Butterfly',
    priceTry: 2100,
    boxClaims: 'Kutu İddiası: Şampiyon Serisi — Yüksek Hız ve Spin',
    realMetrics: {
      speed: 52,
      spin: 49,
      control: 58,
      feel: 42
    },
    replacementYears: 1.2,
    problems: [
      'Profesyonel sporcu ismi taşısa da Ovtcharov’un gerçekte kullandığı ekipmanla hiçbir ilgisi yoktur.',
      '2.100 TL seviyesinde artık başlangıç değil, ciddi gelişim odaklı toplama set kurulabilir.',
      'Tutuş ergonomisi ve ağırlık merkezi toplama raketlere göre zayıftır.'
    ],
    customAlt: {
      bladeId: 'yinhe-e3',
      fhId: 'palio-ak47-blue',
      bhId: 'lkt-rapid-soft',
      fhThickness: '2.0 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Aynı bütçe bandında forehand’de canlı Palio AK47 Blue, backhand’de kontrollü LKT Rapid Soft ile gerçek kulüp raketi performansı elde edersin.'
    }
  },
  {
    id: 'butterfly-boll-black',
    name: 'Butterfly Timo Boll Black (Hazır)',
    brand: 'Butterfly',
    priceTry: 2490,
    boxClaims: 'Kutu İddiası: Hız 100 / Spin 100 / Kontrol 70 (Wakaba Lastik)',
    realMetrics: {
      speed: 58,
      spin: 53,
      control: 54,
      feel: 44
    },
    replacementYears: 1.3,
    problems: [
      'Kutudaki “Hız 100 / Spin 100” değerleri sadece markanın kendi hazır raket skalasıdır; gerçek turnuva raketinin yarısı kadar spin üretir.',
      '2.490 TL ödeyip lastik aşındığında tüm raketi çöpe atmak büyük bütçe kaybıdır.',
      'Sert lastiği yeni başlayanlarda topun kontrolsüz sekmesine yol açar.'
    ],
    customAlt: {
      bladeId: 'yinhe-e3',
      fhId: 'palio-ak47-blue',
      bhId: 'palio-ak47-blue',
      fhThickness: '2.0 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Neredeyse aynı fiyata (2.510 TL) iki yüzü de gerçek gözenekli Palio AK47 Blue lastikli, hafif ve geliştirilebilir bir toplama raket kurmuş olursun.'
    }
  },
  {
    id: 'stiga-pro-carbon',
    name: 'Stiga 5★ Pro Carbon (Hazır)',
    brand: 'Stiga',
    priceTry: 3200,
    boxClaims: 'Kutu İddiası: 5 Yıldız Karbon — Hız 99 / Spin 100 / Kontrol 37',
    realMetrics: {
      speed: 65,
      spin: 55,
      control: 44,
      feel: 36
    },
    replacementYears: 1.3,
    problems: [
      '3.200 TL’ye satılan bir hazır rakette hâlâ kalıcı yapıştırılmış standart lastik bulunur.',
      'Karbon etiketi yeni başlayanlarda kontrolü ciddi biçimde bozar, yanlış vuruş alışkanlığı kazandırır.',
      'Bu bütçeyle dünyanın en iyi İsveç ağaç tahtalarından biri ve gerçek lastikler alınabilir.'
    ],
    customAlt: {
      bladeId: 'yasaka-sweden-extra',
      fhId: 'lkt-rapid-soft',
      bhId: 'lkt-rapid-soft',
      fhThickness: '2.0 mm',
      bhThickness: '1.8 mm',
      whyBetter: 'Yaklaşık aynı bütçeyle efsanevi İsveç üretimi Yasaka Sweden Extra tahtaya sahip olursun. Gelecek yıllarda 1.000 TL verip sadece lastik yenileyerek yıllarca seviye atlarsın.'
    }
  }
];

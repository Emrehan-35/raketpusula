# RaketPusula — Türkiye’nin Ortak Masa Tenisi Ekipman Platformu

Her seviyeden masa tenisi oyuncusunun **ilk raketini doğru kurması**, **mevcut raketini oyun tarzına göre yükseltmesi** ve **kararsız kaldığı modelleri çok kaynaklı verilerle kıyaslaması** için tasarlanmış ücretsiz ve açık kaynaklı platformdur.

## Modüller
1. **İlk Raketim (`#ilk-raket`)**: Yeni başlayanlara seviyelerine, oyun tarzlarına ve bütçelerine göre kontrollü başlangıç tahtası + forehand/backhand lastik + sünger kalınlığı reçetesi üretir.
2. **Raketimi Yükseltiyorum (`#yukselt`)**: Mevcut tahta ve lastiklerini seçip hedeflerini (daha fazla spin, hız, kontrol, hafiflik, kısa oyun veya BH pütür/anti) işaretleyenlere yalnızca gereken parçaları güncelleyen geçiş seçenekleri ve `+/−` fark analizi sunar.
3. **Karşılaştırma Arenası (`#karsilastir`)**: 2 veya 3 modeli yan yana koyarak **Resmi Üretici Verileri**, **Revspin & masatenisi.org Topluluk Puanları** ve **Antrenör Notu & Eşleşmeler** katmanlarını gösterir.
4. **Kombin Kur (`#kombin`)**: İstediğin 1 tahta + 2 lastik + sünger kalınlıklarını seçerek uyum puanını, hangi oyun tarzı/seviye için uygun olduğunu, artı/eksilerini ve ağırlık/maliyet özetini analiz eder.
5. **Katalog (`#katalog`) & Mağazalar (`#kaynaklar`)**: Türkiye’de en çok tercih edilen 3 güvenilir mağaza (**Masatenisi.com**, **Deta Spor / masatenisi-market.com**, **Spin Spor**) için yalnızca ürünün gerçekten satıldığı mağazalara doğrudan linkler sunar.

## Hemen Yerelde Çalıştırma
Kurulum, Node.js veya sunucu gerekmez:
- Klasördeki `index.html` dosyasına çift tıklayarak tarayıcında doğrudan açabilirsin.

## GitHub Pages Yayınlama + Otomatik `masatenisi.com` Günlük Güncelleme
Bilgisayarına hiçbir ek program kurmadan platformu internete açıp `masatenisi.com` kataloğuyla otomatik güncel tutabilirsin:
1. Bu klasörü yeni bir **GitHub** deposuna yükle.
2. Depo ayarlarından **Settings > Pages** bölümüne girip `main` dalını seçerek siteyi ücretsiz yayınla.
3. Depodaki **Actions** sekmesine gidip **Sync masatenisi.com Catalog** iş akışını etkinleştir. İş akışı her gece otomatik çalışarak (veya dilediğinde "Run workflow" butonuna basarak) `scripts/sync-masatenisi.mjs` üzerinden yeni ürünleri ve fiyatları `data/masatenisi-synced.js` dosyasına işler.
4. Oluşan GitHub Pages linkinin QR kodunu çıkarıp salonlara ve kulüplere asabilirsin.

## Veri Dosyaları (160 Zenginleştirilmiş Model)
- Tahtalar (70 küratörlü model + senkronize edilenler): `data/blades.js` ve `data/blades-extended.js`
- Lastikler (90 küratörlü model; Düz, Kısa Tırtıl, Uzun Tırtıl, Anti-Spin): `data/rubbers.js` ve `data/rubbers-extended.js`
- Birleşik Katalog Katmanı: `js/catalog-store.js`
- Otomatik Senkronizasyon Çıktısı: `data/masatenisi-synced.js`

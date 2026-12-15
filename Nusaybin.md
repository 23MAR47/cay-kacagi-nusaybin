# Çay Kaçağı için Nusaybin çevre araştırması

Sahneler farklı tarihlerdeki şehir dokusundan esinlenen özgün modellerdir. Fotoğraflar oyuna doku olarak aktarılmadı. Tabela adları, kat sayıları, bina konumları ve mesafeler oyun için kurgulandı. Gerçek bir yürüyüş haritası olarak kullanılamaz.

## Kaçakçılar Çarşısı

[Coğrafya Dergisi araştırması, s. 283](https://dergipark.org.tr/en/download/article-file/2296357#page=11) sınır ticaretiyle pasajların yaygınlaşmasını ve şehir merkezindeki çarşı adını açıklıyor. [Çarşının ticaret geçmişinde](https://amidahaber.com/mardin/tarihi-nusaybin-kacakcilar-carsisi-yeniden-canlandi-230632h) geçen çay, kumaş, kozmetik ve elektronik, oyunda birbirinden ayrılan vitrinlere dönüştü.

[Kaymakamlığın saha ziyareti](https://www.nusaybin.gov.tr/kaymakambelediye-baskan-v-ercan-kayabasi-tarihi-nusaybin-carsisindaki-restorasyon-calismalarini-denetledi) ve [yerel basındaki proje tarifi](https://www.nusaybinim.com/haber/nusaybin-carsisi-tarihi-gorunume-kavusuyor_17100/) cephe tasarımına yön verdi. Midyat taşı kaplama, ahşap desenli tabela, kepenk, aplik ve tente proje detaylarıdır. [DHA görsel dizisindeki](https://www.dha.com.tr/foto-galeri/nusaybinde-sinir-hattinda-turk-bayragina-saldiriya-esnaftan-tepki-2803590) bayraklı sokak oyunda sabit bir görsel motif olarak kullanıldı.

## Lozan Caddesi

[Kaymakamlık esnaf ziyareti](https://www.nusaybin.gov.tr/nusaybinlozan-caddesi-esnaf-ziyareti-kaymakamimiz-sayin-evren-cakir-ilcemiz-lozan-caddesinde-esnaflarimizi-ve-vatandaslarimizi-ziyarette-bulundu) ve [2024 tarihli trafik düzenlemesi](https://mardinhaber.com.tr/haber/22172129/nusaybin-belediyesinden-trafik-duzenlemesi-lozan-caddesinde-park-yasagi-basladi) referans alındı. Sol kenarda turuncu dubalar, geniş kaldırımlar, apartman altı mağazalar, klima kutuları, apartman çıkmaları ve çatı ekipmanları bulunuyor.

## Cumhuriyet Meydanı

[Yenileme haberi](https://www.nusaybinim.com/haber/cumhuriyet-meydani-yeni-gorunumune-kavustu_11845/) bazalt plakaları, ağaç altı oturma alanlarını, aydınlatmayı ve kuru havuzu tarif ediyor. Oyun alanı burada genişliyor. Araç engelleri yerine yaya alanına uygun engeller seçiliyor.

## Çağ Çağ Deresi

[Belediyenin stratejik planı, s. 95](https://www.sp.gov.tr/upload/xSPStratejikPlan/files/ViHVg%2BNUSAYBIN_BELEDIYESI_2025-2029_STRATEJIK_PLAN.pdf#page=95) dere boyunca mesire alanlarını ele alıyor. [Yerel köprü haberi](https://www.nusaybinim.com/haber/cag-cag-deresi-uzerine-yaya-koprusu-insa-edildi_15848/) ile [dere yatağı görüntüleri](https://www.bismilhaber.com.tr/mardinde-dere-yatagina-atilan-copler-tepki-cekiyor) metal köprü, taş kıyı ve yeşil alan için referans oldu. Oyundaki köprü belirli bir köprünün ölçülü modeli değildir.

## Teknik not

districts.js dosyası sahneleri kurar. build.cjs derleme sırasında bu kodu game.js içine ekler. Kaçakçılar Çarşısı başlangıcında cadde 60, meydan 132, dere 180 metrede başlar. 12 bölümlü güzergâh 35 parça ve 840 metreden oluşur. İlk koşu başlangıç bölümünün 12 metre içinden başlar. Oyun yeniden açıldığında cephe ve bitki çeşitleri değişir. Engeller koşu boyunca tekrar üretilir.

## Cephe ve vitrin çalışması

[Belediyenin saha paylaşımı](https://x.com/NusaybinBel/status/1960615219421413626), [Mardin Haber'in çarşı fotoğrafları](https://mardinhaber.com.tr/haber/15600192/nusaybinde-tatilcilerin-merkezi-kacakcilar-carsisi-oldu) ve [eski çarşı sokak görüntülerine](https://x.com/AvesisHotel/status/1348203568382279682) ait görsel arama kayıtları ve açıklamaları referans alındı. Vitrinlerin doluluğu, tabela çeşitliliği ve ürünlerin kaldırıma taşması oyunda yorumlandı. İşletmelerin birebir tespiti amaçlanmadı.

fronts.js 27 çarşı ve 18 cadde dükkânını ayrı ayrı düzenler. Kaldırım çizgisine uzaklık, cephe genişliği, kat sayısı, tente, kepenk ve kapı düzeni farklılık gösterir. assets/shops.png ve assets/flats.png üretken görsel araçla hazırlanan dokulardır. Her birinde dokuz bölüm bulunur. Tekrarlanan bina katlarında ve aynı alanda çalışan esnafta aynı dokular yeniden kullanılabilir.


## Yeni rotaların araştırması

Bu çalışma Nusaybin ve çevresindeki farklı yerleri, gündüzden geceye uzanan bir koşuda birleştirir. Yol bağlantıları, geçiş sırası, engeller ve oyun içi mesafeler kurgusaldır. Oyunda harita servisinden veri çekilmez.

- **Çarşamba Pazarı** için [Yandex Haritalar'daki pazar kaydı](https://yandex.com.tr/maps/104677/nusaybin/category/market/184108071/) Devrim Mahallesi, Hınıs Caddesi konumunu gösteriyor. Renkli pazar çadırları, sebze ve meyve kasaları bu sahne için modellendi.
- **Nusaybin İstasyonu** için [Geçmişten Günümüze Mardin Demiryolu Güzergahı çalışmasındaki fotoğraflar](https://dergipark.org.tr/en/download/article-file/2475149#page=27) iki katlı taş cepheye referans oldu. Yolcu ve yük vagonları oyun dekorudur. Güncel bir seferi temsil etmez.
- **Nusaybin Ovası** [ova haritasından](https://www.resmigazete.gov.tr/eskiler/2018/03/20180331-1.pdf?v=1792206635343#page=32) ve bölgenin tarımsal karakterinden esinleniyor. Traktörler ve saman balyalarıyla hasat zamanı canlandırıldı.
- **Gırnavas Yolu** için [İl Kültür ve Turizm Müdürlüğü](https://mardin.ktb.gov.tr/TR-56488/nusaybin-tarihcesi.html), [OpenStreetMap tabanlı harita](https://mapcarta.com/tr/N3513996270) ve [Nusaybin Belediyesi planı, s. 24](https://www.sp.gov.tr/upload/xSPStratejikPlan/files/ViHVg%2BNUSAYBIN_BELEDIYESI_2025-2029_STRATEJIK_PLAN.pdf#page=24) kullanıldı. Bahçe yolu ve sulama kanalı vadi ağzındaki höyüğün yanından geçiyor.
- **Çağ Çağ Barajı** için [Mardin çevre raporundaki mesire alanı](https://webdosya.csb.gov.tr/db/ced/icerikler/2017-mard-n-il--icdr-20180528164222.pdf#page=26) ve [yaz sezonu haberi](https://www.kislatv.com/haber/cag-cag-baraji-mesire-alani-yaz-sezonunda-ziyaretcilerini-agirliyor-1374) referans alındı. Kıyı kamelyaları ve dekoratif yelkenliler eklendi.
- **Beyazsu** [Kültür Portalı](https://www.kulturportali.gov.tr/turkiye/mardin/gezilecekyer/beyazsu) ve [Mardin Söz fotoğraflarındaki](https://www.mardinsoz.com/haber/beyazsu-civil-civil-19327.html) su üzerinde yer alan kilimli, minderli platformlardan esinlendi. Kesintisiz koşu için ortaya ahşap geçiş eklendi.
- **Bagok Geçidi** [belediyenin planında anlatılan Bagok Dağı](https://www.sp.gov.tr/upload/xSPStratejikPlan/files/ViHVg%2BNUSAYBIN_BELEDIYESI_2025-2029_STRATEJIK_PLAN.pdf#page=25) eteklerinden esinleniyor. Taş kemer ve bölüm adı oyun için tasarlandı.
- **Gece Çarşısı** [Nusaybin Giyimciler Çarşısı](https://miahaber.com.tr/haber/8514/nusaybin-carsilarinda-bayram-hareketliligi) temasının hayali gece yorumudur.

Bölümler routes.js, districts.js ve fronts.js dosyalarında oluşturulur. Bölüm başına tamamlanan görev 750 puan kazandırır. Görev işaretleri yerel tarayıcıda saklanır. Sponsor paneli 12 bölgeye dağıtılan 15 brandayı yönetir.

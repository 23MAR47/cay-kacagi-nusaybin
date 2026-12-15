# Çay Kaçağı • Nusaybin

Oyna.html dosyasını WebGL 2 destekleyen Edge veya Chrome ile aç. Oyna düğmesine bas. İnternet gerekmez. Ses düğmesi sağ üsttedir. Rekor tarayıcıda saklanır.

A / D veya ← / → ile şerit değiştir. W, ↑ veya boşlukla zıpla. S veya ↓ ile kay. P veya Esc ile duraklat. Dokunmatik ekranda istediğin yöne kaydır.

Önden çarpınca ya da ilk sürtünmeden sonraki 5 saniye içinde ikinci kez sürtününce KOM yakalar. Kasaları aş, tabelaların altından geç, rampayı kullanarak kamyonetin üzerine çık. Çay paketleri çarpanın 10 katı puan verir. Motor 5 saniye, mıknatıs 9 saniye, süper zıplama 10 saniye sürer.

## Geliştirme

Three.js ve Web Audio ile hazırlanan özgün bir oyun. Nusaybin çarşısı stilize ve kurgusaldır. game.js oyun ve modelleri, page.html kullanıcı arayüzünü içerir. npm ci ardından node build.cjs ile tek dosyayı yeniden üret. Microsoft Edge kurulu Windows üzerinde node test.cjs ile tarayıcı testlerini çalıştır.

## Kaynaklar

Poly Haven CC0 dosyaları

- https://polyhaven.com/a/cobblestone_floor_08
- https://polyhaven.com/a/large_sandstone_blocks
- https://polyhaven.com/a/wooden_crate_01
- https://polyhaven.com/a/wooden_barrel
- https://polyhaven.com/a/painted_wooden_bench
- https://polyhaven.com/a/qwantani_sunset_puresky

Three.js ve Barlow Condensed lisansları THREE-LICENSE.txt ve BARLOW-LICENSE.txt içinde.

## Kontrol ve ses güncellemesi

Şerit geçişi 120 ms sürer. Yere inmeden önceki 145 ms içinde zıplama tuşuna basarsan otomatik olarak tekrar zıplarsın. Havada aşağı tuşu anında indirir ve yuvarlanmayı başlatır.

Derleme sırasında ses-efektleri klasörünün ana dizinindeki duduk, siren, adim, toplama ve muzik isimli WAV, MP3, OGG veya M4A dosyaları önceliklidir. Bulunamayan kayıtlar için ses-efektleri/yedek altındaki özgün sesler kullanılır. Yedekleri soundtrack.py ile yeniden oluşturmak için Python ve NumPy gerekir. Oynamak için yalnızca Oyna.html yeterlidir.

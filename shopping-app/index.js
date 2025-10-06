const db = new Dexie('ShoppingApp');//ShoppingApp is the name of Database for indexdb(located in Applications menu)
db.version(1).stores({ items: '++id,name,price,isPurchased' })
//++id=>autogenerate id..
//indexeddb ye biz bir version atadik 1 diye..her structure degistirdgizde ornegin deddikki yok biz name i degil yerine description tutatlim diye degistiridk o zaman bizim versionu 1 den 2 ye degistirmemiz gerekiyor
//db.version(2).stores({ items: '++id,description,price,isPurchased' })


const itemForm = document.getElementById('itemForm')
const itemsDiv = document.getElementById('itemsDiv')
const totalPriceDiv = document.getElementById('totalPriceDiv')

//fetch data from db and populate the item
const populateItemsDiv = async () => {

  //allItems
  const allItems1 = await db.items.reverse().toArray()
  console.log("allItems1: ",allItems1);

  //in order to get new items always comes firt, we use reverse
  const allItems = await db.items.reverse().toArray()
  console.log("allItems2: ",allItems1);


  itemsDiv.innerHTML = allItems.map(item => `
    <div class="item ${item.isPurchased && 'purchased'}">
      <input
        type="checkbox"
        class="checkbox"
        onchange="toggleItemStatus(event, ${item.id})"
        ${item.isPurchased && 'checked'}
      />
      
      <div class="itemInfo">
        <p>${item.name}</p>
        <p>$${item.price} x ${item.quantity}</p>
      </div>
     
      <button onclick="removeItem(${item.id})" class="deleteButton">
        X
      </button>
    </div>
  `).join('')

  const arrayOfPrices = allItems.map(item => item.price * item.quantity)
  const totalPrice = arrayOfPrices.reduce((a, b) => a + b, 0)

  totalPriceDiv.innerText = 'Total price: $' + totalPrice
}

window.onload = populateItemsDiv



//icerisinde dexie kullanacagimz icin async olmali
itemForm.onsubmit = async (event) => {
  event.preventDefault();

  const name = document.getElementById('nameInput').value
  const quantity = document.getElementById('quantityInput').value
  const price = document.getElementById('priceInput').value

  console.log("itemForm: ",itemForm);
  console.log("event-target: ",event.target);
  console.log(`${name} - ${quantity} - ${price}`);

  await db.items.add({ name, quantity, price})
  await populateItemsDiv()

  itemForm.reset()//clear the form, her indexeddb ye yeni bir sey ekledigmzde...formu temizle
}

const toggleItemStatus = async (event, id) => {
  await db.items.update(id, { isPurchased: !!event.target.checked })
  await populateItemsDiv()
}

const removeItem = async id => {
  await db.items.delete(id)
  await populateItemsDiv()
}

/*
Install the CLI
To install the CLI with Node, run the following command in your terminal:
npm install workbox-cli --global

npx workbox-cli wizard
The CLI has four different modes:

wizard: A step-by-step guide to set up Workbox for your project.
generateSW: Generates a complete service worker for you.
injectManifest: Injects the assets to precache into your project.
copyLibraries: Copy the Workbox libraries into a directory.
wizard
The Workbox wizard asks a series of questions about your local directory setup and which files you want precached. Your answers are used to generate a configuration file which can then be used when running in generateSW mode.

Most developers will only need to run workbox wizard once, and you're free to manually customize the initial configuration file that's generated, using any of the supported build configuration options.


To start the wizard run:
npx workbox-cli wizard
npx workbox-cli wizard

ae_netsense.no@ADEM850 MINGW64 ~/utv/test/pwa/pwa-examples/shopping-app (main)
$ npx workbox-cli wizard
? What is the root of your web app (i.e. which directory do you deploy)? assets/
? Which file types would you like to precache? png
? Where would you like your service worker file to be saved? assets/sw.js       
? Where would you like to save these configuration options? workbox-config.js
? Does your web app manifest include search parameter(s) in the 'start_url', other than 'utm_' or 'fbclid' (like '?source=pwa')? No
To build your service worker, run

  workbox generateSW workbox-config.js

as part of a build process. See https://goo.gl/fdTQBf for details.
You can further customize your service worker by making changes to workbox-config.js. See https://goo.gl/gVo87N for details.

ae_netsense.no@ADEM850 MINGW64 ~/utv/test/pwa/pwa-examples/shopping-app (main)
$

servicework i kurmak icin:

serviceworkerimizi workbox-config.js i kullanarak 
Service worker’ı üret (generate):
npx workbox generateSW workbox-config.js
Bu komut, config’e göre assets/sw.js dosyasını oluşturur/yeniler.


ae_netsense.no@ADEM850 MINGW64 ~/utv/test/pwa/pwa-examples/shopping-app (main)
$ npx workbox generateSW workbox-config.js
Using configuration from C:/Users/ae_netsense.no/utv/test/pwa/pwa-examples/shopping-app/workbox-config.js.
The service worker files were written to:
  • C:/Users/ae_netsense.no/utv/test/pwa/pwa-examples/shopping-app/assets/sw.js
  • C:/Users/ae_netsense.no/utv/test/pwa/pwa-examples/shopping-app/assets/sw.js.map
  • C:/Users/ae_netsense.no/utv/test/pwa/pwa-examples/shopping-app/assets/workbox-6e4c7fe8.js    
  • C:/Users/ae_netsense.no/utv/test/pwa/pwa-examples/shopping-app/assets/workbox-6e4c7fe8.js.map
The service worker will precache 3 URLs, totaling 64 kB.

Süper! Çıktıya göre service worker başarıyla üretildi 
assets/sw.js (ve source map’i) oluşturuldu.
Workbox runtime dosyaları (workbox-6e4c7fe8.js) eklendi.
3 URL, toplam ~64 kB precache’e girdi.

index.html icinde head kapanmadan once serviceworkers i register ederiz...bu sekilde

<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/assets/sw.js');
}
</script>


PWA bir “kurulum sihirbazı” değil; zaten bir web uygulamasının üstüne birkaç parça ekleyince PWA olur. Yani eğitmen “PWA kurmadı” gibi görünse de, şu adımlar PWA’nın yapıtaşlarıdır ve doğru sırada gidiyor:

PWA nedir? (Özet)

Normal web uygulaması +

Manifest (uygulama kimliği/ikonlar/başlangıç URL’si)

Service Worker (offline/önbellek, ağ stratejileri)

HTTPS (localhost hariç)
→ Bunlar birlikte uygulamayı “installable” yapar (Chrome’da “Install” butonu çıkar, mobilde “Add to Home Screen”).


Neden önce Dexie / SW / Manifest?

Dexie + IndexedDB: Offline veri katmanı (uygulama çevrimdışıyken kayıt tutabilsin).

Service worker (Workbox): Asset’leri/istekleri cache’ler → offline çalışabilirlik ve hız.

manifest.json: Cihazın “Uygulama gibi” görmesi için kimlik kartı (isim, ikon, start_url, display, renkler…).
Bunlar hazırlanırken “PWA’yı kuruyorum” diye ayrı bir şey yapmıyorsun; PWA olmanın koşullarını tamamlıyorsun.

“Installable” olmanın minimum şartları (Chromium için)

HTTPS üzerinden servis (dev’de http://localhost kabul).

Sayfada manifest bağlı olmalı:

<link rel="manifest" href="/manifest.webmanifest">


Manifest’te en az:

name veya short_name

ikonlar (en az 192×192 ve 512×512 PNG)

start_url (uygulama giriş adresin)

display: "standalone" (veya minimal-ui/fullscreen)

Service worker kayıtlı olmalı ve en az bir fetch handler’ı (Workbox zaten ekler) olmalı.

Bunlar tamamlanınca DevTools → Application → Manifest panelinde “Installable: Yes” görürsün. “Service Workers” panelinde de SW’nin Activated olması gerekir.


Minimal manifest örneği
{
  "name": "Shopping App",
  "short_name": "Shop",
  "start_url": "/pwa-examples/shopping-app/index.html",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": [
    { "src": "/pwa-examples/shopping-app/assets/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/pwa-examples/shopping-app/assets/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}


Sık düşülen tuzaklar

Yanlış scope/path: sw.js kökte değilse, tüm site yerine sadece alt klasörü kapsar.

Manifest yolu yanlış: <link rel="manifest" …> 404 verirse installable olmaz.

Eksik ikon boyutları: 192 ve 512 yoksa bazı platformlar yükleme sunmaz.

file:// ile açmak: SW/manifest düzgün çalışmaz; local server kullan.

start_url ile gerçek URL uyumsuz: Uygulama başka bir alt yoldan servis ediliyorsa tam yol vermelisin.

Şu anki durumda sen ne yaptın?

IndexedDB (Dexie): Veri katmanı hazır.

Service Worker (Workbox): Precache + runtime caching’i kurdun; “Status: ok” diyorsun—harika.

Manifest’i yazıyorsun: Bu da bağlanınca uygulaman installable olacak.

Kısa kontrol listesi (hemen bak)

 sw.js kökte mi ve navigator.serviceWorker.register('sw.js') doğru mu?

 manifest.webmanifest 200 dönüyor mu? (Network panelinde kontrol et)

 Manifest’te 192 ve 512 ikon var mı ve yolları doğru mu?

 DevTools → Application → Manifest: Installability = Yes?

 DevTools → Application → Service Workers: Activated?


 manifest.json, web uygulamanı “uygulama gibi” tanımlayan kimlik kartı. Tarayıcı ve işletim sistemi bu dosyayı okuyup yüklenebilir PWA deneyimini sağlar: ad, ikonlar, açılış adresi, görünüm modu, renkler, ekran yönü vb.


 Genel olarak manifest.json ne işe yarar?

Kurulabilirlik (installable): “Install/Add to Home Screen” butonu için şarttır.

Uygulama görünümü: Ana ekran ikonu, splash screen, adres çubuğu rengi, tam ekran/standalone görünüm.

Metadata: Uygulamanın adı, başlangıç URL’si, hangi ikonların kullanılacağı.

HTML’de bağlanması gerek:

	<link rel="manifest" href="./manifest.json">
manifest, PWA’nın “kimlik ve görünüm konfigürasyonu” gibidir. Ama küçük bir nüans:

Evet, nedir?
Tarayıcı/OS’nin okuduğu meta veridir: adlar (name/short_name), ikonlar (src/sizes/type/purpose), tema/splash renkleri (theme_color, background_color), açılış yolu (start_url), görünüm modu (display), yön (orientation) vb. Bu bilgiler uygulamayı “yüklenebilir” ve “uygulama gibi” yapar (ikon, splash, standalone görünüm).

Ne değildir?
Uygulamanın çalışma zamanı ayarlarını (API URL, feature flag, gizli anahtarlar vs.) yönetmez. Kodun “boyunca kullanılacak” değerler değil; daha çok tarayıcı/OS’e yönelik bir tanım dosyasıdır.

İhtiyaç olursa JS’ten fetch edip okuyabilirsin, ama tipik akış bu değil.

En çok nerede etkisi var?

Ana ekran ikonu ve splash ekranı

Adres çubuğu/sistem UI rengi

“Install/Add to Home Screen” uygunluğu

Uygulama açıldığında hangi URL’nin yükleneceği

Dikkat (sık hatalar):

<link rel="manifest" href="..."> doğru yola işaret etmeli ve 200 dönmeli.

192×192 ve 512×512 ikonlar şart; yolları doğru olmalı.

start_url ve (eklersen) scope gerçek barındırma yolunla uyumlu olmalı.

Gizli bilgi koyma (manifest herkese açık).

Dosya türü: manifest.webmanifest veya .json fark etmez, ama doğru MIME (application/manifest+json) iyidir.

Kısa kontrol listesi:
[ ] Manifest linki 200
[ ] 192/512 ikonlar 200
[ ] display: "standalone"
[ ] Doğru start_url (alt dizinleri hesaba kat)
[ ] Service Worker Activated + HTTPS/localhost

Özet: Manifest, PWA’nın resmî kimlik kartı/konfigürasyonu; tarayıcı ve işletim sistemi bu bilgilerle uygulamanı “kurulabilir” ve “uygulama benzeri” hâle getirir. Çalışma zamanı uygulama ayarları içinse ayrı bir config yaklaşımı kullanmalısın.

Cookkie yi temizlemek gerekiyor manuel oalrak...uygulamayi en son submit etmeden oncce yapacagin tum degisklikleri yapmalisinicunku submit ten sonra o uygulama oylece kalid degisgtiremezsin  

*DIKKKAT* 
Kısacası: PWA = normal web app + manifest + service worker + (HTTPS/localhost). Sen manifest’i ve service worker’ı kurdun; localhost’ta çalıştırıyorsan PWA için gereken HTTPS şartı aranmaz. Yani şu an büyük ihtimalle PWA oldun. Aşağıdaki adımlarla %100 doğrulayabilirsin.

1) Şu an PWA oldum mu?

Evet—eğer:

sw.js kayıtlı ve “Activated” görünüyor,

manifest.webmanifest sayfada doğru şekilde linkli ve 200 dönüyor,

Manifest’te en az name/short_name, icons (192 & 512), start_url, display var,

Uygulamayı localhost üzerinden açıyorsun (veya prod’da HTTPS).

Bunlar varsa uygulaman installable PWA’dır.

2) Nasıl görürüm (kanıtlarım)?

Chrome/Edge’de:

DevTools → Application → Manifest: “Installability: Yes” yazmalı. Eksikse sebeplerini burada yazar (ör. “no icon 512”, “no service worker”, vs.).

DevTools → Application → Service Workers: “Activated” olmalı, scope’u doğru olmalı.

Adres çubuğunda “Install” (+) ikonu çıkabilir veya Chrome menüsünde “Install app” görünebilir.

Lighthouse (DevTools → Lighthouse → PWA denetimi) çalıştırıp skoru görebilirsin.

3) HTTPS meselesi

Localhost’ta HTTPS gerekmez. Bu yüzden sen şu an localde PWA olarak test edebilirsin.

Prod’a koyarken (ör. example.com/...) HTTPS şart. Çoğu hosting (Vercel, Netlify, GitHub Pages) otomatik HTTPS verir.

4) “Cookie temizleme” gerek mi?

Genelde hayır. PWA geliştirirken temizlemen gerekebilecek şey Service Worker ve Cache Storage’dır (çünkü SW caching davranışı değişir):

DevTools → Application → Service Workers → Unregister.

DevTools → Application → Clear storage → Clear site data (bu, cache/IndexedDB/LocalStorage’ı temizler; cookie’leri özellikle gerekmiyorsa silme).

5) Senin kurduğun (Workbox + manifest) vs PWABuilder Starter

Senin yaklaşımın (manuel): Mevcut uygulamana Workbox ile SW ürettin, manifest ekledin. Bu zaten doğru ve yaygın yol.

PWABuilder Starter: Sıfırdan PWA projesi şablonu oluşturur (hazır yapı, klasörleme, temel SW ve manifest).
Fark şu: Starter “boş bir PWA iskeleti” verir; sen ise mevcut projeni PWA’ya dönüştürdün. İkisi de doğru; sadece başlangıç noktası farklı.

HTTPS ZATEN PRODDA HTTPS OLUR, LOCALDE IKEN DE SART ZATEN SAGLANIR O ZAMAN HER TURLU SART SAGLANMIS MI OLUR HTTPS SARTI TABI
Genelde evet, prod’da HTTPS varsa PWA’nın “güvenli bağlam (secure context)” şartı sağlanır.
Ama her zaman otomatik olarak tamam sayılmaz—şu kenar durumlar PWA’yı “installable” olmaktan çıkarabilir:

Neden “HTTPS var” = “her şey tamam” değil?

Mixed content: Sayfa HTTPS, ama bazı script/asset’ler HTTP’den yükleniyorsa (örn. bir JS dosyası ya da ikon) tarayıcı engeller.
→ Çözüm: Tüm kaynaklar https:// olmalı. “upgrade-insecure-requests” CSP’si iş görebilir.

Alt yol / scope karmaşası: Uygulama bir subpath altında (örn. /pwa-examples/shopping-app/).
→ sw.js’in konumu ve manifest’teki start_url/scope bu alt yolla uyumlu olmalı. Yanlışsa SW yanlış scope alır veya manifest 404 olur.

Cross-origin kısıtları:

Service worker kendi origin’inizden servis edilmeli (CDN alt domaini bile olsa farklı origin sayılır).

manifest ve ikonlar 200 dönmeli (origin farkı ve CORS hatalarına dikkat).

Staging/Önizleme ortamları: Bazı staging ortamları HTTP olabilir veya kendi-signed sertifika güvensiz sayılabilir.
→ Tarayıcı bunu güvenli bağlam olarak görmez.

Yanlış başlıklar/MIME:

MANIFEST ICIN GIT NETWORRKE BAK...200 GELMISSE

manifest için ideali Content-Type: application/manifest+json (çoğu tarayıcı application/json ile de çalışır ama uyarı olabilir).

sw.js için agresif Cache-Control: no-store gibi başlıklar “update” davranışını karıştırabilir (zorunlu değil ama dikkat).

Redirect zinciri: http → https yönlendirmeleri bazen manifest veya ikon isteklerinde beklenmedik uyarılar üretebilir.
→ Mümkünse doğrudan https:// URL’leri kullan.

Hızlı doğrulama (prod için)

Security tab (DevTools → Security): “This page is secure (valid HTTPS)” yazmalı, mixed content uyarısı olmamalı.

Application → Manifest: “Installability: Yes”; manifest ve 192/512 ikonlar 200.

Application → Service Workers: Activated, scope beklediğin gibi.

Console: “Only secure origins are allowed” gibi hata olmamalı.

Koddan test:

window.isSecureContext  // true olmalı


MANIFEST IN INSTALLABLE OLDUGUNU KONTROL ET
1) Application → Manifest paneli

Sayfan açıkken DevTools’u aç (F12).

Sol menüden Application → Manifest.

Manifest bağlı ve yüklenmişse, burada manifest içeriğini (name, icons, start_url, display vs.) görürsün.

Üstte “Installability: Yes/No” ve uyarılar çıkar.

Görmüyorsan: manifest linki bulunamamış/404’tür (veya href yolu hatalıdır).

2) Network ile HTTP 200 kontrolü

DevTools → Network sekmesi.

Sayfayı hard reload yap (Ctrl+F5).

Filtreye manifest yaz veya doğrudan manifest dosya adını ara (örn. manifest.webmanifest).

Listede kayda tıkla → Headers:

Status Code: 200 olmalı.

Request URL: beklediğin tam yol mu?

Content-Type: ideali application/manifest+json (çoğu tarayıcı application/json ile de kabul eder).

Icons için de aynı şekilde tıkla: 192 ve 512 ikonların 200 döndüğünü doğrula.


PEKI DIREK PWA DOC DAN KURULUM ILE BU SEKIDLE AYRI AYRI YAPMAK AYNI SEY MI

1) “PWA oldu mu?” nasıl anlarsın

Şu 4 madde aynı anda sağlanıyorsa uygulaman PWA’dır (installable):

Manifest linkli ve yükleniyor (Network’te 200/304).

Service worker kayıtlı ve Activated (Application → Service Workers).

Manifest’te ikonlar (min 192 ve 512), display: "standalone", start_url doğru.

Sayfa localhost veya HTTPS üzerinden servis ediliyor.

Kontrol etme yolları

DevTools → Application → Manifest: “Installability: Yes” yazmalı.

Adres çubuğunda “Install” simgesi veya Chrome menüsünde Install app görünür.

(Opsiyonel) DevTools → Lighthouse → PWA raporu “Pass”.

Local’de HTTPS şart değil; http://localhost/127.0.0.1 güvenli sayılır. Prod’da HTTPS zorunlu.

2) Senin yolun vs. PWABuilder Starter farkı

PWABuilder Starter (CLI): Sıfırdan şablon PWA projesi kurar (manifest + SW + klasör yapısı hazır gelir).

Senin yaptığın: Mevcut projenin üzerine manifest + Workbox service worker ekledin.
İkisi de doğru yol. Biri “boş iskelet” kurar, diğeri “mevcut uygulamayı PWA’ya çevirir.”



Evet, ikisi de seni PWA’ya götürür.
Fark, nereden başladığın ve ne kadarını hazır şablonla almak istediğin:

Aynı olan

İkisi de manifest + service worker + (localhost/HTTPS) koşullarını sağlar → installable PWA.

Sonuçta tarayıcıda “Install app” çıkar, offline/cache çalışır vs.

Farklı olan

PWABuilder Starter (CLI)

Sıfırdan boş ama hazır bir PWA iskeleti kurar.

Manifest, SW, klasör düzeni, bazı best-practice ayarları önceden gelir.

Hızlı deneme/POC veya yeni projeye başlarken idealdir.

Senin yolun (manuel ekleme)

Var olan projenin üstüne manifest + Workbox SW ekledin.

Mevcut koda/dosyalarına uygun; neyin nasıl cach’leneceğini tam sen belirlersin.

Mevcut projeyi dönüştürmek için idealdir (sıfırdan şablon kurmaya gerek yok).

Ne zaman hangisi?

Yeni proje / hızlı başlangıç → PWABuilder Starter.

Mevcut proje / dosya yapısı oturmuş → Senin yaptığın gibi manuel (Workbox + manifest).

Senin durumun

Manifest + SW zaten var; localhost’ta çalışıyorsun → uygulaman PWA (Installability: Yes görüyorsan tamam).
Prod’a çıkınca sadece HTTPS ve mixed content yok koşuluna dikkat et.
*/
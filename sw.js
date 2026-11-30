// ==========================================
// SYNTHLUCIDA Service Worker
// v34 - app shell (HTML/CSS/JS/ikony) je teď NETWORK-FIRST: vždy se nejdřív
// zkusí čerstvá verze ze sítě a teprve když síť selže (offline), použije se
// poslední zacachovaná verze. Dřív to bylo cache-first, takže dokud se ručně
// nezměnil obsah TOHOTO souboru (a tím se nespustila nová instalace SW),
// appka uživatelům pořád servírovala starou zacachovanou verzi player.html
// atd., i když byl na serveru už nahraný nový soubor.
// Zároveň: cache.put() u audia se teď čeká (await), takže když appka řekne
// "staženo", skladba už je opravdu bezpečně uložená v Cache Storage.
// Přidán SEOCHECKER (seochecker.html / seochecker-en.html) do seznamu appek
// vyloučených z tohoto master SW - má vlastní manifest a žádnou offline
// podporu, ať se s tímhle SW (a jeho cachí pro player) nijak nekříží.
// Přidán Dělňas EN (delnas-en.html) výslovně do seznamu vyloučených appek
// (CZ delnas.html tam už byl) a nově se vůbec nezachytávají požadavky na
// analytiku GoatCounter (gc.zgo.at, *.goatcounter.com) - tenhle SW má scope
// na celý web, takže jinak by řídil i počítání návštěv z Dělňasu.
// v35 - vyloučena i anglická Míchárna (e-liquid-mixing-calculator*.html /
// -manifest.json), která se dosud cachovala, protože seznam znal jen českou
// michani-liquidu. A nově jdou rovnou na síť (bez cache) i požadavky, které
// odcházejí ZE stránek vyloučených appek na cizí servery (Google Fonts, jsPDF
// z CDN apod.) - dřív se jejich písma ukládala do synthlucida-app cache. Číslo cache
// zvýšeno, aby se při aktualizaci smazaly už zacachované soubory těchto appek.
// v36 - vyloučeny i SEO landingy appek, které se jmenují jinak než appka
// (landing_vapetrack, landing_weather, landing_webzenith… = vše "landing_*",
// xtally-landing(-cz), relax-landing(-cz)). Cache znovu zvýšena, aby se smazaly.
// Při aktivaci se teď mažou jen staré verze VLASTNÍCH cachí (synthlucida-app-*,
// synthlucida-audio-*) - dřív se smazalo úplně všechno na synthlucida.com, tedy
// i cache jiných appek s vlastním SW. POST a jiné ne-GET požadavky (formuláře)
// jdou rovnou na síť. Odstraněn duplicitní draw.html v seznamu souborů.
// v37 - player: test připojení (icon.png?probe=… každých 30 s, fetch s
// cache:'no-store') se už NEUKLÁDÁ do cache - dřív každý test přidal do
// synthlucida-app cache další kopii ikony, takže při otevřeném playeru
// cache rostla o ~2 880 souborů denně. Požadavky s cache:'no-store' jdou
// teď rovnou na síť. Cizí servery (počítadlo návštěv countapi, Firebase
// chat, …) se už také necachují - do cache jdou jen soubory z vlastního
// webu, písma Google Fonts a skripty z www.gstatic.com (Firebase SDK)
// a samozřejmě MP3 do audio cache. Kliknutí na notifikaci teď otevře
// player, i když je na webu otevřená jiná stránka (dřív se přepnulo na
// první nalezené okno, třeba TRIP COST). Cache zvýšena na v994, aby se
// smazala stará cache i se všemi uloženými kopiemi testu připojení.
// v38 - skladba se začne přehrávat hned, jakmile dorazí první data - dřív SW
// čekal, až se do cache uloží CELÁ skladba, a teprve pak ji pustil přehrávači
// (na pomalém mobilu i desítky sekund ticha). Ukládání teď doběhne na pozadí;
// tlačítko DOWNLOAD OFFLINE dál čeká na kompletní uložení. Safari / iPhone
// dostává hudbu online přímo ze sítě (jeho přehrávač vyžaduje odpovědi 206,
// které z uložené kopie z GitHubu vyrobit nejde); uložená kopie je záloha
// pro offline. Připravena podpora serverů s CORS (CORS_AUDIO_HOSTS): čitelné
// kopie se kontrolují a z cache se vrací i části souboru (206).
// v39 - karta dne se přestěhovala do player-tarot.html (manifest playeru má
// scope "./player", takže tarot teď patří do nainstalované aplikace).
// player-tarot.html přidán do offline seznamu; tarot.html v něm zůstává,
// je to už jen malé přesměrování pro staré odkazy.
// v40 - vyloučeny i hub (hub.html), DZMASTER (dzmaster*, vč. landingů) a
// ŠNEKOMETR (snekometr*), ať je master SW nezachytává ani necachuje.
// Seznam vyloučených appek je nově ukotvený na ZAČÁTEK cesty (vzhledem ke
// scope SW) - dřív stačilo, aby se název objevil kdekoli v cestě. Cache
// zvýšena na v1038, aby se z ní smazaly už uložené soubory těchto appek.
// v41 - app shell se cachuje JEN pro soubory ze seznamu ASSETS_TO_CACHE (bílá
// listina). Cokoli jiného - jiné stránky webu, jiné appky, cizí servery
// (Google Fonts, Firebase SDK, …) - jde rovnou na síť a SW to vůbec nezachytává.
// Výjimka: MP3 skladby (audio cache pro DOWNLOAD OFFLINE), ty se řeší zvlášť.
// Cache klíč bere jen cestu bez ?parametrů, ať cache neroste kvůli ?fbclid apod.
// Cache zvýšena na v1039, aby se smazaly dříve uložené soubory mimo seznam.
// v42 - skladby z GitHubu (opaque odpovědi) se při BĚŽNÉM PŘEHRÁVÁNÍ už do offline
// cache neukládají. Dřív se ukládaly na pozadí z proudu dat, který čte přehrávač,
// takže po přerušení přehrávání (přepnutí skladby, rychlé proklikání) mohl v cache
// zůstat záznam, podle kterého appka ukázala "✓ OFFLINE", ale skladba offline
// nehrála. Offline cache se teď plní jen tlačítkem DOWNLOAD OFFLINE (to čeká na
// celé uložení a ověřuje skladbu). Přehrávač dostává stejnou odpověď jako dřív;
// vlastní MP3 ze stejného webu a servery z CORS_AUDIO_HOSTS se chovají beze změny.
// Audio cache (synthlucida-audio-v1) se nemění, už stažené skladby zůstanou.
// v43 - fotky pro WEATHER/NIGHT v playeru (player-bg-*.jpg v kořeni webu) se
// stahují až při prvním zapnutí WEATHER: SUN / NIGHT. Nejsou v ASSETS_TO_CACHE
// (aby se nestahovaly při instalaci), ale mají vlastní bílou listinu LAZY_ASSETS:
// po prvním stažení se uloží do cache a fungují i offline. Pozor: názvy NESMÍ
// začínat "weather" - to je v EXCLUDED_APPS (appka weather.html) a SW by je ignoroval.
// Cache zvýšena na v1116.
// v44 - do LAZY_ASSETS přidány fotky player-bg-sun-9.jpg a player-bg-sun-10.jpg (9 tam dosud
// chyběla, takže se offline necachovala). Cache zvýšena na v1233.
// v45 - skladby se přestěhovaly z GitHub Releases na Cloudflare R2 (CORS_AUDIO_HOSTS).
// Z R2 se skladby stahují čitelně (kontrola stavu, částí souboru 206); běžné přehrávání
// jde rovnou ze sítě s původní Range hlavičkou a do offline cache se neukládá (jen DOWNLOAD
// OFFLINE). Při aktivaci se z audio cache smažou staré kopie z GitHubu - po změně adres
// by je nic nepoužilo a zbytečně zabíraly místo. Cache zvýšena na v1252.
// v46 - OPRAVA: úklid starých kopií skladeb z GitHubu v activate mazal při KAŽDÉ nové verzi
// sw.js všechny stažené skladby (player.html je pořád na GitHub adresách). Teď se GitHub
// kopie smaže jen tehdy, když už je v audio cache stejný soubor stažený z R2. Do té doby
// (a u skladeb bez R2 kopie) zůstávají stažené skladby nedotčené. Cache zvýšena na v1269.
// auto - přidána fotka player-bg-sun-11.jpg do LAZY_ASSETS, cache zvýšena na v1278.
// auto - přidána fotka player-bg-sun-12.jpg do LAZY_ASSETS, cache zvýšena na v1279.
// v47 - ZÁLOHA R2 pro skladby z GitHubu. Player dál používá adresy z GitHub Releases (kontrola
// importů, fronta, historie i offline cache zůstávají beze změny); tenhle SW ale skladbu při
// výpadku nebo zpomalení GitHubu tiše vezme z Cloudflare R2 (stejný název souboru):
//  - přehrávání: GitHub neodpoví do HEDGE_MS -> paralelně se zkusí R2, vyhraje rychlejší;
//    GitHub spadne úplně -> rovnou R2. Po výpadku se na R2 přepne na BREAKER_MS (R2 první, GitHub záloha).
//  - DOWNLOAD OFFLINE: stejné. Stažená skladba se uloží pod GitHub adresou (ať player vidí "✓ OFFLINE"
//    a vše funguje jako dřív), z R2 navíc jako čitelná kopie s ověřeným stavem 200.
//  - přepínač v SETUP (AUTO / GITHUB / R2) a test R2 posílají zprávy tomuto SW (viz 'message' níže).
//  - OPRAVA úklidu při aktivaci: dřív se při nové verzi SW MAZALY stažené skladby z GitHubu, jakmile
//    v cache existovala R2 kopie (player ale hledá GitHub adresu, takže by "OFFLINE" zmizelo).
//    Teď se kopie z R2 PŘESUNE pod GitHub adresu a nic se nemaže. Cache zvýšena na v1300.
// auto - přidána fotka player-bg-sun-13.jpg do LAZY_ASSETS, cache zvýšena na v1590.
// auto - přidána fotka player-bg-sun-14.jpg do LAZY_ASSETS, cache zvýšena na v1591.
// auto - přidána fotka player-bg-sun-15.jpg do LAZY_ASSETS, cache zvýšena na v1592.
// auto - přidána fotka player-bg-sun-16.jpg do LAZY_ASSETS, cache zvýšena na v1593.
// ==========================================

const APP_CACHE_NAME = 'synthlucida-app-v1621';
const AUDIO_CACHE_NAME = 'synthlucida-audio-v1'; // separate cache, survives app shell updates

// App shell files cached on install (a jako offline záloha)
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './index-cz.html',
  './player.html',
  './game.html',
  './relax.html',
  './draw.html',
  './bio.html',
  './tarot.html',
  './player-tarot.html',
  './night-rain.html',
  './night-rain-en.html',
  './manifest.json',
  './privacy_policy.html',
  './icon.png',
  './favicon.png',
  './logo.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app shell');
      // Nepoužíváme cache.addAll() - ten je "vše nebo nic": kdyby se
      // nepodařilo stáhnout byť jediný soubor (404, chyba sítě, špatný
      // název/case na GitHub Pages...), celá instalace by selhala a
      // appka by zůstala navždy na staré verzi, i přes zvýšení čísla cache.
      // Místo toho přidáváme soubory jednotlivě a chybu jednoho souboru
      // jen zalogujeme, ale instalaci to nezastaví.
      return Promise.all(
        ASSETS_TO_CACHE.map((url) =>
          cache.add(url).catch((err) => {
            console.log('[SW] Nepodařilo se zacachovat:', url, err);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // v47: kopie skladeb uložené pod ADRESOU R2 (z doby, kdy player používal R2 adresy) se přesunou pod
  // adresu z GitHubu, kterou používá player. Nic se nemaže (jen duplicitní R2 klíč po úspěšném přesunu).
  event.waitUntil(
    caches.open(AUDIO_CACHE_NAME).then(async (audioCache) => {
      const reqs = await audioCache.keys();
      for (const r of reqs) {
        const u = new URL(r.url);
        if (!CORS_AUDIO_HOSTS.includes(u.hostname) || !/\.mp3$/i.test(u.pathname)) continue;
        const file = u.pathname.split('/').pop();
        const ghKey = GITHUB_AUDIO_PREFIX + file;
        try {
          const have = await audioCache.match(ghKey);
          if (!have) {
            const resp = await audioCache.match(r);
            if (resp && resp.type !== 'opaque' && resp.status === 200) {
              await audioCache.put(ghKey, resp.clone());
              await audioCache.delete(r);
            }
          } else {
            await audioCache.delete(r); // GitHub kopie už existuje, R2 klíč je zbytečný duplikát
          }
        } catch (e) { /* ignore */ }
      }
    }).catch((err) => console.log('[SW] Audio cache migration failed:', err))
  );
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          // Mazat jen staré verze vlastních cachí - cache jiných appek na stejné
          // doméně (s vlastním service workerem) nechat být.
          const isOwnOld =
            (name.startsWith('synthlucida-app-') && name !== APP_CACHE_NAME) ||
            (name.startsWith('synthlucida-audio-') && name !== AUDIO_CACHE_NAME);
          if (isOwnOld) {
            console.log('[SW] Deleting old cache:', name);
            return caches.delete(name);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Appky s vlastním manifestem / bez offline podpory, které tenhle master SW
// nemá vůbec řešit. Shoduje se se začátkem názvu souboru, takže pokrývá i jejich
// landingy, zásady, manifesty a obrázky (tripcost-landing.html, michani-liquidu-og.png...).
// "landing_" pokrývá všechny landingy pojmenované landing_něco.html.
const EXCLUDED_APPS = /^(weather|progrese|denik-vozidla|tripcost|webzen|vyplata|michani-liquidu|e-liquid-mixing-calculator|vodovaha|vodovaha-en|vapetrack|vapetrack-en|pohadkovnik|delnas|delnas-en|seochecker|seochecker-en|landing_|xtally-landing|relax-landing|hub\.html|dzmaster|snekometr)/i;

// Cesta se porovnává vzhledem ke scope SW (u synthlucida.com kořen "/"), takže
// "/weather.html" -> "weather.html". Shoduje se jen začátek cesty, ne cokoli uvnitř.
function isExcludedApp(pathname) {
  const base = new URL(self.registration.scope).pathname;
  const rel = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  return EXCLUDED_APPS.test(rel);
}

function isAudioRequest(url) {
  return /\.mp3($|\?)/i.test(url.pathname);
}

// Bílá listina: jediné soubory, které app shell cachuje, jsou ty z ASSETS_TO_CACHE.
// Cesty se skládají vůči scope SW ('./' -> '/', './player.html' -> '/player.html').
const SHELL_PATHS = new Set(
  ASSETS_TO_CACHE.map((u) => new URL(u, self.registration.scope).pathname)
);

// Soubory, které se cachují až při prvním použití (ne při instalaci SW).
const LAZY_ASSETS = [
  './player-bg-moon.jpg',
  './player-bg-sun-1.jpg', './player-bg-sun-2.jpg', './player-bg-sun-3.jpg', './player-bg-sun-4.jpg',
  './player-bg-sun-5.jpg', './player-bg-sun-6.jpg', './player-bg-sun-7.jpg', './player-bg-sun-8.jpg',
  './player-bg-sun-9.jpg', './player-bg-sun-10.jpg',
  './player-bg-sun-11.jpg',
  './player-bg-sun-12.jpg',
  './player-bg-sun-13.jpg',
  './player-bg-sun-14.jpg',
  './player-bg-sun-15.jpg',
  './player-bg-sun-16.jpg',
  // SYNTHLUCIDA DJ (EXPLORE na PC / samostatně synthlucida.com/dj.html) - po prvním otevření funguje i offline
  './dj.html'
];
LAZY_ASSETS.forEach((u) => SHELL_PATHS.add(new URL(u, self.registration.scope).pathname));

function isShellAsset(url) {
  return url.origin === self.location.origin && SHELL_PATHS.has(url.pathname);
}

// Klíč do cache = adresa bez ?parametrů a #hash (jedna kopie na soubor).
function shellCacheKey(request) {
  const u = new URL(request.url);
  u.search = '';
  u.hash = '';
  return u.href;
}

self.addEventListener('fetch', (event) => {
  // Jen GET se dá cachovat - odeslání formulářů apod. (POST) nechat jít rovnou na síť.
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);

  // Weather, Progrese, Deník vozidla, Tripcost, Webzen, Míchárna (CZ/EN), Dělňas (CZ/EN) a SEOCHECKER mají
  // vlastní scope (nebo žádnou offline podporu) a tenhle master SW to řešit
  // nemá - necháme jejich requesty projít přímo na síť, bez event.respondWith().
  // Bez tohohle vyloučení by je totiž handleAppShellRequest() tiše
  // zachytával a plnil jimi synthlucida-app cache, i když s playerem
  // vůbec nesouvisí. Kdyby jednou dostaly vlastní offline podporu,
  // dostanou vlastní sw.js se scope jen na sebe.
  if (isExcludedApp(url.pathname)) {
    return;
  }

  // Analytika (GoatCounter: skript z gc.zgo.at + počítání na *.goatcounter.com)
  // - nikdy nezachytávat ani necachovat, ať každé počítání jde rovnou na síť.
  // Hlídá se podle domény, protože tyhle požadavky odcházejí ze stránek appek
  // (např. Dělňasu), ale jejich vlastní URL žádné jméno appky neobsahuje.
  if (/(^|\.)(goatcounter\.com|zgo\.at)$/i.test(url.hostname)) {
    return;
  }

  // Požadavky, které si výslovně nepřejí cache (cache:'no-store' - např. test
  // připojení v playeru, icon.png?probe=…), nechat jít rovnou na síť. Jinak by
  // se každý z nich uložil do synthlucida-app cache jako nový soubor.
  if (event.request.cache === 'no-store') {
    return;
  }

  // Cizí domény kromě MP3 (Google Fonts, Firebase SDK a chat, počítadla, …)
  // - rovnou na síť, nic necachovat.
  if (url.origin !== self.location.origin && !isAudioRequest(url)) {
    return;
  }

  // Bílá listina: kromě MP3 se zachytává jen to, co je v ASSETS_TO_CACHE.
  // Všechno ostatní jde rovnou na síť a SW to vůbec neřeší.
  if (!isAudioRequest(url) && !isShellAsset(url)) {
    return;
  }

  // Požadavky, které odcházejí ZE stránky vyloučené appky (Google Fonts, jsPDF
  // z CDN apod.) - poslat rovnou na síť bez cache, jinak by se jejich soubory
  // ukládaly do synthlucida-app cache. Stránka se pozná podle klienta (okna),
  // ne podle Referer hlavičky - ta u cizích serverů obsahuje jen doménu.
  // Navigace (přechod na jinou stránku) se neřeší, aby se např. player.html
  // otevřený z TRIP COSTu dál normálně cachoval.
  if (event.request.mode !== 'navigate' && event.clientId) {
    event.respondWith((async () => {
      const client = await self.clients.get(event.clientId);
      if (client && isExcludedApp(new URL(client.url).pathname)) {
        return fetch(event.request);
      }
      return isAudioRequest(url) ? handleAudioRequest(event) : handleAppShellRequest(event.request);
    })());
    return;
  }

  if (isAudioRequest(url)) {
    event.respondWith(handleAudioRequest(event));
    return;
  }

  // Vše ostatní (HTML, JS, CSS, ikony...) - NETWORK-FIRST s cache jako
  // offline zálohou, aby se nová verze appky projevila hned při dalším
  // načtení, ne až po ruční změně APP_CACHE_NAME.
  event.respondWith(handleAppShellRequest(event.request));
});

async function handleAppShellRequest(request) {
  const cache = await caches.open(APP_CACHE_NAME);
  const cacheKey = shellCacheKey(request);
  try {
    // cache: 'no-cache' vynutí, aby si prohlížeč vždy ověřil u serveru, jestli
    // má nejnovější verzi (podmíněný požadavek), místo aby v rámci
    // Cache-Control max-age vrátil starý soubor rovnou ze svého HTTP cache
    // bez kontaktování serveru.
    const networkResponse = await fetch(request, { cache: 'no-cache' });
    if (networkResponse && networkResponse.ok) {
      cache.put(cacheKey, networkResponse.clone()).catch((err) => {
        console.log('[SW] Could not cache app shell file:', err);
      });
    }
    return networkResponse;
  } catch (err) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
    throw err;
  }
}

// Apple WebKit = Safari a všechny prohlížeče na iPhonu/iPadu. Jejich přehrávač
// chce na požadavky s hlavičkou Range odpověď "206 Partial Content". Kopii
// skladby uloženou z GitHubu (bez CORS = "opaque") ale service worker rozkrojit
// neumí, proto tam hudba online jde rovnou ze sítě (s původní Range hlavičkou)
// a uložená kopie slouží jen jako záloha, když síť není.
const IS_APPLE_WEBKIT = (() => {
  const ua = (self.navigator && self.navigator.userAgent) || '';
  return /iPhone|iPad|iPod/.test(ua) ||
    (/AppleWebKit/.test(ua) && /Safari/.test(ua) && !/(Chrome|Chromium|CriOS|Edg|OPR|Android)/.test(ua));
})();

// Servery s MP3, které posílají CORS hlavičku (Access-Control-Allow-Origin).
// Z nich se skladby stahují čitelně - SW pak ověří, že je soubor v pořádku
// (ne chybová stránka), a umí vracet části souboru (206) pro Safari.
// GitHub Releases CORS neposílá. Aktuálně skladby leží na Cloudflare R2 (r2.dev);
// po přidání vlastní domény (např. media.synthlucida.com) sem stačí doplnit i ji.
const CORS_AUDIO_HOSTS = ['pub-f2ec372bf0f54283b80e15f90090d46a.r2.dev', 'pub-d03f98e0a05747929b6ecd9ffc0e9b20.r2.dev'];

// ==========================================
// ZÁLOHA R2 (v47) - nastavení
// ==========================================
// Adresa skladeb z GitHub Releases, které má SW umět nahradit kopií z R2 (stejný název souboru).
const GITHUB_AUDIO_PREFIX = 'https://github.com/Synthlucida/synthlucida.github.io/releases/download/v1.0/';
// Veřejná adresa R2 bucketu (musí končit lomítkem). Po přidání vlastní domény (např. media.synthlucida.com)
// stačí změnit tady A přidat doménu do CORS_AUDIO_HOSTS výše. Prázdný řetězec = záloha vypnutá.
const R2_BASE = 'https://pub-f2ec372bf0f54283b80e15f90090d46a.r2.dev/';
// Pokud jsou soubory v bucketu ve složce (např. audio/skladba.mp3), napiš sem 'audio/'.
const R2_FOLDER = '';
const HEDGE_MS = 2500;                     // GitHub neodpověděl do 2,5 s -> paralelně se zkusí R2
const GH_DOWNLOAD_DEADLINE_MS = 40000;     // stažení jedné skladby z GitHubu max. 40 s, pak se zkusí R2
const BREAKER_MS = 10 * 60 * 1000;         // po výpadku GitHubu se 10 minut jede z R2 první
const MIRROR_CACHE = 'synthlucida-mirror-v1';

let mirrorMode = 'auto';   // 'auto' | 'github' | 'r2' (nastavuje přepínač v SETUP)
let mirrorUntil = 0;       // do kdy je R2 první (po výpadku GitHubu)
let ghPreferredUntil = 0;  // do kdy je GitHub první (po problému s R2)
let mirrorStateLoaded = null; // Promise načtení uloženého stavu
let lastBroadcast = 0;
const servedBy = new Map(); // adresa skladby (GitHub) -> 'gh' | 'r2' = odkud ji SW naposledy podal (pro hlášení o selhání)
function markServed(url, by) {
  servedBy.delete(url);
  servedBy.set(url, by);
  if (servedBy.size > 300) servedBy.delete(servedBy.keys().next().value);
}

function mirrorUrlFor(u) {
  if (!R2_BASE || typeof u !== 'string' || !u.startsWith(GITHUB_AUDIO_PREFIX)) return '';
  const file = u.slice(GITHUB_AUDIO_PREFIX.length).split(/[?#]/)[0];
  if (!file || file.indexOf('/') !== -1) return '';
  return R2_BASE + R2_FOLDER + file;
}

function loadMirrorState() {
  if (!mirrorStateLoaded) mirrorStateLoaded = loadMirrorStateNow();
  return mirrorStateLoaded; // souběžné požadavky počkají na dokončení, ne na výchozí hodnoty
}
async function loadMirrorStateNow() {
  try {
    const c = await caches.open(MIRROR_CACHE);
    const r = await c.match('/__mirror_state');
    if (r) {
      const d = await r.json();
      if (d && (d.mode === 'auto' || d.mode === 'github' || d.mode === 'r2')) mirrorMode = d.mode;
      if (d && typeof d.until === 'number') mirrorUntil = d.until;
      if (d && typeof d.ghUntil === 'number') ghPreferredUntil = d.ghUntil;
    }
  } catch (e) { /* ignore */ }
}

async function saveMirrorState() {
  try {
    const c = await caches.open(MIRROR_CACHE);
    await c.put('/__mirror_state', new Response(JSON.stringify({ mode: mirrorMode, until: mirrorUntil, ghUntil: ghPreferredUntil }), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) { /* ignore */ }
}

function r2Allowed() { return !!R2_BASE && mirrorMode !== 'github'; }
function r2First() {
  if (!r2Allowed()) return false;
  if (mirrorMode === 'r2') return true;
  const now = Date.now();
  if (now < ghPreferredUntil) return false;
  return now < mirrorUntil;
}

async function broadcastMirror(served) {
  try {
    const now = Date.now();
    if (served) {
      if (now - lastBroadcast < 20000) return; // hlášení "hraje se z R2" nejvýš jednou za 20 s
      lastBroadcast = now;
    }
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    all.forEach((c) => c.postMessage({ type: 'MIRROR_STATE', mode: mirrorMode, r2First: r2First(), served: served || '', until: mirrorUntil }));
  } catch (e) { /* ignore */ }
}

// Čitelné stažení z R2 (CORS). Přehrávání s Range: vrátí 200/206; chybí-li u 206 hlavička Content-Range
// (R2 CORS bez ExposeHeaders), použije se průchozí (opaque) požadavek, který hlavičky nezkresluje.
async function fetchR2Media(mUrl, range, signal) {
  const headers = {};
  if (range) headers.Range = range;
  let resp;
  try {
    resp = await fetch(mUrl, { mode: 'cors', credentials: 'omit', headers, signal });
  } catch (e) {
    if (signal && signal.aborted) throw e;
    // R2 bez CORS: přehrát jde i průchozím (opaque) požadavkem, jen nejde ověřit stav
    return fetch(new Request(mUrl, { mode: 'no-cors', credentials: 'omit', headers }), { signal });
  }
  if (resp.status !== 200 && resp.status !== 206) throw new Error('R2 HTTP ' + resp.status);
  if (resp.status === 206 && !resp.headers.get('content-range')) {
    try { if (resp.body) resp.body.cancel(); } catch (e) { /* ignore */ }
    return fetch(new Request(mUrl, { mode: 'no-cors', credentials: 'omit', headers }), { signal });
  }
  return resp;
}

// Přehrávání skladby z GitHubu se zálohou na R2.
async function fetchMediaWithFailover(request, mUrl) {
  const range = request.headers.get('range');
  const ghLeg = (signal) => IS_APPLE_WEBKIT
    ? fetch(request, { signal })
    : fetch(new Request(request.url, { method: 'GET', mode: request.mode, credentials: request.credentials, redirect: 'follow' }), { signal });
  if (!r2Allowed()) return ghLeg();

  if (r2First()) {
    try {
      const r = await fetchR2Media(mUrl, range);
      markServed(request.url, 'r2');
      broadcastMirror('r2');
      return r;
    } catch (e) { /* R2 selhalo -> GitHub */ }
    const g = await ghLeg();
    markServed(request.url, 'gh');
    return g;
  }

  // GitHub první; když neodpoví do HEDGE_MS (nebo spadne), paralelně se zkusí R2 a vyhraje rychlejší.
  const acGh = new AbortController();
  const acR2 = new AbortController();
  return new Promise((resolve, reject) => {
    let settled = false, ghFailed = false, r2Started = false, r2Failed = false, timer = null;
    const finish = (resp, by) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      (by === 'gh' ? acR2 : acGh).abort();
      markServed(request.url, by);
      if (by === 'r2') broadcastMirror('r2');
      resolve(resp);
    };
    const failIfBoth = () => { if (!settled && ghFailed && (r2Failed || !r2Started)) { settled = true; clearTimeout(timer); reject(new Error('GitHub i R2 selhaly')); } };
    const startR2 = () => {
      if (r2Started || settled) return;
      r2Started = true;
      fetchR2Media(mUrl, range, acR2.signal).then((r) => finish(r, 'r2')).catch(() => { r2Failed = true; failIfBoth(); });
    };
    ghLeg(acGh.signal).then((r) => finish(r, 'gh')).catch(() => { ghFailed = true; if (!r2Started) startR2(); failIfBoth(); });
    timer = setTimeout(startR2, HEDGE_MS);
  });
}

// DOWNLOAD OFFLINE skladby z GitHubu se zálohou na R2. Ukládá se vždy pod GitHub adresou.
// Skladby, které má přehrávač právě načtené (hlásí je stránka před stahováním). Prohlížeč si u načtené skladby
// pamatuje, z jakého serveru ji přehrává; kdyby se jí pod rukama uložila offline kopie z DRUHÉHO serveru,
// přehrávání by se v půlce zastavilo. Taková skladba se proto smí uložit jen ze stejného zdroje, ze kterého hraje.
let inUseUrls = new Set();

async function downloadWithFailover(cache, request, mUrl) {
  const lock = inUseUrls.has(request.url) ? (servedBy.get(request.url) || '') : '';
  const viaR2 = async () => {
    if (lock === 'gh') throw new Error('track is playing from GitHub');
    const resp = await fetch(mUrl, { mode: 'cors', credentials: 'omit' });
    if (resp.status !== 200) throw new Error('R2 HTTP ' + resp.status);
    await cache.put(request.url, resp.clone());
    markServed(request.url, 'r2');
    return resp;
  };
  const viaGh = async () => {
    if (lock === 'r2') throw new Error('track is playing from R2');
    const ac = new AbortController();
    // 40 s na to, aby GitHub vůbec začal odpovídat; pak na dotažení celé skladby (pomalé připojení) až 3 minuty.
    let t = setTimeout(() => ac.abort(), GH_DOWNLOAD_DEADLINE_MS);
    try {
      const clean = new Request(request.url, { method: 'GET', mode: request.mode, credentials: request.credentials, redirect: 'follow' });
      const resp = await fetch(clean, { signal: ac.signal });
      clearTimeout(t);
      t = setTimeout(() => ac.abort(), 180000);
      if (resp.type !== 'opaque' && resp.status !== 200) return resp; // čitelná chyba se neukládá
      await cache.put(request.url, resp.clone());
      markServed(request.url, 'gh');
      return resp;
    } finally { clearTimeout(t); }
  };
  if (!r2Allowed()) return viaGh();
  if (r2First()) {
    try { const r = await viaR2(); broadcastMirror('r2'); return r; } catch (e) { /* GitHub */ }
    return viaGh();
  }
  try {
    return await viaGh();
  } catch (e) {
    const r = await viaR2(); // GitHub selhal / vypršel limit -> R2 (když selže i to, chyba jde výš)
    broadcastMirror('r2');
    return r;
  }
}

// Zprávy z playeru (SETUP přepínač, hlášení zadrhnutí, test R2).
self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (!d || typeof d.type !== 'string' || d.type.indexOf('MIRROR_') !== 0) return;
  if (d.type === 'MIRROR_INUSE') { // hned (bez čekání), aby to platilo dřív, než dorazí požadavek na stažení
    inUseUrls = new Set((Array.isArray(d.urls) ? d.urls : []).filter((u) => typeof u === 'string').slice(0, 8));
    return;
  }
  event.waitUntil((async () => {
    await loadMirrorState();
    if (d.type === 'MIRROR_MODE') {
      if (d.mode === 'auto' || d.mode === 'github' || d.mode === 'r2') {
        mirrorMode = d.mode;
        if (d.mode === 'auto') { mirrorUntil = 0; ghPreferredUntil = 0; }
        await saveMirrorState();
      }
      broadcastMirror('');
    } else if (d.type === 'MIRROR_FAIL') {
      const now = Date.now();
      const known = typeof d.url === 'string' ? servedBy.get(d.url) : '';
      if (known === 'r2') d.from = 'r2'; else if (known === 'gh') d.from = 'github';
      if (d.from === 'r2') { ghPreferredUntil = now + BREAKER_MS; mirrorUntil = 0; }
      else { mirrorUntil = now + BREAKER_MS; ghPreferredUntil = 0; }
      await saveMirrorState();
      broadcastMirror('');
    } else if (d.type === 'MIRROR_STATUS') {
      if (event.source) event.source.postMessage({ type: 'MIRROR_STATE', mode: mirrorMode, r2First: r2First(), served: '', until: mirrorUntil, configured: !!R2_BASE });
    } else if (d.type === 'MIRROR_TEST') {
      const report = await testMirror(typeof d.file === 'string' ? d.file : '');
      if (event.source) event.source.postMessage({ type: 'MIRROR_TEST_RESULT', report });
    } else if (d.type === 'MIRROR_CHECK') {
      const results = await checkAllOnMirror(Array.isArray(d.urls) ? d.urls : [], event.source);
      if (event.source) event.source.postMessage({ type: 'MIRROR_CHECK_RESULT', configured: !!R2_BASE, results });
    }
  })());
});

// ADMIN SEKCE: ověří, že KAŽDÁ skladba z GitHubu leží i na R2 (stejné mapování jako skutečná záloha).
// Jen dotaz HEAD (nic se nestahuje), 6 souběžně. Vrací pro každou adresu stav HTTP a velikost.
async function checkAllOnMirror(urls, client) {
  const list = urls.filter((u) => typeof u === 'string').slice(0, 2000);
  const out = new Array(list.length);
  let next = 0, done = 0, lastProgress = 0;
  const one = async (i) => {
    const url = list[i];
    const mUrl = mirrorUrlFor(url);
    if (!mUrl) { out[i] = { url, r2: '', status: -1 }; return; }
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await fetch(mUrl, { method: 'HEAD', mode: 'cors', credentials: 'omit', cache: 'no-store', signal: ac.signal });
      out[i] = { url, r2: mUrl, status: r.status, size: Number(r.headers.get('content-length') || 0), type: r.headers.get('content-type') || '' };
    } catch (e) {
      out[i] = { url, r2: mUrl, status: 0, err: (e && e.name === 'AbortError') ? 'timeout' : 'network' };
    } finally { clearTimeout(t); }
  };
  const worker = async () => {
    while (next < list.length) {
      const i = next++;
      await one(i);
      done++;
      const now = Date.now();
      if (client && (now - lastProgress > 300 || done === list.length)) {
        lastProgress = now;
        try { client.postMessage({ type: 'MIRROR_CHECK_PROGRESS', done, total: list.length }); } catch (e) { /* ignore */ }
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
  return out;
}

async function testMirror(file) {
  const rep = { configured: !!R2_BASE, base: R2_BASE + R2_FOLDER, file: file };
  if (!R2_BASE) return rep;
  const safe = /^[A-Za-z0-9_.%-]+\.mp3$/.test(file) ? file : '';
  if (!safe) { rep.error = 'bad file'; return rep; }
  const mUrl = R2_BASE + R2_FOLDER + safe;
  const timed = async (fn) => { const t0 = Date.now(); try { const v = await fn(); return { ok: true, ms: Date.now() - t0, v }; } catch (e) { return { ok: false, ms: Date.now() - t0, err: String(e && e.message || e) }; } };
  // R2 s CORS a Range (to, co skutečně používá přehrávání a stahování)
  const c = await timed(async () => {
    const r = await fetch(mUrl, { mode: 'cors', credentials: 'omit', headers: { Range: 'bytes=0-1023' } });
    const info = { status: r.status, type: r.headers.get('content-type') || '', range: r.headers.get('content-range') || '', len: r.headers.get('content-length') || '' };
    try { if (r.body) r.body.cancel(); } catch (e) { /* ignore */ }
    return info;
  });
  rep.cors = c;
  if (!c.ok) {
    const n = await timed(async () => { const r = await fetch(new Request(mUrl, { mode: 'no-cors', credentials: 'omit' })); try { if (r.body) r.body.cancel(); } catch (e) { /* ignore */ } return r.type; });
    rep.reachable = n; // soubor je k dosažení, ale bez CORS
  }
  // GitHub (jen dosažitelnost, stav HTTP nejde přečíst)
  const ac = new AbortController();
  const tm = setTimeout(() => ac.abort(), 8000);
  rep.github = await timed(async () => { const r = await fetch(new Request(GITHUB_AUDIO_PREFIX + safe, { mode: 'no-cors' }), { signal: ac.signal }); try { if (r.body) r.body.cancel(); } catch (e) { /* ignore */ } return r.type; });
  clearTimeout(tm);
  return rep;
}

function offlineAudioResponse() {
  return new Response('Offline - this track is not cached.', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain' }
  });
}

// Z celé (čitelné) odpovědi vyrobí odpověď na Range požadavek: 206 s danou
// částí souboru. Bez Range hlavičky vrátí odpověď beze změny.
async function rangeResponse(request, response) {
  const range = request.headers.get('range');
  const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!m || (m[1] === '' && m[2] === '')) return response;
  const blob = await response.blob();
  const size = blob.size;
  let start;
  let end;
  if (m[1] === '') {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers: { 'Content-Range': 'bytes */' + size } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function handleAudioRequest(event) {
  const request = event.request;
  const url = new URL(request.url);
  const cache = await caches.open(AUDIO_CACHE_NAME);

  // v47: adresa téhož souboru na R2 (prázdná, pokud to není skladba z GitHub Releases nebo je záloha vypnutá).
  const mUrl = mirrorUrlFor(request.url);
  if (mUrl) await loadMirrorState();

  // Always match by plain URL, ignoring any Range header on the incoming request,
  // so we always find (and return) the full cached file if we have it.
  const cached = (await cache.match(request.url)) || (mUrl ? await cache.match(mUrl) : undefined);

  // Požadavek přímo od přehrávače (<audio>), ne stažení tlačítkem DOWNLOAD OFFLINE.
  const isMedia = request.destination === 'audio' || request.destination === 'video' || request.headers.has('range');

  // Čitelná uložená kopie (server s CORS) - rovnou z cache, i s částmi souboru (206).
  if (cached && cached.type !== 'opaque') {
    return rangeResponse(request, cached);
  }

  // Stažení MP3 do zařízení (odemčená skladba za XP): stránka chce soubor PŘEČÍST (mode 'cors').
  // GitHub to nikdy nedovolí (nemá CORS) a ani "opaque" kopie z cache se přečíst nedá - proto rovnou R2.
  // Když R2 nejde nebo je záloha vypnutá (režim GITHUB), vrátí se chyba a stránka jako poslední záchranu otevře odkaz na GitHub.
  if (mUrl && request.mode === 'cors') {
    if (!r2Allowed()) return offlineAudioResponse();
    try {
      const resp = await fetch(mUrl, { mode: 'cors', credentials: 'omit' });
      if (resp.status !== 200) return offlineAudioResponse();
      // Do offline úložiště se tady NIC neukládá. Prohlížeč si u skladby pamatuje, odkud ji přehrává, a kdyby se
      // uložená kopie během poslechu (nebo po něm) vyměnila za kopii z jiného serveru, přehrávání by se v půlce
      // zastavilo s chybou. Uloženou kopii smí měnit jen DOWNLOAD OFFLINE.
      return resp;
    } catch (err) {
      return offlineAudioResponse();
    }
  }

  // Safari / iPhone: online přímo ze sítě s původní Range hlavičkou, cache jen offline.
  if (IS_APPLE_WEBKIT && isMedia) {
    try {
      return mUrl ? await fetchMediaWithFailover(request, mUrl) : await fetch(request);
    } catch (err) {
      return cached || offlineAudioResponse();
    }
  }

  if (cached) {
    return cached;
  }

  // v47: skladba z GitHubu se zálohou na R2 (přehrávání i DOWNLOAD OFFLINE).
  if (mUrl) {
    try {
      return isMedia ? await fetchMediaWithFailover(request, mUrl) : await downloadWithFailover(cache, request, mUrl);
    } catch (err) {
      return offlineAudioResponse();
    }
  }

  // Běžné přehrávání z CORS serveru (R2): rovnou ze sítě s původní Range hlavičkou (přetáčení,
  // postupné načítání), nic se neukládá - offline cache plní jen DOWNLOAD OFFLINE.
  if (isMedia && url.origin !== self.location.origin && CORS_AUDIO_HOSTS.includes(url.hostname)) {
    try {
      return await fetch(request);
    } catch (err) {
      return offlineAudioResponse();
    }
  }

  try {
    const corsHost = url.origin === self.location.origin || CORS_AUDIO_HOSTS.includes(url.hostname);
    // Build a clean request (no Range header -> the whole file). GitHub MP3s have
    // no CORS headers, so they are fetched in the same "no-cors" mode the <audio>
    // element uses; servers from CORS_AUDIO_HOSTS are fetched readable ("cors").
    const cleanRequest = new Request(request.url, {
      method: 'GET',
      mode: corsHost ? 'cors' : request.mode,
      credentials: corsHost ? 'same-origin' : request.credentials,
      redirect: 'follow'
    });

    const networkResponse = await fetch(cleanRequest);

    // U čitelné odpovědi se uloží jen opravdu v pořádku stažený soubor (ne 404
    // ani přihlašovací stránka hotelové wifi). U "opaque" odpovědi z GitHubu
    // stav vidět není, ta se ukládá jako dřív.
    const readable = networkResponse.type !== 'opaque';
    if (readable && networkResponse.status !== 200) {
      return networkResponse;
    }

    // Běžné přehrávání skladby z cizího serveru (GitHub): přehrávač dostane odpověď
    // jako dřív, ale nic se neukládá - záznam v cache smí vzniknout jen ze stažení
    // tlačítkem DOWNLOAD OFFLINE (níže), které počká na celé uložení.
    if (isMedia && !corsHost) {
      return networkResponse;
    }

    const putDone = cache.put(request.url, networkResponse.clone()).catch((err) => {
      console.log('[SW] Could not cache audio:', err);
    });

    if (isMedia) {
      // Přehrávač dostane odpověď hned a hraje, jakmile dorazí první data;
      // uložení celé skladby do cache doběhne na pozadí. (Dřív se čekalo na
      // stažení CELÉ skladby, takže na pomalém mobilním připojení trvalo
      // i desítky sekund, než se hudba vůbec rozehrála.)
      try { event.waitUntil(putDone); } catch (e) { /* ignore */ }
      return networkResponse;
    }

    // DOWNLOAD OFFLINE (fetch z appky): odpověď až ve chvíli, kdy je skladba
    // opravdu celá uložená - "✓ OFFLINE" tak vždy odpovídá realitě.
    await putDone;
    return networkResponse;
  } catch (err) {
    return offlineAudioResponse();
  }
}

// ==========================================
// Kliknutí na lokální notifikaci (připomínky) - zavře notifikaci a přepne
// na už otevřenou appku, nebo ji otevře, pokud zrovna neběží.
// ==========================================
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  // Notifikace posílá player (připomínky, komunitní chat) - přepnout na okno
  // s playerem. Jiné otevřené stránky webu (TRIP COST, Deník vozidla…) se
  // přeskočí; když player otevřený není, otevře se.
  const target = (event.notification.data && event.notification.data.url) || './player.html';
  const targetPath = new URL(target, self.location.href).pathname;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((allClients) => {
      const match = allClients.find((c) => new URL(c.url).pathname === targetPath);
      if (match) {
        return match.focus();
      }
      return self.clients.openWindow(target);
    })
  );
});

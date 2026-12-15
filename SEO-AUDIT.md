# SEO audit frontendu test.ulidmanu.cz

14. 12. 2026 · [Testovací web](https://test.ulidmanu.cz/) · 14 obsahových stránek, dvě alternativní adresy, GDPR, neplatná URL, robots.txt a sitemap.xml

## Výsledky lokálních úprav

Frontend je na větvi `version_2.0`, backend na `dev`. Změny nebyly publikovány. Původní audit pod touto částí popisuje stav před úpravami.

- Produkční sestavení generuje HTML, metadata a sitemapu pro 14 veřejných URL. Kontrola při sestavení ověřuje mimo jiné jedinečné titulky a popisy, H1, kanonické adresy, strukturovaná data, shodu s routerem a dostupnost pevných i záložních obrázků.
- Logo penzionu, ikony webu, načítací logo, logo kraje a grafika poukazů zůstávají ve frontendu. U fotografií má přednost administrace. Prázdné sekce a alba dočasně používají původní snímky podle `src/utils/legacyImages.json`. U balíčků se doplňují jednotlivé chybějící pozice.
- Lokální Chrome s dočasným Django backendem a českými daty ověřil všech 14 stránek při šířce 371 CSS px. Každá měla jeden H1 a jednu canonical. Žádná nepřetékala do šířky. Mobilní Lighthouse na úvodu naměřil přístupnost 100, doporučené postupy 100 a SEO 69. Jediným neúspěšným SEO testem je záměrný noindex lokálního prostředí. Produkční skóre zatím změřeno nebylo.
- Nginx v izolovaném kontejneru vrátil 200 pro 14 veřejných cest, 404 pro neplatnou adresu a 301 pro devět původních stránek i dva aliasy. Testovací doména obdržela X-Robots-Tag noindex, www.ulidmanu.cz nikoli.
- Backend prošel 168 testy. Do prázdné dočasné databáze se importovalo 101 obrázků se 118 přiřazeními do 30 pozic. Opakování nepřidalo duplicity. Všech 11 použitých adres náhledů pro sdílení vrátilo 1200 × 630 px. U prvních tří obrázků balíčků mají karty celkem přibližně 519 kB oproti 18 MB originálů. V prohlížeči byl ověřen detail galerie a náhledy široké nejvýše 360 px.

### Pořadí nasazení na test a následně produkci

1. **Nejdřív nasadit backend.** Zajistit trvalé a zapisovatelné MEDIA_ROOT. Na veřejné doméně musí proxy předávat cesty /editorial_system/ do Django a /media/ na úložiště. U nastavené úvodní fotky ověřit /editorial_system/image/hero/share/. Samotný kontejner frontendu tyto cesty neobsluhuje.
2. **Volitelně importovat původní fotografie.** Test při auditu obsahoval sedm přiřazení pro pokoje a místa v okolí. Uživatel může fotografie doplnit postupně v administraci. Sestavení zahrnuje optimalizované zálohy i bez importu. Pro hromadné převzetí původních snímků nejdřív zkontrolovat seznam zdrojů následujícím příkazem.

```sh
python manage.py import_site_images ../frontent/public
```

Po kontrole zdroje, databáze a zálohy zapíše následující příkaz pouze chybějící pozice. Už obsazené pozice přeskočí včetně částečně naplněných alb.

```sh
python manage.py import_site_images ../frontent/public --apply
```

3. **Zkontrolovat obsah.** Ověřit správné snímky v jednotlivých pozicích podle backend/editorial_system/photo/site_images.json. V CMS doplnit konkrétní alternativní texty k obsahovým fotografiím. Pokud je nastavená hodnota GOOGLE_MAPS_PLACE_URL, může web zobrazit aktuální hodnocení. Jinak zůstane odkaz na recenze.
4. **Sestavit frontend.** Při sestavení nastavit SEO_CMS_URL na absolutní adresu dostupného veřejného CMS, například https://test.ulidmanu.cz na testu. VITE_API_URL řídí klientské API. Při prázdném nastavení v produkčním buildu se použije stejná doména. Pokud SEO_CMS_URL chybí, generátor využije absolutní VITE_API_URL, případně vygeneruje jen základní texty. Generátor čte vybrané veřejné české texty. Změny v CMS se v předgenerovaném HTML projeví po dalším sestavení. Pokud při sestavení chybí náhled z backendu pro sdílení, použije se místní JPEG 1200 × 630 px až do dalšího sestavení. Fotografie na stránkách, ceny a dostupnost zůstávají dynamické.

```sh
npm ci
npm run build
npm run check:seo
```

5. **Přepnout až po kontrole testu.** Použít celé dist včetně _pages a projektový nginx.conf. Proxy musí zachovat veřejný Host. Při interním názvu dostane i produkce noindex. Hlavní varianta je https://www.ulidmanu.cz. Na vstupní proxy sjednotit HTTPS a www. Ověřit stavové kódy a přesměrování z tabulky níže, včetně původních adres .php a .html.
6. **Po spuštění** změřit reálné Core Web Vitals a zkontrolovat Search Console. Další jazykové adresy a hreflang zatím nejsou publikovány. Část šablon včetně formuláře poukazů je pouze česká. Překlady je třeba ověřit po celých stránkách.

## Výchozí stav na testu před změnami

**První krok je oddělit test od produkce.** Test je veřejně dostupný, povoluje indexaci a jako kanonické označuje vlastní testovací adresy. Pokud má sloužit jen k náhledu, omezit přístup nebo nastavit na testovacím hostiteli HTTP hlavičku X-Robots-Tag s hodnotou noindex. Ověřit, že se pravidlo nepřenese na produkci. Z veřejných odpovědí nelze zjistit, zda Google test už zaindexoval.

**Co funguje** — všech 14 obsahových URL vrací přímo 200, úvod odkazuje na všech 13 dalších stránek. Po vykreslení mají všechny canonical, 12 má jeden H1 a 12 má vlastní kombinaci titulku a popisu. Na čtyřech stránkách se generují strukturovaná data. Ubytování má vlastní obsah a rezervace je vícekroková.

## 1. Rozsah a důkazy

Výsledky níže vycházejí z přímých HTTPS požadavků a vykreslení v Chrome. Test načítá index-Cr7Vkmpk.js. Původně otevřená větev main na revizi 6e63f00 generuje jiný frontend s index-Xk6gB_kT.js. Rozdíly zahrnují router, SEO komponentu, obsah i rezervace. Pro orientaci v kódu používám aktuálně otevřenou větev version_2.0 na revizi 0d017aa, jejíž směrování a SEO nastavení odpovídají pozorovanému chování. Přesná nasazená revize není potvrzena. Před implementací ověřit zdroj nasazení. Níže popsané nálezy odpovídají stavu před lokální úpravou.

### P0 · Indexace prostředí

- Všech 14 obsahových stránek má po vykreslení index, follow a canonical na test.ulidmanu.cz. Ani výchozí HTML úvodu, ani jeho HTTP hlavičky indexaci neomezují. [robots.txt](https://test.ulidmanu.cz/robots.txt) povoluje veřejný obsah a odkazuje na sitemapu www.ulidmanu.cz. [Testovací sitemap.xml](https://test.ulidmanu.cz/sitemap.xml) má deset adres na www.
- V src/components/Seo.jsx se canonical, og:url i URL ve strukturovaných datech skládají z window.location.origin. Na produkci vynutit jednu preferovanou doménu s HTTPS. Testovací noindex nastavit podle hostitele. Samotné blokování v robots.txt může robotům bránit v přečtení noindex.
- Na /gdpr se až po JS objeví noindex, follow, přitom robots.txt tuto cestu blokuje. Je-li cílem vyřazení veřejné stránky z výsledků, umožnit načtení a poslat noindex už s odpovědí. Soukromé stránky chránit přihlášením.

### P1 · Chybné adresy a přesměrování

| Adresa | HTTP | Po JavaScriptu | Doporučení |
|---|---|---|---|
| /neexistuje-seo-test | 200 | Výchozí chyba React Routeru „Unexpected Application Error! 404 Not Found“, index, follow | Vrátit 404 na serveru, zobrazit českou stránku s odkazy na úvod a kontakt. |
| /pokoje | 200 | Přechod na /ubytovani | Přímé 301 na /ubytovani a vyřadit /pokoje ze sitemapy. |
| /o-nas | 200 | Přechod na / | Přímé 301 na /. |

V src/App.jsx řeší alternativní cesty Navigate. Na serveru odlišit známé trasy od neexistujících. Otestovat i koncové lomítko a přímé otevření po obnovení. Rozdíl mezi stavem serveru a zobrazeným obsahem vytváří riziko [soft 404](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

### P1 · Sitemap a obsah před spuštěním JS

- Všechny testované HTML dokumenty včetně chybné cesty mají shodný obsah o 1 803 bajtech. Před JS dostane klient prázdný root, obecný title a description úvodu, relativní og:image a žádný canonical. Po načtení je src/components/Seo.jsx aktualizuje v useEffect. Vyhledávače schopné vykreslit JS mohou obsah přečíst. Náhledy sdílených odkazů mohou zůstat stejné pro celý web.
- Při sestavení nebo na serveru vykreslit pro každou veřejnou URL minimálně unikátní head, hlavní text, H1 a skutečné odkazy. U obsahu z CMS obnovovat HTML po publikaci změn. Dostupnost pokojů a výběr termínu mohou zůstat interaktivní. U cen zajistit invalidaci cache.
- V public/sitemap.xml je devět finálních obsahových cest a jeden alias. Chybí /sal, /oslavy, /ostatni, /okoli a /poukazy. Pokud mají být všechny veřejné na produkci, výsledkem má být 14 unikátních adres. Generovat sitemapu a SEO metadata ze stejného seznamu. Na www.ulidmanu.cz/sitemap.xml při kontrole původního webu přišla 404. Při spuštění ověřit XML i na skutečné produkční adrese.

## 2. Kontrola všech obsahových stránek

Počty nadpisů jsou z DOM po vykreslení při úzké šířce. Sloupec XML vyjadřuje přítomnost cesty v sitemapě. Všechny uvedené cesty vrátily HTTP 200. Návrhy titulků vycházejí z obsahu a lokality, bez dat o hledanosti.

| Cesta | H1 / H2 | XML | Doporučený title | Nejdůležitější obsahová změna |
|---|---|---|---|---|
| / | 1 / 0 | ano | Penzion U Lidmanů – Machovská Lhota na Broumovsku | Zachovat odkazy na služby, doplnit H2 pro příběh a okolí. |
| /ubytovani | 1 / 2 | ano | Ubytování na Broumovsku se snídaní – U Lidmanů | Sjednotit „Pensionu“ s názvem značky. Přidat odkazy na ceny a termíny přímo k pokojům. |
| /restaurace | 1 / 1 | ano | Restaurace U Lidmanů v Machově – otevírací doba | Oddělit hodiny pro hosty a veřejnost, propojit s kontaktem a sálem. |
| /sal | 1 / 4 | ne | Pronájem sálu v Machovské Lhotě – U Lidmanů | Vysvětlit kapacitu podle uspořádání a odkázat na typy akcí. |
| /svatby | 1 / 1 | ano | Svatby na Broumovsku – Penzion U Lidmanů | H1 „Sál v horách“ zpřesnit na „Svatba v Machovské Lhotě“. Přidat cestu k fotkám a noclehu. |
| /oslavy | 1 / 1 | ne | Rodinné oslavy a hostiny v Machově – U Lidmanů | Ukázat varianty oslav, výběr prostoru a občerstvení. |
| /ostatni | 1 / 1 | ne | Firemní akce a školení na Broumovsku – U Lidmanů | Odlišit od rodinných oslav vybavením, programem a ubytováním. |
| /pobytove_balicky | 1 / 0 | ano | Pobytové balíčky na Broumovsku – U Lidmanů | U tří názvů zobrazit délku, období, cenu a služby před otevřením detailu. |
| /cenik | 1 / 3 | ano | Ceník ubytování a příplatků – U Lidmanů | Viditelný rok 2026 aktualizovat společně s cenami. Odkaz na rezervaci zachovat. |
| /rezervace | 0 / 0 | ano | Rezervace ubytování – Penzion U Lidmanů | Přidat stálý H1 nad kroky, aktuální krok označit H2. Nevkládat osobní údaje do URL. |
| /galerie | 1 / 0 | ano | Fotogalerie pokojů, restaurace a svateb – U Lidmanů | Kategorie označit H2, doplnit popisky a odkazy na odpovídající služby. |
| /kontakt | 2 / 0 | ano | Kontakt a cesta do penzionu U Lidmanů – Machov | Ponechat H1 Kontakt, „Pošlete zprávu“ změnit na H2. |
| /okoli | 1 / 0 | ne | Tipy na výlety z Machovské Lhoty – Broumovsko | Zkontrolovat text pageTitle a položku Artamon v DOM. U tipů uvést vzdálenost, náročnost a trasu. |
| /poukazy | 1 / 2 | ne | Dárkové poukazy na pobyt – Penzion U Lidmanů | Uvést platnost, způsob předání a uplatnění před formulářem. |

### P1 · Dvě stránky přebírají metadata úvodu

V src/seo/siteSeo.js chybějí záznamy pro následující cesty. Na testu se u obou potvrdil stejný title i začátek description jako na úvodu. Při použití titleTemplate uložit jen část před názvem značky, aby se značka neopakovala.

- **[Okolí](https://test.ulidmanu.cz/okoli)** — „Plánujete výlet z Machovské Lhoty? Vyberte si cíle v okolí penzionu U Lidmanů a objevte Broumovské stěny i polské Stolové hory.“
- **[Poukazy](https://test.ulidmanu.cz/poukazy)** — „Darujte pobyt v penzionu U Lidmanů na Broumovsku. Vyberte hodnotu dárkového poukazu a zadejte údaje pro jeho vystavení.“

### P1 · Interní odkazy a lokální vyhledávání

Na úvodu je v main pět odkazů na rezervaci, kontakt, ubytování, restauraci a svatby. U ubytování, restaurace, galerie, balíčků, okolí a poukazů jsem v main nenašel interní a[href]. Tlačítka mohou fungovat i bez odkazu. Pro přesuny mezi stránkami použít Link s cílovou adresou a pro interakci v rámci stránky ponechat tlačítka. Prioritní cesta je pokoj → ceník → rezervace. U pobytů předvyplnit balíček.

JSON-LD je přítomné na úvodu (LodgingBusiness), v restauraci (Restaurant), na svatbách (EventVenue) a kontaktu (Organization). Na úvodu je adresa Machovská Lhota 40, 549 31 Machov, telefon +420 604 341 863 i souřadnice. Sjednotit údaje s firemními profily a propojit entity stabilními @id. Po nasazení zkontrolovat absolutní URL a fotografie, sezónní hodiny i shodu s viditelným obsahem. Pro sdílení přidat reprezentativní fotografii služby místo společného loga. Ověřit v Schema Markup Validator a Google Rich Results Test.

### P2 · Cizojazyčné stránky

Referenční kód v App.jsx a src/locales/index.js ukládá jazyk a mění lang. SEO komponenta reaguje na cestu, nikoli jazyk. Na úvodu nebyly odkazy hreflang. Pokud mají být překlady vyhledatelné, zavést stabilní adresy např. /pl/ubytovani, /de/ubytovani a /en/ubytovani, překládat i metadata, generovat vlastní canonical a vzájemné [hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions). Zveřejnit jen úplné překlady. Zkontrolovat přímé načtení v čistém prohlížeči.

## 3. Mobil, výkon a přístupnost

Mobilní Lighthouse pro úvod test.ulidmanu.cz — **SEO 100/100, přístupnost 87/100, doporučené postupy 100/100**. Automatický audit úvodu nepokrývá úplnost sitemapy ani chybové adresy.

- Tlačítko v mobilní liště bez přístupného názvu opatřit lokalizovaným aria-label podle funkce. Lighthouse také označil přeskočení úrovně nadpisu na H6. V MUI oddělit vzhled variant od významu component.
- Při kontrole v rámu širokém 371 CSS px žádná ze 14 stránek nepřesáhla šířku dokumentu. U načtených img v kontrolovaném stavu nechyběl atribut alt. To neověřuje kvalitu popisů, fotografie na pozadí ani otevřené dialogy.
- Na úvodu měl hlavní JS v Resource Timing encodedBodySize 706 914 B, fotografie opona.webp 352 998 B a 022_HZ6_3836_Penzion_U_Lidmanu.webp 253 628 B. Změřit podíl knihoven a editoru ve vstupním balíku. Trasy už v referenčním kódu používají lazy importy. Prověřit, co se načítá i anonymnímu hostovi. Pro fotky používat srcset, sizes a pevný poměr stran. Hlavní snímek načíst včas a níže umístěné snímky odložit.
- Laboratorní CLS úvodu vyšlo 0. Použitý režim nevydal skóre výkonu. Chybí terénní LCP, INP a CLS. Po spuštění vyhodnotit [Core Web Vitals](https://web.dev/articles/vitals) na 75. percentilu zvlášť pro mobil a desktop. Cíle jsou LCP do 2,5 s, INP do 200 ms a CLS do 0,1. Zvlášť měřit výběr termínu, galerii a načtení pokojů.

## 4. Přechod na produkci a ověření oprav

Na www.ulidmanu.cz odpovědělo devět původních stránek ze stávající navigace stavem 200. Při změně adres nastavit přímá serverová přesměrování 301. Následující tabulka je návrh pro budoucí nasazení.

| Původní adresa | Cíl |
|---|---|
| /index.html | / |
| /kontakt.php | /kontakt |
| /restaurace.html | /restaurace |
| /ubytovani.html | /ubytovani |
| /svatby.html | /svatby |
| /pobytoveBalicka.html | /pobytove_balicky |
| /cenik.html | /cenik |
| /galerie.html | /galerie |
| /rezervace.php | /rezervace |

1. **Nyní** — oddělit indexaci testu a produkce. Potvrdit nasazovanou větev. Na testu zkontrolovat hlavičku i po nasazení další verze.
2. **Před spuštěním** — doplnit seznam starých URL z logů a Search Console. Ověřit všech 14 cílů, dvě alternativní cesty, náhodnou neplatnou URL a staré adresy. Každý změněný odkaz má vést jedním skokem na odpovídající 200. Zkontrolovat 14 unikátních titulků, popisů a canonical v HTML i DOM, českou 404 a sitemapu bez přesměrování.
3. **V den spuštění** — zkontrolovat absenci testovacího noindex na produkci, načíst produkční sitemapu, odeslat do Search Console a provést živý test úvodu, ubytování, okolí a poukazů. Ověřit, že nikde nezůstaly odkazy na test.
4. **Za 7 a 28 dní** — porovnat indexaci, 404, prokliky, CTR, vstupní stránky a dokončené rezervace se stavem před migrací i se stejným obdobím minulého roku. Oddělit značkové dotazy od obecných. Měřit zahájení a potvrzení rezervace samostatně, bez osobních údajů.

**Limity** — bez přístupu do Search Console, analytiky a serverových logů nelze určit skutečnou indexaci, hledanost, pozice ani dopad na tržby. Test neobsahoval odeslání formulářů, platby ani změny na serveru.

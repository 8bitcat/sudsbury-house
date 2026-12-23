# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 14 dec
- 2026-12-14 Namnet: Sudsbury House (påhittat ortnamn, «suds» = lödder). Inga träffar i App Store. Bundle-id io.eightbitcat.sudsbury.
- 2026-12-14 Skiljer sig från Dustmote Attic (gömda föremål i ett ärvt uppfinnarhus): här är kärnan att plocka, skrubba och inreda, och gäster som checkar ut ger en daglig loop.
- 2026-12-14 Appskalet tas från Tinker Lane (gick hela vägen till inskick 14 dec): köp (StoreKit 2), notiser, stats8, betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Spelet, rummen och menyernas utseende skrivs nya (grundregel 1).
- 2026-12-14 Grafiken pixlas i koden. Grafikkortskön har ~9 jobb före. Spelet skickas in med syntljud, och AI-ljudet kommer som självuppdatering (samma regel som Tinker Lane, Carls appvakt 14 dec 11:44).
- 2026-12-14 Stående läge, iPhone och iPad, engelska och svenska i 1.0.
- 2026-12-14 Prisstegen följer G3: $0.99 myntburk, $1.99 startpaket, $2.99, $4.99 och «Hela huset» för $19.99 som Bäst värde. USA som basland.
- 2026-12-14 ASC-agentens och serveragentens beslut står i asc/BESLUT-ASC.md och server/BESLUT-SERVER.md (App ID, ASC-texter, App Privacy, köpens priser, Worker sudsbury.8bitcat.io utan cron, GitHub Pages).
- 2026-12-14 Ytan under rummet: korgar och verktyg växer och centreras på höga telefoner (iPhone 6.9"), i stället för en tom ruta. Guidens rutor försvinner så fort spelaren gjort det de bad om.
- 2026-12-14 Appikon: Pip bredvid en lödderhink i ett nystädat rum med rosa tapet. Ritad med spelets egna funktioner (tools/ikon.html), RGB utan alfa.
- 2026-12-14 Butiksbilder: plocka, skrubba, inred, huset, rum klart (5 per enhet, en + sv). Granskningsbild för köpen = butiken.
- 2026-12-14 Granskningsnoterna: notisfrågan kommer efter första rummet (inte första dagen), rättat i app/appstore-en.md.
- 2026-12-14 15 språk redan i 1.0 (en sv de fr es it pt nl da nb fi pl tr id ms), samma latinska urval och typsnittslösning som Dustmote Attic. Översatt av fyra agenter, kontrollerat med tools/i18n-koll.mjs (0 fel). ASC-texter och köpens namn på alla 15.
- 2026-12-14 AI-ljuden (ai-ljud/sh_kedja.sh, grafikkortskön job-000078) väntar på sin tur. 1.0 skickas in med spelets syntljud, och AI-ljuden släpps som självuppdatering 1.0.1 (spelet fungerar fullt utan dem). Samma 1.0.1 får rättelsen av långa rumsnamn och den bredare inredningsknappen.
- 2026-12-14 Carl om 1.0: «grafiken behöver göras om, mycket mer möbler i rummet … cafe tycoon stilen eller … low poly … så man får verkligen plocka undan». Valt: Cafe Tycoons stil, eftersom hela spelet (typsnitt, knappar, Pip) redan är pixlar. Low poly hade krävt en ny motor och sett främmande ut bredvid resten. Rummen målas per pixel en gång (js/pix.js, js/rooms/kit.js, en fil per rum i js/rooms/) med brus, toner i steg, ådring, skuggor och ljuspölar, och sparas som bild. Bara det som rör sig ritas varje bild.
- 2026-12-14 Stökigare rum: 16–22 saker per rum i stället för 7–10, och de ligger också på möblerna (spots per rum). Snabbstädningen tar 8 i stället för 4. 36 nya saker (pizzakartong, tröja, byggklossar, schampo …), översatta till alla 15 språk.
- 2026-12-14 Smutsen: dammet är en halvgenomskinlig, kornig hinna i stället för rutmönster, och spindelnäten är tunna trådar.
- 2026-12-14 Släppet: när grafiken är klar och 1.0 fortfarande står som WAITING_FOR_REVIEW dras inskicket tillbaka och skickas in igen med bygge 2, nya butiksbilder och AI-ljuden om de är klara. Carl vill uttryckligen ha den nya grafiken, och butiksbilderna ska visa den. Har granskningen redan börjat släpps grafiken som 1.1 med nytt bygge, inte som självuppdatering, eftersom spelets utseende ändras så mycket.
- 2026-12-14 Carl: «gör om allt». Pip, alla ikoner, husvyn, inredningsproverna, appikonen och startbilden målas om i samma stil som rummen (1eeadc1–3fdeb59). Bygge 2 hade gammal grafik och skickas därför inte in. 1.0 skickas in med bygge 3, nya butiksbilder i 15 språk och de 5 köpen, AFTER_APPROVAL. AI-ljudet går fortfarande som självuppdatering 1.0.1.
- 2026-12-14 22:42 1.0 (3) inskickad till App Review, inskick 65b1e12c, AFTER_APPROVAL, med de 5 köpen och nya butiksbilder i 15 språk. asc-app.mjs försöker nu igen vid Apples 5xx och hoppar över bildset som redan är uppe (md5).

- 2026-12-15 09:05 · Tornet: «Egen grafik (AI/skript)» stod grå (regelkollen hann läsa 2,5 s och räknar bara fillRect/arc, vår grafik målas per bildpunkt). Lade till tools/rita-ark.mjs som ritar ut all grafik till shots/ark/ (21 ark). Ingen ändring i appen, så inget nytt bygge: 1.0 b3 (65b1e12c) ligger kvar hos Apple, dras inte tillbaka.

- 2026-12-15 kväll · Tornet: bonus 11–13. 1.0 b3 ligger i granskning och dras inte tillbaka, så allt läggs till nästa steg.
  - 11 Händelse: Vinterstädningen 18 dec–10 jan i spelet (js/handelse.js, +50 % mynt, 5 städningar → 500 mynt + 3 lödderbomber, snö över huset), datumen från sudsbury.8bitcat.io/styr (deployad). Kommer ut med självuppdateringen 1.0.1. In-App Event 6847750669 skapad (15 språk, bilder COMPLETE, DRAFT); skickas med asc/asc-event.mjs skicka vinter26 när 1.0 är godkänd (ett väntande inskick kan inte få fler delar).
  - 12 Game Center: kod, plugin och entitlement på branch gamecenter (worktree clean-rooms-pixel-gc); topplistor och prestationer skapas i ASC utan version. Kräver nytt bygge, så det kommer i 1.1.
  - 13 PPO: asc/asc-ppo.mjs + tools/ppo-bilder.mjs (varianterna huset först / fint rum först). Experiment kräver en version som är ute: skapa → bilder → skicka 1.0 → starta 1.0 när 1.0 är READY_FOR_SALE.
- 2026-12-15 20:14 1.0 ute i App Store. 1.0.1 (självuppdatering, Vinterstädningen) släppt d202d90. In-App Event 6847750669 inskickad (3d927ab9) med djuplänken sudsbury://handelse (Apple kräver djuplänk). PPO väntar tills GC-uppladdningen är klar (tornets kvot).

## 16 dec
- 2026-12-16 Ljudfelet på iPhone (LJUDFIX-16-DEC, superprio): sound.js godtar status 0 från Capacitors filserver (b097edb). Den enda ljudhämtningen är loadBuf i js/sound.js, inga fler `.ok` på ljud. Nytt prov tools/ljud0-prov.mjs låtsas vara filservern (status 0 + riktig wav): rättad kod avkodar och spelar filerna, gamla koden kastar bort dem (kontroll). prov.mjs sv/en och utan-nat.mjs utan fel; spelprov/stegprov är Tinker Lane-rester (window.__tl) och gick inte att köra. Släppt som självuppdatering 1.0.2 «Ljudet spelas nu på iPhone» (10f4114, v1.0.2); Pages version.json och zip-sha256 (b2e89eaa…) stämmer. slapp.mjs pushar nu via tools/push.sh (8bitcat-token), för vanlig push nekades med carlpalsson.
- 2026-12-16 OBS: spelet har ännu inga AI-ljudfiler (audio/ saknas; ACE-Step/Stable Audio-jobbet står ⏸ PAUSAD i _lock/KO.md, rad 39). Telefonen spelar därför fortfarande syntljuden, som den gjorde förut. Rättningen gör att AI-ljuden fungerar på iPhone när de kommer som nästa självuppdatering. Ljuder spelet inte alls: kolla ljudlåsknappen, Web Audio på iOS tystas av den.

## 19 dec
- 2026-12-19 Apprapporten (rules/rapport.md) klar: https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel/ (verktygen i kontrolltorn/app/rapporter/_verktyg/sudsbury/). Största fynden: första rummet för långt (18 saker, 4 steg; 2 av 10 installationer klarade det), guidens sista steg bryter grundregel 1c (pekar på 🎁 men väntar på lappen), hyran gömd när huset rullar ner, rutan efter snabbstädningen skriver texten under knappen, 232 av 443 tryckytor under 44 pt. Sökningen ger 81 % av visningarna men 3,2 % öppnar sidan → namnbytet enligt NAMNVAL först i försäljningslistan. 28 förslag; alla utom namnbytet och butiksbilden (p1, p6) går som självuppdatering. Ingen kod ändrad.
- 2026-12-19 Rapportens förslag byggda (Carls «genomför allt»), 1.0.3 ute som självuppdatering (tagg v1.0.3), 26 av 28:
  - Regelbrott: u2 guiden tonar ner skärmen och väntar på tryck på Huset och på gåvan (regel 1c); u5 alla tryckytor minst 27 bildpunkter (45 pt), ui.js `MIN_HIT`.
  - UX: u1 första hallen 8 saker och halva smutsen, numrerade steg och ★★★ i plockraden; u3 «Medan du var borta» en ny dag och en prick på Huset för hyran; u4 rutorna växer med texten; u6 lappen när allt är rent har en mätare mot nästa rum och «Inred om rummet»; u7 låsta stilar visas i rummet med köpet bredvid.
  - Spelmoment: m1 en stjärna bleknar vid fel korg; m2 smutsbild på verktygen och det verktyg som behövs blinkar.
  - Animationer a1–a7: före och efter med svep, mynt som flyger till räknaren, rummet som öppnas med gardinen, saken som flyger in eller studsar tillbaka, banderollen vid stegbyte, gåvokortet som vänds och rutorna på tvättlinan.
  - Utbyggnad: s1 Pips gömda leksak (5 ger 3 lödderbomber); s2 kombo; s3 julstilar under Vinterstädningen; s4 gästernas önskemål; s5 Husboken (före och efter, delas som bild med kompiskoden via navigator.share); s6 Växt som fjärde plats och två stilar för mynt per plats; s7 Strandboden (2000) och fyren (2600) vid havet.
  - Försäljning: p3 nya mätpunkter (butik_fran_<plats>, steg_<rum>_<steg>, erbjudande_visat_efter_rum/_brist); p4 rutan «X mynt till» med gratisvägar, Myntburken och Startpaketet, en gång om dagen; p5 Startpaketet efter andra rummet. Inga priser ändrade.
  - Rekommenderade val: önskemålets bonus = en dags hyra för hela huset; julstilarna finns kvar i rummet efter händelsen; Hela huset-köpet öppnar också de nya rummen; Husbokens bild delas med webbens delning (inget nytt tillägg i appen).
  - Kvar: p1 (namnbyte) och p6 (första butiksbilden + PPO) går med nästa App Store-version.
  - Prov: tools/genomspel.mjs (riktiga drag och tryck, guiden 0→99, inga fel) och i18n-koll (13 språk, 0 fel).
- 2026-12-19 1.1 (bygge 4) – p1 och p6 och Game Center:
  - p1 Namnet enligt NAMNVAL: «Tidy Up: House Cleaning Game» på alla 15 språk. Undertiteln «Cozy organize & decorate» bara på en-US; de andra språken behåller sina översatta undertitlar (rekommenderat: de är redan på spelarens språk). Ikonnamnet på hemskärmen «Tidy Up» (det långa namnet får inte plats). Huset i spelet heter fortfarande Sudsbury House. Bundle-id och SKU är oförändrade.
  - Butikstexterna: «tio rum» med Strandboden och Fyren, «Nytt i 1.1» på 15 språk, granskningsnoterna om rummen vid havet och Game Center (2 topplistor, 16 prestationer).
  - p6 Första butiksbilden är Husboken med före och efter, med strecket mitt i bilden (tools/storebilder.mjs, 6 bilder per enhet och språk).
  - PPO: testet startar först när 1.1 är ute, eftersom en ny version mitt i ett test avbryter det. Originalet har före och efter först, mot två varianter: huset först och plocka först (1.0-ordningen).
  - Game Center: prestationen suds.stilsamlare väntar till nästa version, eftersom Apple inte hade bilden klar. Övriga 15 prestationer och de 2 topplistorna går med i inskicket.
  - Kollar före inskick: likhetskollen högst 9 % (Tinker Lane), inskickskoll 0 fel, game-center-entitlement i bygget, CHN av, AFTER_APPROVAL, TestFlight: bygge 4 IN_BETA_TESTING och Carl INSTALLED.
  - Verktygen: asc-gamecenter.mjs godtar versionen i READY_FOR_REVIEW, och «already added» räknas som klart. asc-app.mjs bilder --om kräver att versionen inte ligger i ett utkast till inskick, annars låser Apple skärmbilderna.
- 2026-12-19 08:09 1.1 (bygge 4) inskickad till App Review, inskick c67f7727, AFTER_APPROVAL, med Game Center (2 topplistor, 15 prestationer) och nya butiksbilder i 15 språk. Rapporten 28/28 klar.

## 23 dec
- 2026-12-23 Hela spelet omritat med Opus 5.6 (OMRITNING.md), ute som självuppdatering 1.1.1 (tagg v1.1.1). Före och efter, 46 vyer:
  https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel-omritning/
  - Omritat: tio rum, tapeter, golv, mattor, lampor, smuts och spindelnät, huset, trädgården, bryggan med Strandboden och Fyren, kakel, hylla, menyer, rutor, appikon, startbild och 16 Game Center-medaljer.
  - Rekommenderade val: samma stil som förut men rena toner i stället för brus, varmt mörkbrunt i stället för svart, och gräddvitt i stället för vitt. Appikonen är nu Pip stort framifrån i en hink med lödder (64 × 64 bildpunkter i exakt 16×). Medaljerna har en enda pixelstorlek per bild. Butiken visar en riktig bild av varje stil. Rutornas höjd följer texten.
  - Butiksbilderna visar inte längre den tidsbegränsade Vinterstädningen, och sista bilden visar alla tre stjärnorna.
  - Husvyn är snabbare än förut: p99 5,3 ms per bildruta mot 9,7 (mätt på datorn).
  - Prov: prov.mjs sv/en/de/fr, genomspel, utan-nat, gc-prov, kop-prov (skrevs om, testade ett annat spels varor) och i18n-koll gröna. Likhetskollen högst 8 % (Tinker Lane).
- 2026-12-23 1.2 (bygge 5) inskickad till App Review 07:01, inskick 09070f6e, AFTER_APPROVAL. Ny appikon och nya butiksbilder på 15 språk.
  - Game Center-bilderna väntar till ett eget inskick efter godkännandet, eftersom Apples timkvot delas av alla spel: 218 av 240 är bytta. Se HANDOVER.md.
- 2026-12-23 Balansrundan (grenen balans, planerad som självuppdatering 1.1.2). Mätt med balansagenten, adaptrar/sudsbury.mjs:
  - Gäster checkar ut även under dagen (1 min, 10 min, 45 min, 2 h, 6 h), högst fem om dagen och tre stökiga rum samtidigt, med lägre lön (12 + 2 per rum). Förut fanns inget kvar att städa i två av tre pass.
  - Rummen kostar som förut. Stilarna för mynt är billigare (120–320 i stället för 200–400), så att de räcker till varje dag i två veckor.
  - Rummets standard, 20 nivåer per rum från det fjärde klara rummet: varje nivå ger +10 mynt per snabbstädning och +5 hyra om dagen. Första nivån kostar 60–95 mynt. Köps på rummets kort eller på städskärmen. Nivån syns som en mässingsskylt i huset, med guldlist från nivå 5 och dubbel list från nivå 10.
  - Städförrådet i butiken, 5 nivåer var: trasan, svampen och dammvippan blir bredare (+1 bildpunkt i radie), lödderbomben tar 4 procentenheter mer (25 → 45 %). 80–520 mynt.
  - Nivåerna finns även för den som äger Hela huset. Köpet är oförändrat, så målet «köparen högst 2 gånger fortare» gäller inte det.
  - +20 % på dagens gåva gäller från den tredje gåvan och försvinner inte vid en missad dag. Kvällsnotisen om sviten är borttagen.
  - Startpaketets nedräkning och märket «Populärast» är borttagna. Högst ett självvisat köperbjudande per spelpass, Startpaketet före Myntburken. Inga priser i App Store är ändrade.
  - Mätt, vanlig spelare: nio av tio köp inom 3,9 min (förut 7,2), något nytt 14 av 14 dagar (förut 12), alla rum och stilar dag 25 (förut 22). Mynten räcker inte till allt förrän efter dag 90.
  - Under Vinterstädningen (+50 % mynt till 10 jan) är allt upplåst dag 16 (förut 15) och något nytt kommer 10 av 14 dagar (förut 12).
- 2026-12-23 1.2 godkänd och ute i App Store. De sista 22 medaljbilderna uppladdade (240 av 240), och alla 16 prestationer inskickade i ett eget Game Center-inskick, d49dd172.
  - PPO-testet (första butiksbilden: före och efter, huset eller plocka) har de nya bilderna och är inskickat, 910cad96. Startas efter godkännandet, utvärderas tidigast efter 14 dagar.

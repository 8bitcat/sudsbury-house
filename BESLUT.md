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

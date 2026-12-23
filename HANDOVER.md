# Överlämning – Sudsbury House / Tidy Up (23 dec 2026)

## Läget nu
- **Omritningen är klar** (grenen `omritning`, mergad till master). Före och efter: https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel-omritning/
- **Självuppdateringen 1.1.1** är ute (tagg v1.1.1).
- **1.1 (bygge 4)** är ute i App Store.
- **1.2 (bygge 5)** har ny appikon, och nya butiksbilder på 15 språk (bytta 23 dec; siffror före och efter går inte att jämföra rakt av). **Inskickad 23 dec 07:01** (inskick 09070f6e, WAITING_FOR_REVIEW), går ut automatiskt efter godkännandet.
- **Game Center-bilderna: 218 av 240 är bytta i App Store Connect, 22 återstår.** Uppladdningen stoppades 23 dec 06:40, eftersom Apples timkvot delas av alla spel.
  - Kvar: `stadningar_100` (alla 15 språk), `sorterat_1000` (tr, id, ms) och `gavor_7` (4 språk). Alla medaljer har en färdig bild på varje språk i loggen, ingen är halvvägs.
  - De nya bilderna är inte med i inskicket av 1.2. Spelarna ser de gamla tills de har granskats.

## Verktyg som är nya
- `node tools/omritning.mjs fore|efter [filter]` tar 44 skärmbilder på cirka 30 s. `tools/webb.mjs` gör att webbläsaren stängs direkt och använder grafikkortet.
- `asc-gamecenter.mjs allt --nya-bilder` kan köras om efter ett avbrott (minnet ligger i tools/out/gc-uppladdat.json).

## Väntar på Apple – gör detta när tornet väcker dig
**1.2 godkänd och ute (READY_FOR_SALE):**
1. Svara App Store-läget med en rad om att 1.2 är ute.
2. Byt resten av Game Center-bilderna och skicka dem i ett eget inskick (OMRITNING.md punkt 6):
   1. Läs `user-hour-rem` först. Vänta till nästa timme om mindre än 1 500 är kvar, och kör bara en uppladdning åt gången.
   2. `node asc/asc-gamecenter.mjs allt --nya-bilder --utan-version` tar bara det som saknas.
   3. `asc-gamecenter.mjs inskick` kräver i dag en redigerbar appversion. Den måste ändras så att bara Game Center-versionerna läggs i inskicket.
   4. Med i samma inskick: den nya prestationen `suds.stilsamlare`.
3. Starta PPO-testet. Det gamla utkastet 27e5c47e (1.1) har bilder med den gamla grafiken och är aldrig inskickat: gör ett nytt.
   1. `node tools/ppo-bilder.mjs`
   2. `node asc/asc-ppo.mjs skapa`
   3. `node asc/asc-ppo.mjs bilder`
   4. `node asc/asc-ppo.mjs skicka 1.2`
   5. När Apple har godkänt testet: `node asc/asc-ppo.mjs starta 1.2`
   6. Utvärdera tidigast efter 14 dagar. En ny appversion avbryter inte testet (kollat hos Apple 23 dec, OMRITNING.md punkt 6).
4. Skriv en rad i BESLUT.md och skicka en notis med `klart.mjs --typ slappt`.

**1.2 avslagen:** läs avslaget, rätta enligt D:\GamesProjects\APPLE-FEL.md och skicka in igen med `asc-app.mjs skicka`.

## Fällor
- `asc-app.mjs bilder --om` fungerar inte när versionen ligger i ett utkast till inskick. Ladda upp bilderna innan `asc-gamecenter.mjs inskick` körs.
- API-nyckeln delas med alla appar. Vid 429, vänta 5–10 minuter och kör om.
- In-App-händelsen Vinterstädningen (till 10 jan) har bilder med den gamla grafiken. De ligger redan godkända och byts inte.

## Öppna frågor
- Inga.

## Bevis
- BESLUT.md, 23 dec. Självuppdateringens kontrollsumma stämmer med version.json.

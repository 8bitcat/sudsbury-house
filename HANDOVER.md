# Överlämning – Sudsbury House / Tidy Up (23 dec 2026)

## Läget nu
- **Omritningen är klar** (grenen `omritning`, mergad till master). Före och efter: https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel-omritning/
- **Självuppdateringen 1.1.1** är ute (tagg v1.1.1).
- **1.1 (bygge 4)** är ute i App Store.
- **1.2 (bygge 5)** har ny appikon, nya butiksbilder på 15 språk och nya medaljbilder. INSKICKSRAD

## Verktyg som är nya
- `node tools/omritning.mjs fore|efter [filter]` tar 44 skärmbilder på cirka 30 s. `tools/webb.mjs` gör att webbläsaren stängs direkt och använder grafikkortet.
- `asc-gamecenter.mjs allt --nya-bilder` kan köras om efter ett avbrott (minnet ligger i tools/out/gc-uppladdat.json).

## Väntar på Apple – gör detta när tornet väcker dig
**1.2 godkänd och ute (READY_FOR_SALE):**
1. Svara App Store-läget med en rad om att 1.2 är ute.
2. Starta PPO-testet. Det gamla utkastet 27e5c47e (1.1) har bilder med den gamla grafiken och är aldrig inskickat: gör ett nytt.
   1. `node tools/ppo-bilder.mjs`
   2. `node asc/asc-ppo.mjs skapa`
   3. `node asc/asc-ppo.mjs bilder`
   4. `node asc/asc-ppo.mjs skicka 1.2`
   5. När Apple har godkänt testet: `node asc/asc-ppo.mjs starta 1.2`
   6. Utvärdera tidigast efter 14 dagar. Skicka ingen ny appversion under testet, för då avbryts det.
3. Skriv en rad i BESLUT.md och skicka en notis med `klart.mjs --typ slappt`.

**1.2 avslagen:** läs avslaget, rätta enligt D:\GamesProjects\APPLE-FEL.md och skicka in igen med `asc-app.mjs skicka`.

## Fällor
- `asc-app.mjs bilder --om` fungerar inte när versionen ligger i ett utkast till inskick. Ladda upp bilderna innan `asc-gamecenter.mjs inskick` körs.
- API-nyckeln delas med alla appar. Vid 429, vänta 5–10 minuter och kör om.
- In-App-händelsen Vinterstädningen (till 10 jan) har bilder med den gamla grafiken. De ligger redan godkända och byts inte.

## Öppna frågor
- Inga.

## Bevis
- BESLUT.md, 23 dec. Självuppdateringens kontrollsumma stämmer med version.json.

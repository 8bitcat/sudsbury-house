# Överlämning – Sudsbury House / Tidy Up (23 dec 2026)

## Läget nu
- **Omritningen är klar** (grenen `omritning`, mergad till master). Före och efter: https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel-omritning/
- **1.2 (bygge 5)** är godkänd och ute i App Store sedan 23 dec (inskick 09070f6e). Ny appikon och nya butiksbilder på 15 språk, bytta 23 dec. Siffror före och efter det går inte att jämföra rakt av.
- **Självuppdateringen 1.1.2** (balansen: rummens standard och bättre städverktyg) är släppt 23 dec av balansarbetet, tagg och text i BESLUT.md/git.
- **Game Center:** alla 240 medaljbilder (16 prestationer × 15 språk) är bytta. Inskickade 23 dec 20:04 i ett eget inskick, d49dd172 (WAITING_FOR_REVIEW), med den nya prestationen `suds.stilsamlare`. Spelarna ser de gamla medaljerna tills det är godkänt.
- **PPO-testet:** experiment 27e5c47e «… (1.2)» med de nya bilderna (15 språk, varianterna Huset först och Plocka först) är inskickat 23 dec 20:26, inskick 910cad96. Det ska startas när Apple har godkänt det.

## Verktyg som är nya
- `node tools/omritning.mjs fore|efter [filter]` tar 44 skärmbilder på cirka 30 s. `tools/webb.mjs` gör att webbläsaren stängs direkt och använder grafikkortet.
- `asc-gamecenter.mjs inskick --bara-gc --skicka` skickar bara Game Center-versionerna, utan appversion. Den vägrar om någon bild saknas.
- `asc-gamecenter.mjs allt --nya-bilder` kan köras om efter ett avbrott (minnet ligger i tools/out/gc-uppladdat.json).

## Väntar på Apple – gör detta när tornet väcker dig
**Game Center-inskicket godkänt:** inget mer att göra, skriv en rad i BESLUT.md.
**PPO-testet godkänt:** `node asc/asc-ppo.mjs starta 1.2`. Utvärdera tidigast 14 dagar efter starten. En ny appversion avbryter inte testet (OMRITNING.md punkt 6).
**Något avslaget:** läs avslaget och rätta enligt D:\GamesProjects\APPLE-FEL.md. Skicka in igen med `asc-gamecenter.mjs inskick --bara-gc --skicka` eller `asc-ppo.mjs skicka 1.2`.

## Fällor
- Apple tillåter bara ett PPO-utkast åt gången. `asc-ppo.mjs skapa` återanvänder ett eget utkast.
- `asc-app.mjs bilder --om` fungerar inte när versionen ligger i ett utkast till inskick. Ladda upp bilderna innan `asc-gamecenter.mjs inskick` körs.
- API-nyckeln delas med alla appar. Spärren `C:\GamesProjects\_lock\asc-vakt.mjs` (första raden i asc-verktygen) sköter väntan. Kvoten: `node C:/GamesProjects/_lock/asc-kvot.mjs`.
- In-App-händelsen Vinterstädningen (till 10 jan) har bilder med den gamla grafiken. De ligger redan godkända och byts inte.

## Öppna frågor
- Inga.

## Bevis
- BESLUT.md, 23 dec. Självuppdateringens kontrollsumma stämmer med version.json.

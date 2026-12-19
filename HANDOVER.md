# Överlämning – Sudsbury House / Tidy Up (19 dec 2026, 08:30)

## Läget nu
- **1.1 (bygge 4)** ligger hos App Review: inskick `c67f7727`, WAITING_FOR_REVIEW, släpps efter godkännande (AFTER_APPROVAL).
  Med i inskicket: Game Center (2 topplistor och 15 av 16 prestationer) och nya butiksbilder på 15 språk.
- **1.0** är ute (READY_FOR_SALE, bygge 3). Självuppdateringen **1.0.3** är ute (tagg v1.0.3, https://8bitcat.github.io/sudsbury-house/version.json).
- **Apprapporten** har 28/28 förslag byggda (`framsteg.mjs --rapport clean-rooms-pixel`):
  https://kingensdator.taildec823.ts.net/rapport/clean-rooms-pixel/
- Inget pågår: ingen vakt eller loop, inget i byggkön och inget på grafikkortet. Byggjobbet `job-000283` (bygg:216) är klart.

## Klart
- **Namnbytet (p1)** enligt NAMNVAL:
  - «Tidy Up: House Cleaning Game» på alla 15 språk.
  - Undertiteln «Cozy organize & decorate» på en-US; de andra språken behåller sina översatta undertitlar.
  - Ikonnamnet är «Tidy Up» (ios-linux/variant.sh, capacitor.config.json, Info.plist). Bundle-id och SKU är oförändrade.
- **Första butiksbilden (p6)** är Husboken med före och efter (tools/storebilder.mjs, 6 bilder per enhet).
- **Butikstexterna** säger «tio rum» och har «Nytt i 1.1» på 15 språk. Granskningsnoterna nämner rummen vid havet och Game Center.
- **Kollat före inskick:**
  - likhetskollen högst 9 %
  - inskickskoll 0 fel
  - game-center-entitlement finns i bygget
  - CHN av (174 länder)
  - TestFlight: bygge 4 IN_BETA_TESTING och Carl INSTALLED

## Väntar på Apple – gör detta när tornet väcker dig
**1.1 godkänd och ute (READY_FOR_SALE):**
1. Svara App Store-läget med en rad om att 1.1 är ute.
2. Starta PPO-testet. Originalet har före och efter först, mot varianterna «huset först» och «plocka först».
   Ordningen står i tools/ppo-bilder.mjs (ORDNING).
   1. `node tools/ppo-bilder.mjs`
   2. `node asc/asc-ppo.mjs skapa`
   3. `node asc/asc-ppo.mjs bilder`
   4. `node asc/asc-ppo.mjs skicka 1.1`
   5. När Apple har godkänt testet: `node asc/asc-ppo.mjs starta 1.1`
   6. Utvärdera tidigast efter 14 dagar.
3. Skriv en rad i BESLUT.md och skicka en notis med `klart.mjs --typ slappt`.

**1.1 avslagen:** läs avslaget, rätta enligt D:\GamesProjects\APPLE-FEL.md och skicka in igen med `asc-app.mjs skicka`.
Den skickar om det avslagna inskicket.

## Nästa version (1.2)
- Prestationen `suds.stilsamlare` fick inte följa med, eftersom bilden inte var klar hos Apple.
  Kör `node asc/asc-gamecenter.mjs allt --nya-bilder` och sedan `inskick --version 1.2`.
- **Fälla:** `asc-app.mjs bilder --om` fungerar inte när versionen ligger i ett utkast till inskick, för då låser Apple skärmbilderna.
  Ta ut versionen ur utkastet först, eller ladda upp bilderna innan `asc-gamecenter.mjs inskick` körs.
- **Fälla:** API-nyckeln delas med alla appar. Vid 429 (för många anrop), vänta 5–10 minuter och kör om.

## Öppna frågor
- Inga.

## Bevis
- BESLUT.md, 19 dec.
- Commits: 7c18e41 (namn, texter), 7fff8d9 (butiksbild, PPO), 32746ba (BESLUT), 52cc50d (bilder, inskickad).
- Byggloggen: `KLART: Tidy Up 1.1 (4) är VALID i TestFlight` (job-000283).

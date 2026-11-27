# PowerQuest · Rise of the Titans

PowerQuest er et treningsspill på norsk bokmål for nettleseren og som installerbar PWA. Data lagres lokalt på enheten. Spillet har ingen brukerkontoer, sporing eller tjenester som behandler spillerdata. Norsk tale bruker en lokal systemstemme der nettleseren tilbyr det.

## Kjør prosjektet lokalt

Installer Node.js 22.12 eller nyere. Kjør fra mappen med `package.json`.

```sh
npm ci
npm run dev
```

Bruk URL-en Vite skriver ut. For å teste service worker og offlinebruk må du bruke produksjonsbygget.

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

Playwright bruker produksjonsfiler under `/powerquest/`. På en maskin med egen Chromium kan du angi `PQ_CHROMIUM=/sti/til/chromium`. Service workeren caches ved første fullstendige nettilgang. Ved nye bygg får spilleren et oppdateringsvalg i lobbyen. Eksport til JSON er nyttig ved bytte av mobil, nettleser eller nettadresse.

## Spillet

- **Lobby** viser karakter, sesongområde, XP, PowerCoins, anbefalt økt eller hvile, ukens aktivitet og snarveier.
- **Quests** inneholder Strength, Combat, Titan Challenge, Recovery, bossarena, aktivitetsregistrering og øvelsesbibliotek. Bosskamp erstatter dagens planlagte oppdrag med en utgave der hver gjennomført øvelse gir et treff.
- **Treningsmodus** har forberedelse, nedtelling, timer, manuell telling, sidemarkering, enklere variant, hopp over, lengre pauser og avslutning. En påbegynt økt åpnes i pause ved ny innlasting. Skjermlås og appbytte setter økten på pause når nettleseren rapporterer at dokumentet skjules.
- **Locker og Battle Pass** har ti skins, fem følgesvenner, kosmetisk utstyr og 30 synlige belønninger. XP og bosstreff er lokale. Et nivå åpner skin eller følgesvenn med én gang. CLAIM fører belønningen inn i sesongoversikten og legger mynter eller utstyr i inventaret der det gjelder.
- **Stats** har kalender, uke- og sesonghistorikk, 11 medaljer og oversikt over egne familiebelønninger.
- **Foreldremodus** har PIN, treningsplan, tilgjengelig utstyr, tilpasninger, øktrespons, familiebelønninger og JSON-sikkerhetskopi. PIN-en er en lokal sperre. Sikkerhetskopien inneholder PIN og spillernavn dersom disse er fylt inn. Oppbevar den privat. Bruk et spillernavn lokalt.
- **Lyd og tilgjengelighet** har syntetiske signaler, valgfri original bakgrunnslyd, talesyntese, vibrasjon, Rolig modus og støtte for redusert bevegelse. Grafikken er original SVG og CSS. Lydene bygges i nettleseren fra oscillatorer og trenger ingen egne mediefiler.

### Sesongprogram

| Uke | Veiledende økter | Varighet per økt | Område |
| --- | --- | --- | --- |
| 1 | 2 | ca. 15 min | Training Island |
| 2 | 2 | ca. 15 min | Training Island |
| 3 | 2 | ca. 15–20 min | Combat Zone |
| 4 | 2–3 | ca. 15–20 min | Combat Zone |
| 5 | 2–3 | ca. 20 min | Titan Territory |
| 6 | 2–3 | ca. 20 min | Titan Territory |
| 7 | 2–3 | ca. 20–25 min | Final Battle |
| 8 | 2–3 | ca. 20–25 min | Final Battle |

Mandag og torsdag er standard. En voksen kan velge dager og godkjenne en tredje økt fra uke fire. Strength og Combat anbefales først, deretter Strength og Titan Challenge. En ordinær økt har fem minutter gradvis oppvarming, én runde med seks øvelser, pauser og en rolig avslutning. Recovery og fullstendig treningsfri er valgfrie. Varigheten påvirkes av øvelsesvalg, pauser og håndteringen av repetisjoner. Økning av runder krever godkjenning. Responsen «For tungt» gir enklere varianter og lengre anbefalte pauser neste gang.

Skins og timer forutsetter ingen bestemt prestasjon. Et vanlig aktivitetsbidrag med XP kan registreres per dag. Recovery er frivillig og gir historikk, mens introduksjonen kan gi en egen engangsbonus. Øvelser med tom hånd og godkjente alternativer gir samme uttelling som vanlig deltakelse. Nivå 30 er 3 574 XP. Tidspunktet varierer med valg av oppdrag, boss og aktivitet. Sesongen har ingen utløpsdato.

**Før ordinær bruk:** La en person med relevant kompetanse på trening for barn kvalitetssikre programmet og alle øvelsesdemonstrasjonene. Figurene er stiliserte illustrasjoner. For 4 kg-manualen må en voksen gjennomgå teknikken, bekrefte den i Foreldremodus og være til stede. Velg en versjon med tom hånd ved usikkerhet. Avslutt ved smerte, svimmelhet eller ubehag.

## Kildekode

- `src/season.ts`, `src/missions.ts`, `src/exercises.ts`, `src/bosses.ts`, `src/characters.ts`, `src/rewards.ts` inneholder sesongdata, program, øvelser, grafiske valg og belønningskurve.
- `src/engine.ts` har treningssteg, timer, XP, belønninger, plan og bossene. `src/storage.ts` håndterer migrering og atomisk lagring i IndexedDB, samt LocalStorage for innstillinger.
- `src/art.tsx`, `src/demo.tsx`, `src/audio.ts` og `src/style.css` viser figurer, øvelser og grensesnitt og lager lyd. Legg til øvelsen i biblioteket og registrer to leddposisjoner i demoen når du utvider.
- `src/main.tsx`, `src/session.tsx` og `src/parent.tsx` har hovedskjermene, treningsvisning og foreldrekontroll.
- `scripts/sw.mjs` bygger en versjonert service worker fra produksjonsfilene. `public` har manifest og ikoner.

## Publiser på GitHub Pages

1. Opprett et nytt, tomt GitHub-repository, for eksempel `powerquest`. Et offentlig repository støtter gratis GitHub Pages. Bruk kildekoden fra denne mappen som roten av repositoryet, inkludert `.github`.
2. Gå til **Settings → Pages**. Velg **GitHub Actions** som kilde under **Build and deployment**.
3. Send kildekoden til grenen `main`. Fra prosjektmappen kan du bruke følgende kommandoer og erstatte `DITT_BRUKERNAVN`. Eksporter lokale spillerdata utenfor Git-repositoryet.

```sh
git init -b main
git add .
git commit -m "Legg til PowerQuest Season 1"
git remote add origin https://github.com/DITT_BRUKERNAVN/powerquest.git
git push -u origin main
```

4. På fanen **Actions**, åpne **Test og publiser PowerQuest**. Workflowen installerer avhengigheter, kjører tester og TypeScript-kontroll, bygger og publiserer. Vent til begge jobbene er grønne.
5. Åpne adressen i **Settings → Pages**, vanligvis `https://DITT_BRUKERNAVN.github.io/powerquest/`.

## Installer på mobil

**Android (Chrome)**

1. Åpne den publiserte HTTPS-adressen i Chrome og vent til lobbyen vises.
2. Åpne menyen **⋮**. Velg **Installer appen** eller **Legg til på startskjermen → Installer**. Ordlyden kan variere.
3. Åpne PowerQuest fra startskjermen. Test offline ved å åpne spillet på nett først, slå på flymodus og åpne det igjen.
4. Trykk **PLAY**, skriv inn ønsket spillernavn og velg karakter, lyd og visuell modus.

**iPhone (Safari)**

1. Åpne adressen i Safari. Trykk **Del → Legg til på Hjem-skjerm**.
2. Slå på **Åpne som nettapp** hvis valget vises, og trykk **Legg til**.
3. Åpne fra Hjem-skjermen. Ta sikkerhetskopi fra Foreldremodus før bytte av installasjon eller sletting av nettsteddata.

## Verifisering og kjente begrensninger

- Vitest dekker motor, nivåer, belønninger, daglig XP, hvile, bossprogresjon, timer, alternativer, lokal lagring, migrering og sikkerhetskopi.
- Playwright kjører Chromium mot produksjonsbygget og tester fem mobilbredder (320, 360, 390, 412 og 430 px), onboarding/økt, PIN og manualvalg, eksport og offline med eksisterende data.
- Fysisk Android og iPhone er ikke testet. Installeringsmenyer, norsk stemme, vibrasjon og skjermlås avhenger av operativsystem og nettleser.
- Tegningene bruker lagdelt, stilisert 2D-grafikk. Treningsfiguren interpolerer mellom leddposisjoner. Bilaterale bevegelser vises med én demonstrasjonsside om gangen og kan kreve muntlig forklaring. Bossene har individuelle farger, silhuetter og arenanavn, med delte grunnformer og effekter. Øktvarighet er veiledende. Det finnes ingen tidsfrist for styrkerepetisjoner.
- Foreldres vanlig dagmønster brukes også når eldre kalenderuker vises. Faktisk aktivitet, økter og registrerte hviledager beholder datoene sine.
- Forslag til neste versjon er trenerverifiserte demonstrasjoner fra flere vinkler, flere illustrerte områder og praktisk installasjonstest på fysisk mobil.

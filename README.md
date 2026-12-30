# Public Service Simulator

En opdigtet model af en dansk public service-broadcaster, **DPS (Dansk Public Service)**, i et Danmark med en anden historie. It'en er bygget forfra på bar mark. Verden er cirka 90 % realistisk og 10 % humor og absurditet.

Alt indhold er opdigtet. Projektet bygger ikke på interne oplysninger fra nogen virkelig medievirksomhed.

## Tre dele

| Del | Indhold |
|---|---|
| [Wiki](wiki/README.md) | Verden, historien, politik, verdensnyheder, sport, ugeplan, DPS, afdelinger, kanaler, programmer, designmanual og børneunivers |
| [Arkitektur](arkitektur/README.md) | Principper, 26 systemer, tilgængelighed, sendekæde, transkodning, medieanalyse, beredskab, deling af indhold, børn, planlægning, live events, integration, data, sikkerhed og beslutninger |
| [Simulator](simulator/index.html) | Klikbart miljø med 23 simulerede systemer, der udveksler hændelser |

## Kør simulatoren

Hent projektet, og åbn `simulator/index.html` i en browser. Der er ingen installation og ingen server. Wiki og arkitektur kan også læses inde i simulatoren. Diagrammerne i arkitekturen henter ét bibliotek fra nettet. Alt andet virker uden net.

Den simulerede tid begynder torsdag den 11. marts 2027 kl. 17.55. Ét sekund svarer til ét minut. Tilstanden gemmes i din egen browser, og "Begynd forfra" nederst i menuen nulstiller den.

**Begynd her:** Vælg et af de 16 forløb på forsiden, for eksempel "Én historie, fire flader". Vil du prøve en arkitekturidé, så åbn **Laboratoriet**, hvor fire valg kan skiftes og måles mod hinanden.

## Rådhusklokkerne til tiden

Åbn `simulator/raadhusklokker.html`, eller vælg **Rådhusklokkerne** i simulatorens menu. Siden viser Rådhuspladsen i 3D med klokker, mennesker og fyrværkeri. Klokkerne følger internettiden eller en starttid, du selv vælger. Læs om [klokkerne](wiki/raadhusklokkerne.md) og om [teknikken](arkitektur/rettidig-tid.md).

Siden spørger Cloudflare og [Time.Now](https://time.now/) om tiden, når den ligger på nettet eller åbnes fra en fil. De ser dermed din ip-adresse. Uden svar bruges uret i din enhed, og det står på skærmen.

## Udgivelse på nettet

`.github/workflows/pages.yml` udgiver mappen `simulator/` på GitHub Pages, hver gang `main` ændres. Udgivelsen stopper, hvis `node tools/build.mjs --check` fejler. Siden er offentlig, også når projektet er privat. Alt i `simulator/`, også wiki og arkitektur, kan derfor læses af alle med adressen.

## Ret i universet

| Vil du ændre | Så ret i |
|---|---|
| Kanaler, regioner, afdelinger, programmer, ugeplan, partier, systemer og hændelser | `data/verden.mjs` |
| Tilgængelighed, sendekæde, CDN, transkodning, LoRa-net, nødsendeplaner og medieanalyse | `data/platform.mjs` |
| Logo, kanalmærker, farver og on air-elementer | `data/design.mjs` |
| Børnefigurer og nyheder til børn | `data/boern.mjs` |
| Tekst om afdelinger | `data/afdelingstekster.mjs` |
| Udgaver, udgivelsesmodeller, events og arkitekturvalg | `data/udgivelse.mjs` |
| Historier, tip, klager og musik ved start | `data/startindhold.mjs` |
| Øvrige wiki- og arkitektursider | Markdown-filerne direkte |
| Billeder til wiki og arkitektur | `simulator/billeder/`, så de følger med, når siden udgives |

Kør derefter:

```sh
node tools/build.mjs           # opdaterer oversigter og simulator, og kontrollerer links og summer
node tools/build.mjs --check   # kontrollerer uden at skrive
node --test tools/test.mjs     # kører enhedstests af motor, regler og brugerflade (uden afhængigheder)
node tools/roegtest.mjs        # åbner alle sider og gennemfører alle forløb (kræver Playwright)
```

Læs [skriveguiden](wiki/skriveguide.md), før du udvider verden.

## Kendte begrænsninger

- Tre systemer er beskrevet, men ikke klikbare: Kurven, Nøglen og Portvagten.
- Tegnsprog vises som et symbol. Figuren er ikke rigtigt tegnsprog.
- Oplæsning bruger stemmen i din browser. Den lyder forskelligt og kan mangle på dansk.
- Dækningen på Bavnen er en enkel sandsynlighedsmodel og ikke en radioberegning.
- Logoet er ikke undersøgt i et varemærkeregister.
- Rolleskift er en del af simulationen. Der er intet rigtigt login.
- Rådhusklokkernes tonerækkefølge er foreløbig. Tonerne og antallet af slag er kontrolleret.
- Rådhuspladsen er en 3D-model bygget efter beskrivelser. Den er ikke målt op, og klokkernes tonehøjde er skønnet efter deres vægt.
- AI-forslag er faste eksempler. Simulatoren kalder ingen AI-tjeneste.

3D-visningen bruger three.js under MIT-licens. Se `simulator/js/vendor/`.

Skrifttyperne Familjen Grotesk og Instrument Sans er medtaget under SIL Open Font License. Se `simulator/fonts/`.

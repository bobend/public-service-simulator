# Arkitekturbeslutninger

Beslutningerne er korte og kan ændres. En ny beslutning erstatter en gammel, men den gamle slettes ikke.

## B-01: Hændelser som rygrad

**Valgt:** Systemer udgiver hændelser på Rørposten og bruger API'er til direkte opslag.
**Fravalgt:** Punkt til punkt-integrationer og én stor samlet suite.
**Konsekvens:** Systemer kan udskiftes hver for sig. Til gengæld skal alle kunne håndtere, at data er få sekunder forsinkede.

## B-02: Egne datacentre til sendefladen

**Valgt:** Playout, arkiv og integrationskerne kører i Mønsted og Höganäs. Publikumsflader kører i offentlig cloud i EU.
**Fravalgt:** Alt i cloud og alt i egne datacentre.
**Konsekvens:** DPS kan sende uden internet, men skal have kompetencer til begge dele.

## B-03: Fælles plan for flow og on demand

**Valgt:** Tavlen planlægger både kanaler og digital udgivelse.
**Fravalgt:** Særskilte systemer til tv, radio og streaming.
**Konsekvens:** Bedre samspil på tværs. Kanalplanlæggere og digitale redaktører skal arbejde i samme proces.

## B-04: Rettigheder som opslag

**Valgt:** Hjemmel svarer på "må vi?" gennem et API, og alle andre spørger.
**Fravalgt:** Rettighedsfelter kopieret til planlægning og streaming.
**Konsekvens:** Ét svar overalt. Hjemmel skal være hurtig, og andre skal kende sidste gyldige svar.

## B-05: AI bag én dør

**Valgt:** Bisidderen er eneste vej til AI-modeller.
**Fravalgt:** At hvert system bruger sin egen indbyggede AI uden fælles kontrol.
**Konsekvens:** Sporbarhed og mulighed for at skifte model. Nogle standardfunktioner i købte systemer må slås fra.

## B-06: Frivilligt login

**Valgt:** Alt indhold er tilgængeligt uden login.
**Fravalgt:** Obligatorisk login i DPS Se og DPS Lyt.
**Konsekvens:** Dårligere data, bedre public service.

## B-07: Rugbrødsreglen ligger i koden

**Valgt:** Hver tredje anbefaling har høj public service-værdi. Reglen kan testes automatisk og ikke slås fra.
**Fravalgt:** En hensigtserklæring på intranettet.
**Konsekvens:** Enkelte klik færre. Fordøjelsen er god.

## B-08: Én kerne, mange udgaver

**Valgt:** En historie har én fælles kerne med fakta, kilder, materiale og rettigheder. Tv, radio, web og sociale medier får hver sin udgave, som peger på kernen.
**Fravalgt:** At kopiere historien til hver redaktion og at udgive præcis det samme overalt.
**Konsekvens:** En rettelse kan følges til alle flader. Redaktionerne skal være enige om, hvem der ejer kernen. Se [indholdsmodellen](indholdsmodel.md).

## B-09: On demand planlægges sammen med flow

**Valgt:** Hvert program har en udgivelsesmodel: digital først, samtidig, afledt af flow, altid tilgængelig eller kun flow. Strømmen udleder automatisk on demand af udsendelser, hvor modellen siger det.
**Fravalgt:** Manuel eksport efter udsendelsen og en særskilt digital plan.
**Konsekvens:** Kvart i Syv kan ses få minutter efter udsendelsen. Mærkningen af start, slut og indslag skal være korrekt i udsendelsesøjeblikket. Se [planlægning](planlaegning.md).

## B-10: Live kan altid trække ud

**Valgt:** Enhver liveudsendelse har en regel for overtræk, før den går i luften. Masten beregner følgerne for resten af aftenen og sender nye tider til alle flader.
**Fravalgt:** At vagthavende retter sendeplanen i hånden på hver flade.
**Konsekvens:** Guide, on demand og optagelser følger med. Planlæggere skal vælge ankerpunkter på forhånd. Se [live og events](live-og-events.md).

## B-11: Tilgængelighed er spor på programmet

**Valgt:** Undertekster, synstolkning, tegnsprog og oplæsning er spor med samme program-id. Tavlen viser, hvad der mangler.
**Fravalgt:** Særskilte tilgængelige udgaver som egne programmer på web og i apps. På antenne-tv kan tegnsprog stadig være en særskilt udgave.
**Konsekvens:** Sporene følger med ved genudsendelse og on demand. Afspillere på alle enheder skal kunne vælge spor. Se [tilgængelighed](tilgaengelighed.md).

## B-12: To ben med krydsforbindelser

**Valgt:** Hele sendekæden kører dobbelt, og hvert led kan vælge signal fra begge ben.
**Fravalgt:** Ét ben med reserve, der skal startes, og to ben uden forbindelse.
**Konsekvens:** Flere samtidige fejl kan tåles. Skiftene skal overvåges, så en skjult fejl ikke får lov at blive liggende. Se [sendekæden](sendekaede.md).

## B-13: Flere leveringsnet styret fra afspilleren

**Valgt:** To indkøbte net og egne servere hos bredbåndsselskaberne. Afspilleren får rækkefølgen fra DPS.
**Fravalgt:** Ét net og skift via navneopslag.
**Konsekvens:** Seere kan flyttes midt i en udsendelse. Egne servere kræver drift hos andre.

## B-14: Fælles transkoderplatform

**Valgt:** Én platform med prioriteret kø. Live har egne noder. Nye formater laves kun, hvor seertallet kan bære det.
**Fravalgt:** En transkoder i hvert system og alle formater til alt.
**Konsekvens:** Én kø at overvåge. Reglerne for prioritet skal være aftalt på forhånd. Se [transkoderplatformen](transkodning.md).

## B-15: Bavnen vækker, radioen forklarer

**Valgt:** Et LoRa-net til korte, signerede koder som supplement til andre varsler. Udbygningen begynder på Dogger.
**Fravalgt:** Fri tekst over LoRa og en fælles nøgle som eneste beskyttelse.
**Konsekvens:** En signatur fylder mere end beskeden og kræver længere sendetid. Varsling i DAB+ skal prøves som alternativ før trin 2. Se [beredskabsnettet](beredskabsnet.md).

## B-16: Analyse er et lag, ikke en afgørelse

**Valgt:** Tale, billede, lyde og skilte analyseres til en fælles tidslinje, som mennesker retter i.
**Fravalgt:** Automatisk navngivning af personer og automatisk udgivelse.
**Konsekvens:** Hver arbejdsgang har et trin, hvor et menneske godkender. Det koster tid og er meningen. Se [medieanalyse](medieanalyse.md).

## B-17: Børnenyheder er en udgave, ikke et særskilt system

**Valgt:** Børneudgaven laves i Pulten af samme kerne som de andre udgaver. En redaktionschef udgiver den.
**Fravalgt:** En selvstændig børneredaktion med eget udgivelsessystem og automatisk omskrivning med AI.
**Konsekvens:** Rettelser når også børnene, men en redaktionschef skal være på arbejde før kl. 18.15. Se [Børn og digitale flader](boern.md).

## B-18: Designet har én kilde

**Valgt:** Former, farver og regler ligger ét sted og hentes af grafik på tv, web og apps.
**Fravalgt:** En manual som dokument, der tegnes af hver for sig.
**Konsekvens:** En fejl i kilden når alle flader på én gang. Derfor kontrolleres kontrast og mærker, før en ændring slipper igennem. Se [designmanualen](../wiki/designmanual.md).

## B-19: Sendezonen har sit eget login

**Valgt:** Masten, Sirenen og Bavnen har lokale brugere til vagthavende, redaktionschef og drift. De virker uden Portvagten.
**Fravalgt:** Ét fælles login til alt.
**Konsekvens:** Et nedbrud i Portvagten kan ikke låse beredskabet. Til gengæld skal de lokale brugere vedligeholdes og kontrolleres for sig. Se [sikkerhed og beredskab](sikkerhed-og-beredskab.md).

## B-20: Rettelser i udgivne historier har to par øjne

**Valgt:** En journalist foreslår rettelsen, og en redaktionschef godkender den. Redaktionschefen kan selv rette med det samme.
**Fravalgt:** At enhver journalist retter direkte på alle flader.
**Konsekvens:** En tastefejl i kernen når langt, så den skal ses af én mere. En hasterettelse kan vente på en redaktionschef.

## Målinger fra Laboratoriet

Fire beslutninger kan prøves i [Laboratoriet](arkitekturvalg.md): B-01, B-03, B-08 og B-09. Tabellen viser den samme aften med målarkitekturen og med ét valg ændret ad gangen. De øvrige beslutninger er endnu ikke målt og lever dermed ikke op til [princip 10](principper.md).

| Måling | Mål | Kopi til hver flade | Direkte kald | Filer hver halve time | Manuel eksport | Særskilt digital plan |
|---|---|---|---|---|---|---|
| Arbejde, minutter | 298 | 519 | 326 | 298 | 298 | 298 |
| Udgaver med forkert oplysning | 0 | 5 | 3 | 0 | 0 | 0 |
| Udgaver trukket tilbage | 3 | 0 | 2 | 3 | 3 | 3 |
| Udgaver ramt af én tastefejl | 6 | 1 | 6 | 6 | 6 | 6 |
| Tabte hændelser | 0 | 0 | 3 | 0 | 0 | 0 |
| Kvart i Syv on demand, minutter | 10 | 10 | 10 | 40 | 240 | 10 |
| Sen ændring når Masten, minutter | 25 | 25 | 0 | 10 | 25 | 25 |
| Klip fra Kvart i Syv | 6 | 6 | 6 | 6 | 0 | 6 |
| Forkert klippede indslag | 1 | 1 | 1 | 1 | 0 | 1 |
| Forkerte tider i guiden | 0 | 0 | 1 | 6 | 0 | 7 |
| Planer, der ikke kan ændres | 2 | 2 | 2 | 2 | 2 | 1 |

Minutter er antagelser, og pris og kompetencer måles ikke.

- **B-01, hændelser:** Intet går tabt, og guiden passer. Prisen er, at en sen ændring venter, når Rørposten er nede. Direkte kald og filer når frem før.
- **B-03, fælles plan:** Guiden følger med, når live trækker ud. Prisen er, at både flow og on demand står stille, når Tavlen er nede.
- **B-08, fælles kerne:** Ingen forkerte udgaver og mindst arbejde. Prisen er tre udgaver, som mangler, til de er lavet om, og at én tastefejl når seks udgaver.
- **B-09, on demand fra flow:** Kvart i Syv er klar efter ti minutter med seks klip. Prisen er, at et forkert mærke bliver til et forkert klip, som ingen har set på.

## Åbne beslutninger

- Skal Bavnen eller varsling i DAB+ have førsteprioritet?
- Hvor meget må live forsinkes for at få bedre undertekster?
- Skal tegnsprog sendes på sin egen kanal, når antenne-tv ikke kan vælge spor?
- Skal de regionale redaktioner have fuldt lokalt playout eller kun en nødløsning?
- Skal øen Pjat have sin egen app eller være en børnetilstand i DPS Se?
- Hvor meget må en udgave til sociale medier afvige fra kernen, før den er en ny historie?
- Skal Strømmen bygges af DPS selv eller deles med andre public service-medier?
- Hvor længe skal afspilningsdata gemmes?
- Skal FM bevares som beredskab efter 2030?

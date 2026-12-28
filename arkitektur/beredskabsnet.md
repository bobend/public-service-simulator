# Beredskabsnet på LoRa: plan for Bavnen

Bavnen er et radionet til korte beredskabsmeddelelser. Det skal virke, når strøm, mobilnet og internet er væk. Navnet kommer fra bavnerne, de bål på bakketoppe, som i gamle dage blev tændt, når fjenden kom. Hastigheden er omtrent den samme, men dækningen er bedre.

> **Bavnen er et supplement.** Den erstatter ikke sirener, mobilvarsling, radio eller tv. Et rigtigt net af denne slags er kritisk infrastruktur. Det kræver godkendelse på direktørniveau og skal afklares med myndigheder og informationssikkerhed, før nogen går videre end denne skitse.

## Hvad er LoRa godt og dårligt til?

| Godt | Dårligt |
|---|---|
| Lang rækkevidde med lille effekt | Meget få data: En besked fylder højst 51 byte ved lang rækkevidde |
| Modtagere kan køre længe på batteri | Ingen lyd, billeder eller lange tekster |
| Billige basestationer, som DPS selv kan sætte op | Frit frekvensbånd, som alle må bruge, og som derfor kan forstyrres |
| Virker uden mobilnet | Ingen garanti for, at beskeden når frem |

Konklusion: LoRa egner sig til at **vække og henvise**. Beskeden siger, hvad der sker, hvor, og hvad man skal gøre. Resten hører man i radioen.

## Sådan virker det

```mermaid
flowchart LR
  my[Myndighed] --> si[Sirenen<br/>to godkender og signerer]
  si ==>|egen linje| ka[Netserver A<br/>DC Kalk]
  si ==>|egen linje| kb[Netserver B<br/>DC Klint]
  ka --> gw[Basestationer<br/>fiber, mobil eller satellit]
  kb --> gw
  gw -->|LoRa 869,5 MHz| bo[Bavneboks i hjemmet]
  gw --> ta[Tavler på havne,<br/>skoler og plejehjem]
  bo -.kvittering, tilfældigt fordelt.-> gw
```

1. Sirenen opretter beskeden én gang i formatet CAP 1.2, som er en åben standard for varsler. Den bruges til tv, radio, web og Bavnen.
2. Bavnen oversætter beskeden til en kode på 24 byte og signerer den.
3. Alle basestationer i området sender den samme besked til en gruppe af modtagere på én gang. Stationerne er delt i fire hold, som sender efter tur.
4. Beskeden gentages. Modtageren viser den kun én gang, fordi den har et løbenummer.
5. Et udsnit af modtagerne kvitterer på tilfældige tidspunkter. Hvis alle svarede samtidig, ville svarene ødelægge hinanden.

Mister en basestation alle forbindelser, kan den sende beskeder videre, som den modtager fra nabostationen over LoRa. Det er langsomt og kræver egen udvikling, så det prøves først på Dogger.

## Beskeden

<!-- GENERERET:felter -->
| Felt | Byte |
|---|---|
| Version og type | 1 |
| Beskedens nummer | 2 |
| Hændelseskode | 1 |
| Alvor og handling | 1 |
| Regioner | 1 |
| Område, midtpunkt og radius | 7 |
| Tidspunkt | 4 |
| Gyldig i minutter | 2 |
| Løbenummer mod gentagelse | 4 |
| Reserveret | 1 |
| **I alt** | **24** |
<!-- /GENERERET -->

Modtageren har ordene i forvejen og kan derfor vise samme kode på dansk, let dansk, engelsk, som ikon, med lys og med vibration. En ny hændelsestype kræver en opdatering, så listen skal være gennemtænkt fra begyndelsen.

## Ægthed: det vigtigste valg

LoRaWAN beskytter beskeder til en gruppe med en nøgle, som alle modtagere i gruppen deler. Bliver én boks åbnet og nøglen læst, kan nogen i princippet sende et falsk varsel. Derfor lægger DPS sin egen digitale signatur oveni. Den fylder 64 byte og kan kontrolleres af boksen uden en hemmelig nøgle.

| Indstilling | Besked | Pakker | Sendetid pr. pakke | Tre udsendelser i alt |
|---|---|---|---|---|
| SF12 uden signatur | 24 byte | 1 | 1.974 ms | cirka 47 sek. |
| SF12 med signatur | 88 byte | 2 | 2.630 ms | cirka 126 sek. |
| **SF10 med signatur (valgt)** | 88 byte | 2 | 657 ms | cirka 32 sek. |
| SF9 med signatur | 88 byte | 1 | 554 ms | cirka 13 sek. |

SF er spredningsfaktoren. Et højt tal giver længere rækkevidde og længere sendetid. Tiderne er beregnet med den kendte formel for LoRa ved 125 kHz, kodning 4/5 og 13 byte hoved, og de følger grænsen for sendetid nedenfor. Tiden, hvor en batteridrevet modtager venter på næste lyttetidspunkt, er ikke medregnet.

## Frekvenser og regler

| Bånd | Højst sendetid | Højst effekt | Bruges til |
|---|---|---|---|
| 869,4-869,65 MHz | 10 % | 500 mW ERP | Varsler fra basestationer |
| 868,0-868,6 MHz | 1 % | 25 mW ERP | Kvitteringer og drift |

Tallene er slået op hos The Things Network for [EU868](https://www.thethingsnetwork.org/docs/lorawan/regional-parameters/eu868/) og [sendetid](https://www.thethingsnetwork.org/docs/lorawan/duty-cycle/index.html), som henviser til ETSI EN 300 220-2. De skal kontrolleres i standarden og hos den danske frekvensmyndighed, før der købes udstyr.

## Modtagere

<!-- GENERERET:modtagere -->
| Modtager | Til hvad? | Klasse |
|---|---|---|
| **Bavneboks i hjemmet** | Lys, lyd, vibration og stor tekst. Til borgere, der ikke får varsler på telefonen. | B, batteri |
| **Tavle på offentligt sted** | Havne, plejehjem, skoler og færgelejer. | C, strøm og reservebatteri |
| **Sirenestyring** | Kun som reservevej. Den ordinære styring er myndighedernes. | C, strøm og reservebatteri |
| **Redaktionsmodtager** | Syv redaktioner og Sendeafviklingen kan se, at beskeden er sendt. | C, strøm og reservebatteri |
<!-- /GENERERET -->

Klasse B lytter på aftalte tidspunkter og kan køre på batteri. Klasse C lytter hele tiden og kræver strøm. Hvor ofte klasse B skal lytte, er en afvejning mellem batteri og ventetid, som skal måles. Fjernopsætning af grupper er beskrevet af LoRa Alliance i [TS005](https://resources.lora-alliance.org/document/ts005-2-0-0-remote-multicast-setup). Dokumentet er ikke gennemgået i detaljer her.

## Byggeplan

<!-- GENERERET:net -->
| Region | Basestationer | Modtagere | Byggetrin |
|---|---|---|---|
| Nordjylland | 52 | 2.100 | 2 |
| Midtjylland | 84 | 3.900 | 2 |
| Syddanmark | 78 | 3.500 | 2 |
| Sjælland | 56 | 2.600 | 2 |
| Hovedstaden | 40 | 4.100 | 2 |
| Skåneland | 118 | 4.700 | 3 |
| Dogger | 6 | 310 | 1 |
| **I alt** | **434** | **21.210** |  |
<!-- /GENERERET -->

| Trin | Indhold | Varighed | Færdig når |
|---|---|---|---|
| 0. Afklaring | Myndigheder, frekvens, ansvar og økonomi | 3 måneder | Det er skriftligt aftalt, hvem der må udløse et varsel |
| 1. Dogger | 6 stationer, 310 modtagere, saltvand og tidevand | 4 måneder | 90 % modtager prøven tre måneder i træk |
| 2. Fem regioner | Stationer på sendemaster, vandtårne og færgelejer | 14 måneder | Dækning er målt i hver kommune, også i kældre |
| 3. Skåneland | Flest stationer på grund af skov og afstand | 10 måneder | En øvelse på 72 timer uden strøm, fiber og mobilnet er bestået |

Hver basestation får batteri til 72 timer, to forskellige forbindelser til netserverne og en lås. Placeringen begynder med DPS' egne master. Antallet er et skøn: Dækning kan ikke beregnes ved skrivebordet, men skal måles med en testsender i felten.

```mermaid
gantt
  dateFormat YYYY-MM
  axisFormat %Y
  section Forberedelse
  Afklaring og valg af udstyr :2027-04, 3M
  section Udbygning
  Trin 1 Dogger :2027-07, 4M
  Trin 2 Fem regioner :2027-11, 14M
  Trin 3 Skåneland :2029-01, 10M
  section Drift
  Månedlig prøve :2027-11, 24M
```

## Alternativer

| Alternativ | Styrke | Hvorfor ikke alene? |
|---|---|---|
| **Mobilvarsling** | Når næsten alle telefoner i et område | Kræver, at mobilnettet virker, og at man har en telefon |
| **Varsling i DAB+** | Kan vække modtagere fra standby og sende tale. Beskrevet i [ETSI TS 104 089 og TS 104 090](https://www.radioworld.com/tech-and-gear/digital-radio/automatic-wake-up-improves-dab-warnings) | Kræver nye radioer i hjemmene |
| **Sirener** | Høres udendørs af alle | Fortæller ikke, hvad der er sket |
| **NB-IoT** | Drives af andre | Samme svaghed som mobilnettet |

Varsling i DAB+ er den stærkeste konkurrent, fordi DPS allerede har sendenettet. Inden trin 2 bør de to prøves mod hinanden.

## Drift, som ofte bliver glemt

- Hvem skifter batterier i 21.000 bokse om fem år?
- Hvem opdager, at en boks står i et skab?
- Hvordan skiftes nøgler, uden at boksen skal sendes ind?
- En månedlig prøve skal kunne ses, men ikke skræmme nogen.

## Prøv det i simulatoren

Åbn **Bavnen**. Slå fiber og mobilnet fra, send en prøve, og se dækningen pr. region. Under "Besked og sendetid" kan signatur, spredningsfaktor og antal gentagelser ændres. Dækningen er en enkel model med antagne sandsynligheder og ikke en radioberegning.

# Integration

Rørposten er den fælles integrationsplatform. Den har tre dele: en hændelsesrygrad, en API-gateway og et katalog, hvor alle kan se, hvad der findes, og hvem der ejer det.

## Tre måder at tale sammen på

| Mønster | Bruges når | Eksempel |
|---|---|---|
| **Hændelse** | Noget er sket, og flere kan have brug for at vide det | `historie.godkendt.v1` får Forsiden til at gøre artiklen klar |
| **API-kald** | Et svar er nødvendigt med det samme | Tavlen spørger Hjemmel: "Må vi sende dette på DPS Lup kl. 21?" |
| **Mediefil** | Store filer skal flyttes | Værkstedet får en midlertidig adresse til filen i Magasinet. Selve filen går aldrig over Rørposten |

Hændelserne følger CloudEvents-formatet. Synkrone API'er beskrives med OpenAPI og hændelser med AsyncAPI.

## Fra tip til skærm

```mermaid
sequenceDiagram
  participant K as Kilden
  participant P as Pulten
  participant R as Rørposten
  participant F as Forsiden
  participant M as Måleren
  K->>R: tip.verificeret.v1
  R->>P: opret udkast
  Note over P: Journalist skriver<br/>En anden godkender
  P->>R: historie.godkendt.v1
  R->>F: gør artikel klar
  Note over F: Redaktør udgiver
  F->>R: historie.udgivet.v1
  R->>M: tæl brug
  R->>P: marker som udgivet
```

## Regler for hændelser

1. **Navngiv det, der er sket**, på dansk og i datid: `plan.aendret.v1`, ikke `opdater-plan`.
2. **Én ejer pr. hændelse.** Kun ejeren må udgive og ændre den.
3. **Nye felter må tilføjes. Alt andet kræver en ny version**, og den gamle lever i mindst seks måneder.
4. **Modtagere skal tåle gentagelser.** Samme hændelse kan komme to gange og må kun virke én gang.
5. **Ingen personoplysninger i selve hændelsen.** Send et id, og lad modtageren slå op, hvis den har adgang.

Alle hændelser står i [hændelseskataloget](haendelseskatalog.md).

## Når Rørposten er nede

Afsendere gemmer hændelser i en lokal udbakke og sender dem, når forbindelsen er tilbage. Modtagere, der er nede, får deres hændelser fra køen i den oprindelige rækkefølge. Sirenen har egne direkte forbindelser til Masten og Forsiden og er derfor uafhængig.

Det kan prøves i simulatoren: Slå Rørposten fra i Vagttårnet, udgiv noget, og slå den til igen.

## Eksterne parter

| Part | Udveksler | Vej |
|---|---|---|
| Nyhedsbureauer | Telegrammer og billeder | API til Kilden |
| Udenlandske broadcastere | Programmer, live-signaler og nyhedsindslag | Filmodtagelse og sikre videoforbindelser |
| Eksterne producenter | Færdige programmer og metadata | Leveringsportal i Værkstedet |
| Tonekassen | Spillet musik | Daglig indberetning fra Pladetasken |
| Myndigheder | Varsling | Særskilt, dobbelt forbindelse til Sirenen |
| Rigsdagen | Det vedtagne vejr | Underskrevet dokument, torsdag aften |
| Kronborg | Holger-niveau | Måling hvert 10. sekund |

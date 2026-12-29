# Platform og drift

## Hvor kører hvad?

DPS bruger en kombination af offentlig cloud og to egne datacentre. Valget afhænger af, hvad der sker, hvis forbindelsen til omverdenen forsvinder.

```mermaid
flowchart TB
  subgraph sky[Offentlig cloud i EU]
    web[Forsiden, Strømmen, Nøglen]
    dat[Måleren, Bisidderen]
    std[Standardsystemer som tjeneste]
  end
  subgraph kalk[DC Kalk, Mønsted]
    m1[Masten A]
    ark[Magasinet, original]
    r1[Rørposten, kerne]
  end
  subgraph klint[DC Klint, Höganäs]
    m2[Masten B]
    ark2[Magasinet, kopi]
    r2[Rørposten, kerne]
  end
  sirene[Sirenen<br/>egen strøm og egne linjer]
  sky <--> kalk
  sky <--> klint
  kalk <==>|adskilte fiberveje| klint
  sirene ==> m1
  sirene ==> m2
```

- **Offentlig cloud:** Publikumsflader og analyse, hvor belastningen svinger meget.
- **Egne datacentre:** Playout, arkiv og integrationskerne, som skal virke uden internet.
- **Regionale redaktioner:** Lidt lokalt udstyr, så hver region kan sende i 24 timer uden forbindelse. Udstyret på Dogger er monteret under loftet.

DC Kalk deler køling med et ostelager. Aftalen er god for begge parter, men serverhallen lugter svagt af havarti.

## Fælles platform

Produktteams får en færdig vej til produktion (gyldne stier): kodelager, byggelinje med SBOM og signering, containerplatform, automatiske afhængighedsopdateringer, hemmeligheder, overvågning og omkostningsoverblik. Infrastruktur beskrives som kode og ændres gennem samme godkendelse som anden kode. Læs mere om samspillet mellem DevEx, DevOps og CVE-håndtering i [DevEx, DevOps og cybersikkerhed](devex-devops-og-cybersikkerhed.md).

## Kritikalitet

| Klasse | Eksempler | Mål for genopretning | Højst tab af data |
|---|---|---|---|
| **A: sendekritisk** | Masten, Sirenen, Rørposten | 1 minut | Intet |
| **B: forretningskritisk** | Hjemmel, Kilden, Husholdningen | 4 timer | 15 minutter |
| **C: vigtig** | Måleren, Postkassen, Nikket | Næste hverdag | 24 timer |

Klassen for hvert system står i [systemkataloget](systemkatalog.md).

## Når noget går i stykker

| Det her fejler | Så sker der dette |
|---|---|
| Rørposten | Hændelser lægges i kø. Masten fortsætter efter den seneste plan. |
| Portvagten | Arbejdszonen er låst. Sendezonen fortsætter med egne brugere. |
| Tavlen | Masten har altid de næste 24 timer lokalt. |
| Magasinet | Kommende programmer er allerede kopieret til Masten. |
| Hjemmel | Tavlen bruger sidste kendte svar og viser en advarsel. |
| Masten A | Masten B overtager. Hvis begge fejler, vises Pausekartoflen fra senderne. |
| Internettet | Antenne-tv og radio fortsætter. |
| Et leveringsnet | Afspilleren skifter til det næste. Se [sendekæden](sendekaede.md). |
| Tolken | Færdige spor er allerede hos Masten. Live får automatisk tekst med mærkning. |
| Begge ben i samme led | En [nødsendeplan](noedsendeplaner.md) tages i brug. |

## Drift og vagt

Vagttårnet samler målinger, logs og spor med OpenTelemetry. Teams har egne mål for driftskvalitet. Ændringer til klasse A-systemer må ikke ske mellem kl. 18.30 og 19.30, under vejrforlig eller juleaften.

Fejl uden kendt årsag følger denne rækkefølge: seneste ændring, kapacitet, netværk, leverandør, døren til ostelageret.

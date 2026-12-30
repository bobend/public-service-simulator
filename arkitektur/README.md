# It-arkitektur for DPS

DPS begynder forfra. Efter [Grønmarksbeslutningen](../wiki/historie.md#grønmarksbeslutningen) i 2024 er al it bygget på bar mark, og kun arkivet, kontrakterne og kartoflen er taget med. Beskrivelsen bruges til at afprøve arkitekturidéer. Dette er målarkitekturen: hvad systemerne gør, hvem der ejer dem, og hvordan de arbejder sammen.

**Status:** fjerde udkast. Systemnavnene er fiktive. Standarder og arkitekturmønstre er virkelige, men dimensionering, priser og valg er antagelser, der skal udfordres.

## Arkitekturen på ét minut

- **26 systemer i otte domæner.** Hvert system har én ejer i forretningen og ét produktteam.
- **Én fælles rygrad.** Systemer taler sammen gennem hændelser og API'er på Rørposten, aldrig direkte i hinandens databaser.
- **Indhold oprettes én gang.** En historie eller et program har ét id fra idé til arkiv og udgives til alle flader.
- **Sendefladen kan stå alene.** Masten, Sirenen og Bavnen virker, selv om resten af it-miljøet er nede.
- **Standard først.** DPS bygger kun selv der, hvor public service-opgaven er særlig: vejr, anbefalinger og beredskab.

## Domænerne

```mermaid
flowchart TB
  subgraph skabe[Skabe]
    red[Redaktion<br/>Kilden, Pulten, Vejrhanen]
    plan[Planlægning og rettigheder<br/>Kurven, Hjemmel, Tavlen]
    medie[Medieproduktion<br/>Magasinet, Værkstedet,<br/>Tolken, Pladetasken, Nøgleskabet]
  end
  subgraph naa[Nå ud]
    send[Udsendelse<br/>Masten, Strømmen,<br/>Sirenen, Bavnen]
    publ[Publikum<br/>Forsiden, Opslaget, Nøglen,<br/>Nikket, Postkassen]
  end
  subgraph styre[Forstå og styre]
    data[Data og AI<br/>Måleren, Bisidderen]
    virk[Virksomhed<br/>Husholdningen]
  end
  red --> medie --> send
  plan --> send
  red --> publ
  send --> data
  publ --> data
  data -.indsigt.-> plan
  virk --- plan
  fund[[Fundament: Rørposten, Portvagten, Vagttårnet]]
  skabe --- fund
  naa --- fund
  styre --- fund
```

I simulatoren findes kortet i en klikbar udgave under **Systemkort**.

## Læs videre

| Dokument | Svarer på |
|---|---|
| [Principper](principper.md) | Hvilke regler styrer valgene? |
| [Systemkatalog](systemkatalog.md) | Hvilke systemer er der, og hvem ejer dem? |
| [Integration](integration.md) | Hvordan arbejder systemerne sammen? |
| [Hændelseskatalog](haendelseskatalog.md) | Hvilke hændelser udveksles? |
| [Medieflow](medieflow.md) | Hvordan kommer indhold fra idé til skærm og højttaler? |
| [Domænemodel](domaenemodel.md) | Hvordan hænger værker, serier, indslag, billeder, lyd, video, råmateriale, samsendinger, sendeplaner og nyheder sammen? |
| [Indholdsmodel](indholdsmodel.md) | Hvordan bruges én historie i radio, tv, web, temasider og på sociale medier? |
| [Planlægning](planlaegning.md) | Hvordan planlægges kanaler, samsendinger, flow og on demand sammen? |
| [Live og events](live-og-events.md) | Hvordan blandes live og forproduceret, og hvordan planlægges events? |
| [Tilgængelighed](tilgaengelighed.md) | Hvordan virker undertekster, synstolkning, tegnsprog og oplæsning? |
| [Sendekæde og CDN](sendekaede.md) | Hvordan virker live-afvikling, continuity og medie-CDN? |
| [Rettidige klokker](rettidig-tid.md) | Hvordan rammer noget samme sekund hos alle, når sendekæden ikke kan? |
| [Børn og digitale flader](boern.md) | Hvilke særlige krav gælder for DPS Pjat og Halvstor? |
| [Transkoderplatformen](transkodning.md) | Hvordan bliver én fil til mange udgaver? |
| [Medieanalyse](medieanalyse.md) | Hvordan bruges transkription og multimodal analyse? |
| [Arkiv og kulturarv](arkiv-og-kulturarv.md) | Hvordan bruges arkivet til research, og hvordan udveksles historisk indhold med Det Kongelige Bibliotek? |
| [Nødsendeplaner](noedsendeplaner.md) | Hvad sender vi, når det normale ikke virker? |
| [Beredskabsnet på LoRa](beredskabsnet.md) | Hvordan kan et net til korte varsler bygges? |
| [Arkitekturvalg](arkitekturvalg.md) | Hvilke valg kan prøves mod hinanden? |
| [Data og AI](data-og-ai.md) | Hvordan bruger DPS data og AI ansvarligt? |
| [Platform og drift](platform-og-drift.md) | Hvor kører det, og hvad sker der ved nedbrud? |
| [DevEx, DevOps og cybersikkerhed](devex-devops-og-cybersikkerhed.md) | Hvordan holder DevEx, DevOps og cybersikkerhed DPS' systemer sikre og opdaterede mod CVE'er? |
| [Sikkerhed og beredskab](sikkerhed-og-beredskab.md) | Hvordan beskyttes kilder, borgere og sendeflade? |
| [Beslutninger](beslutninger.md) | Hvad har vi valgt, og hvad har vi valgt fra? |
| [Køreplan](koereplan.md) | I hvilken rækkefølge bygges det? |

## De bærende tal

Tallene er fiktive og bruges til at dimensionere.

| Emne | Antagelse |
|---|---|
| Samtidige lineære kanaler | 15 (4 tv, 4 landsdækkende radio, 7 regionale) |
| Samtidige streamere, normal aften | 180.000 |
| Samtidige streamere, spidsbelastning | 1,4 mio. (vejrforlig i en ferieuge) |
| Nye historier pr. døgn | 350 |
| Nyt materiale pr. døgn | 900 timer video og lyd |
| Arkiv | 28 petabyte, inklusive 31 bånd uden papirer |
| Hændelser på Rørposten | 40 mio. pr. døgn, mest afspilningsdata |

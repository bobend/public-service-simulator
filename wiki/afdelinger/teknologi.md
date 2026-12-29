<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->
# DPS Teknologi

DPS Teknologi bygger og driver it og medieteknologi. Organisationen består af produktteams, som ejer deres systemer fra idé til drift, og platformteams, som gør det let at gøre det rigtige.

| | |
|---|---|
| Ledes af | Mikkel Rønnebæk, teknologidirektør |
| Ansatte | 310 |
| Budget 2027 | 400 mio. kr. |

## Enheder

```mermaid
flowchart LR
  d["DPS Teknologi<br/>310 ansatte"]
  d --> e0["Arkitektur og integration"]
  d --> e1["Platform og drift"]
  d --> e2["Medieteknologi"]
  d --> e3["Data og AI"]
  d --> e4["Cybersikkerhed"]
  d --> e5["Digital arbejdsplads"]
  d --> e6["Automatisering"]
```

| Enhed | Funktion |
|---|---|
| **Arkitektur og integration** | Ejer målarkitekturen og Rørposten. |
| **Platform og drift** | Cloud, to datacentre, netværk og Vagttårnet. |
| **Medieteknologi** | IP-studier, sendekæde, transkodning, CDN og Magasinet. |
| **Data og AI** | Dataplatform, analyser og Bisidderen. |
| **Cybersikkerhed** | Adgang, overvågning og hændelseshåndtering. |
| **Digital arbejdsplads** | Pc, telefon, samarbejde og servicedesk. |
| **Automatisering** | Fjerner manuelle trin og de regneark, der dækker over dem. |

## Hverdagen

Teams tager selv vagten for de systemer, de bygger. Arkitektur og integration holder åbent hus hver onsdag, hvor alle kan få en beslutning eller en bolle.

## Samspil

- Rørposten forbinder alle systemer.
- Vagttårnet viser drift på tværs, også fra DPS Produktion.
- Platform, DevEx og cybersikkerhed holder alle 26 systemer opdaterede mod CVE’er gennem fælles byggelinjer, SBOM’er og faste patch-frister.
- Hvert forretningssystem har en systemejer i den afdeling, der bruger det.

## Systemer, afdelingen ejer

- [Magasinet](../../arkitektur/systemkatalog.md#magasinet): mediebibliotek og arkiv
- [Værkstedet](../../arkitektur/systemkatalog.md#vaerkstedet): medieforarbejdning
- [Strømmen](../../arkitektur/systemkatalog.md#stroemmen): streamingplatform
- [Måleren](../../arkitektur/systemkatalog.md#maaleren): dataplatform og publikumsindsigt
- [Bisidderen](../../arkitektur/systemkatalog.md#bisidderen): medieanalyse og ai-assistance
- [Rørposten](../../arkitektur/systemkatalog.md#roerposten): hændelser og integration
- [Portvagten](../../arkitektur/systemkatalog.md#portvagten): identitet og adgang
- [Vagttårnet](../../arkitektur/systemkatalog.md#vagttaarnet): overvågning og servicedesk

## Kendt for

Arkitekturens åbne hus har løst flere integrationsproblemer end nogen workshop. Bollerne får en del af æren.

[Tilbage til organisationen](../organisation.md)

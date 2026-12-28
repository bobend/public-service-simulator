# Sikkerhed og beredskab

Tre ting skal beskyttes særligt: sendefladen, kilderne og borgernes tillid.

## Zoner

| Zone | Indhold | Adgang |
|---|---|---|
| **Sendezone** | Masten, Sirenen, Bavnen, studier | Kun fra betroede arbejdspladser og med lokale brugere, som virker uden Portvagten. Ingen direkte vej til internettet |
| **Kildezone** | Anonyme tip og følsomt materiale | Navngivne personer. Egne nøgler, som drift ikke har |
| **Arbejdszone** | Redaktion, planlægning, økonomi | Ét login med stærk godkendelse og kendt enhed |
| **Publikumszone** | Web, apps, login | Åben udadtil, adskilt indadtil |
| **Spærret arkiv** | Materiale med ukendte rettigheder | Arkivarer. Ingen afspilning eller deling |

Adgang afhænger af person, rolle, enhed og situation, ikke af hvilket netværk man sidder på. Adgang med udvidede rettigheder er tidsbegrænset og logges.

## Rammer

Arkitekturen er tegnet efter kravene i NIS2 og GDPR og efter ISO 27001 som ledelsessystem. Om DPS formelt er omfattet af alle krav, er en juridisk vurdering, som ikke er foretaget i universet.

## Trusler, vi tegner efter

| Trussel | Svar |
|---|---|
| Overtagelse af sendefladen | Adskilt sendezone, to-personers frigivelse, signerede ændringer |
| Løsepengevirus | Kopier, der ikke kan ændres, og øvet genopretning |
| Falsk indhold i DPS' navn | Oprindelsesmærkning og offentlig verificering |
| Kompromitteret leverandør | Mindst mulig adgang, overvågning, SBOM-krav og exitplan |
| Kendte sårbarheder (CVE'er og 0-dage) | Fælles SBOM-register, automatisk opdatering, faste patch-frister (24 t. ved aktiv udnyttelse) og segmentering — se [DevEx, DevOps og cybersikkerhed](devex-devops-og-cybersikkerhed.md) |
| Overbelastning ved store nyheder | Automatisk skalering og en let nødforside |

## Varsling med Sirenen

```mermaid
sequenceDiagram
  participant My as Myndighed
  participant A as Vagthavende
  participant B as Anden godkender
  participant S as Sirenen
  participant M as Masten, Forsiden og Bavnen
  My->>A: Anmoder om meddelelse
  A->>S: Opretter tekst og område
  B->>S: Kontrollerer og frigiver
  S->>M: Afbryder kanaler, viser banner og vækker modtagere
  M-->>S: Hver vej melder, om varslet er sendt
  Note over S,M: Mål: under 1 minut fra frigivelse
  My->>A: Faren er drevet over
  A->>S: Afblæser
```

I simulatoren opretter vagthavende varslet, og redaktionschefen er den anden godkender.

Sirenen har egen strøm, egne linjer og ingen afhængighed af Rørposten eller Portvagten. Tv og radio, web og Bavnen får hver sin besked. Svigter den ene vej, fortsætter de andre, og Sirenen viser, hvad der ikke når frem. Myndigheden har ansvar for indholdet. DPS har ansvar for, at det når frem.

Bliver sendefladen selv ramt, bruges en af de seks [nødsendeplaner](noedsendeplaner.md). Er strøm, mobilnet og internet væk, kan [Bavnen](beredskabsnet.md) sende korte varsler over LoRa.

## Øvelser

- **Hver måned:** Gendannelse af et tilfældigt klasse A-system.
- **Hvert kvartal:** En dag uden Rørposten.
- **Hver måned:** Stille prøve af Bavnen og én nødsendeplan læst højt fra papir.
- **Maj og november:** Fuld prøve af Sirenen, varslet på forhånd.
- **Hvert femte år:** Øvelse Holger. Alle kanaler, alle regioner og ingen Rørpost.

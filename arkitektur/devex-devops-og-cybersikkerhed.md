# DevEx, DevOps og cybersikkerhed (CVE-styring)

DPS bygger og driver 26 systemer i en blanding af offentlig cloud i EU, to egne datacentre (DC Kalk og DC Klint) og specialiseret sendeudstyr i studier og regioner. Sikkerhed kan ikke klistres på til sidst som en manuel godkendelse dagen før lancering. Derfor arbejder **DevEx**, **DevOps** og **Cybersikkerhed** sammen efter ét hovedprincip:

> Gør den sikre og opdaterede vej til den letteste vej for hvert produktteam.

## 1. Tre roller i samme kæde

| Område | Hovedansvar | Leverer til produktteams |
|---|---|---|
| **DevEx (Developer Experience)** | Gør daglig udvikling hurtig, ensartet og svær at gøre forkert | Gyldne skabeloner (golden paths), lokale udviklingsmiljøer, automatiske afhængigheds-PR'er, indbygget sikkerhedsfeedback i editor og pull requests |
| **DevOps og platform** | Automatiserer byg, test, infrastruktur og udrulning uden at forstyrre sendefladen | Fælles CI/CD-byggelinje, infrastruktur som kode (IaC), signerede containerimages, SBOM-generering, canary-udrulning og overvågning i [Vagttårnet](systemkatalog.md#vagttaarnet) |
| **Cybersikkerhed (AppSec / SecOps / SOC)** | Sætter sikkerhedskrav, følger trusselsbilledet og styrer CVE-håndtering på tværs | Centralt SBOM- og aktivregister, løbende CVE- og trusselsindtag, risikovurdering, 24/7 overvågning, penetrationstests og nødpatching |

Produktteams i [DPS Teknologi](../wiki/afdelinger/teknologi.md) ejer deres egne systemer fra idé til drift — inklusive ansvaret for at lukke sårbarheder i egen kode og egne afhængigheder. Platform- og sikkerhedsteams fjerner friktionen, så opdateringer sker løbende og automatisk i stedet for i panik.

---

## 2. DevEx: Sikkerhed bygget ind i udviklerens hverdag

- **Gyldne stier (Golden Paths):** Når et team opretter en ny tjeneste, starter det fra en vedligeholdt skabelon, der allerede indeholder:
  - hærdet basis-containerimage, som platformteamet genbygger og patcher hver uge
  - fælles autentificering mod [Portvagten](systemkatalog.md#portvagten)
  - strukturerede logs, metrikker og spor (OpenTelemetry) til [Vagttårnet](systemkatalog.md#vagttaarnet)
  - standardiserede sikkerhedstjek i pull requests
- **Løbende små opdateringer frem for store oprydninger:** Automatiske opdateringsbots (svarende til Renovate/Dependabot) åbner dagligt små pull requests for nye biblioteks-, runtime- og basisimage-versioner. Patch- og minor-opdateringer med grønne automatiske tests kan flettes hurtigt, så gæld ikke hober sig op.
- **Tidlig feedback (Shift Left):** Udviklere får direkte tilbagemelding i editor og pull request ved:
  - lækkede nøgler eller tokens (secret scanning før commit og i repo)
  - statisk kodeanalyse (SAST)
  - sårbare tredjepartspakker (SCA)
  - fejlkonfiguration i infrastrukturkode (IaC-scanning)
- **Ingen faste nøgler:** Hemmeligheder ligger aldrig i kildekode eller konfigurationsfiler. Byggelinjer og tjenester bruger kortlivede identitetstokens (OIDC) og central hemmelighedsstyring med automatisk nøglerotation.

---

## 3. DevOps: Sikker leveringskæde og uforanderlig drift

Hver ændring fra kode til drift passerer gennem den fælles byggelinje:

```mermaid
flowchart LR
  k[Kode og IaC<br/>i pull request] --> t[Automatiske tests,<br/>SAST, SCA og secret-tjek]
  t --> b[Reproducerbart byg<br/>og SBOM i CycloneDX]
  b --> s[Imagescanning og<br/>kryptografisk signering]
  s --> p{Politik-kontrol<br/>ved udrulning}
  p -->|signeret og uden blokerende CVE| u[Canary eller Blue-Green<br/>udrulning]
  p -->|usigneret eller kritisk CVE| x[Afvises automatisk]
  u --> v[Vagttårnet og SIEM<br/>runtime-overvågning]
```

### Centrale mekanismer

1. **Software Bill of Materials (SBOM) på alt:** Ved hvert byg genereres en fuld komponentliste (CycloneDX/SPDX) over alle biblioteker, styresystemspakker og containere. SBOM'en gemmes centralt, så DPS på få minutter kan se præcis hvilke systemer der bruger en nyopdaget sårbar pakke.
2. **Signering og admission control:** Containerimages og udrulningspakker signeres kryptografisk i byggelinjen (SLSA/Sigstore-mønster). Containerplatformen afviser ved udrulning ethvert image, der ikke er bygget og signeret af DPS' egen byggelinje.
3. **Uforanderlig infrastruktur (Immutable Infrastructure):** Servere, Kubernetes-noder og netværkskonfiguration i både EU-cloud og DC Kalk/DC Klint beskrives som kode og udskiftes ved genbyg frem for manuel patching direkte på kørende maskiner. Det forhindrer konfigurationsskred og sikrer, at kendte OS-CVE'er forsvinder over hele flåden på én gang.
4. **Sikker udrulning uden nedetid:**
   - Publikums- og forretningssystemer (klasse B og C) udrulles med canary- eller blue/green-skift og automatisk tilbagerulning, hvis fejlrate eller svartid stiger i Vagttårnet.
   - Klasse A-systemer (sendekritiske) ændres ikke mellem kl. 18.30 og 19.30, under Vejrforliget eller juleaften — undtagen gennem den aftalte **nødpatch-procedure** ved aktivt udnyttede 0-dagssårbarheder.
5. **Særlig opdateringsgang for sendezonen (OT og broadcast-udstyr):** Studier, afviklingsudstyr i Masten, Sirenen og Bavnen kører i en adskilt sendezone uden direkte internetadgang og indeholder specialiseret hardware og firmware fra leverandører. Opdateringer afprøves først i en isoleret **sende-sandkasse**, og udrulning i drift sker **ét ben ad gangen** (først Ben B i DC Klint, derefter verificeret skift og opdatering af Ben A i DC Kalk), så sendekæden altid har et rent og gennemtestet reserveben.

---

## 4. Cybersikkerhed og systematisk CVE-håndtering

At holde systemer opdaterede mod CVE'er handler ikke kun om at tælle sårbarheder, men om at kende alle aktiver, vurdere den reelle risiko og lukke hullerne inden for faste tidsfrister.

### Overblik over aktiver og løbende scanning

- **Fælles aktiv- og SBOM-register:** Alle 26 systemer, egenudviklede tjenester, købte standardprodukter (COTS/SaaS), operativsystemer, netværksudstyr og broadcast-enheder er registreret med ejerteam, sikkerhedszone og kritikalitetsklasse (A, B eller C).
- **Flere uafhængige kilder til CVE'er:** Sikkerhedsplatformen henter løbende nye sårbarheder fra NVD, CISA KEV (kendte aktivt udnyttede sårbarheder), europæiske/nationale CERT-varsler (herunder CFCS) samt direkte leverandør-advisories for broadcast- og netværksudstyr.
- **Løbende runtime-scanning:** Selv om en tjeneste ikke har været genbygget i flere uger, matches dens gemte SBOM og kørende containere hver dag mod nye CVE'er. Når en ny kritisk CVE offentliggøres, oprettes der automatisk en sag hos det ansvarlige produktteam og en advarsel i sikkerhedsoverblikket.

### Risikobaseret prioritering

Et CVSS-tal alene afgør ikke rækkefølgen. DPS prioriterer sårbarheder efter fire faktorer:

1. **Aktiv udnyttelse:** Findes sårbarheden i KEV-lister eller med høj sandsynlighed for udnyttelse (EPSS), eller er der tale om en 0-dag?
2. **Eksponering:** Sidder komponenten i **Publikumszonen** mod det åbne internet, i **Arbejdszonen**, i den følsomme **Kildezone** eller bag segmentering i **Sendezonen**?
3. **Systemets kritikalitet og data:** Kan sårbarheden true sendefladen (klasse A), kildebeskyttelsen i Kilden eller persondata i Nøglen?
4. **Kompenserende kontroller:** Kan angrebsvejen straks lukkes midlertidigt (f.eks. WAF-regel, netværksblokering eller slukket funktion), mens den rigtige patch bygges og testes?

### Faste frister (SLA'er) for CVE-lukning

| Alvorlighed og kontekst | Indledende afbødning | Frist for fuld rettelse i drift | Eskalering ved overskridelse |
|---|---|---|---|
| **Kritisk, aktivt udnyttet (KEV / 0-dag)** | Straks (inden for 4 timer via WAF, isolering eller nødpatch) | **24 timer** | Sikkerhedsvagt og direktør for DPS Teknologi |
| **Kritisk (CVSS ≥ 9,0), eksponeret** | Inden for 24 timer | **72 timer** | CISO og systemejer |
| **Høj (CVSS 7,0–8,9)** | Vurderes inden for 48 timer | **7 dage** (eksponeret) / **14 dage** (intern) | Produktområdechef og AppSec |
| **Mellem (CVSS 4,0–6,9)** | Planlægges i næste sprint | **30 dage** | Automatisk påmindelse i teamets tavle |
| **Lav (CVSS < 4,0)** | Automatisk afhængigheds-PR | **90 dage** | Samles i kvartalsvis status |

### Når leverandøren endnu ikke har en patch

I broadcast-verdenen findes specialudstyr og købte produkter, hvor en producent bruger uger på en sikkerhedsopdatering — eller hvor opdateringen kræver planlagt omlægning af et studie. Her gælder en fast undtagelsesproces:

1. **Kompenserende foranstaltninger straks:** Netværkssegmentering strammes (kun tilladte porte/værter), WAF/IDS-regler aktiveres, overflødige tjenester slukkes, og logning til SIEM skærpes.
2. **Tidsbegrænset risikoundtagelse:** Systemejer og Cybersikkerhed godkender en skriftlig undtagelse med udløbsdato (højst 30 dage ad gangen) og konkret opfølgningsplan over for leverandøren.
3. **Kontraktkrav til leverandører:** Alle nye indkøb i [Husholdningen](systemkatalog.md#husholdningen) og [Kurven](systemkatalog.md#kurven) stiller krav om SBOM-levering, klare patch-frister for kritiske CVE'er og ret til sikkerhedstest.

---

## 5. Kontinuerlig verifikation, SOC og øvelser

- **24/7 sikkerhedsovervågning (SOC/SIEM):** Sikkerhedslogs fra Portvagten, cloud-platformen, DC Kalk, DC Klint og sendezonen samles i et separat, skrivebeskyttet loglager adskilt fra almindelig drift, så en angriber ikke kan slette sine spor.
- **Løbende sikkerhedstest:** Årlige uafhængige penetrationstests af Publikumszonen (dps.example, apps, Nøglen) og Kildezonen samt målrettede red-team-øvelser mod samspillet mellem Arbejdszone og Sendezone.
- **Ansvarlig offentliggørelse (`security.txt`):** Eksterne sikkerhedsforskere har en tydelig, krypteret indrapporteringsvej på dps.example med fast kvitteringsfrist.
- **Måling uden syndebukke:** Cybersikkerhed offentliggør hver måned nøgletal pr. produktområde — tid til patch (MTTR), andel af tjenester på opdateret basisimage og antal overskredne CVE-frister — så teams kan få hjælp fra platform og DevEx, hvis noget bremser opdateringerne.

Til statistikken hører, at kaffemaskinen i nødstudiet i gang F i Mønsted fortsat er det eneste udstyr i DPS med nul registrerede CVE'er siden 1998 — primært fordi den ikke har netadgang. Den årlige sikkerhedsgennemgang af DC Kalk kontrollerer dog fortsat både adgangskort, logfiler og låsen på døren til ostelageret.

## Læs videre

- [Sikkerhed og beredskab](sikkerhed-og-beredskab.md)
- [Platform og drift](platform-og-drift.md)
- [Sendekæde og CDN](sendekaede.md)
- [DPS Teknologi](../wiki/afdelinger/teknologi.md)

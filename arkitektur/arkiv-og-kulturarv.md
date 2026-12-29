# Arkiv, research og kulturarv med Det Kongelige Bibliotek

DPS' arkiv i [Magasinet](systemkatalog.md#magasinet) rummer 28 petabyte radio, tv, billeder, artikler og udvalgt råmateriale tilbage til fælleslytningens begyndelse i 1924. Arkivet har to lige vigtige opgaver: Det er redaktionernes daglige hukommelse til research og genbrug, og det er en del af Danmarks fælles kulturarv, som bevares og udveksles med **Det Kongelige Bibliotek (KB)**.

![DC Kalk og Magasinet i Mønsted Kalkgruber, hvor DPS' primære mediearkiv opbevares ved otte grader](../simulator/billeder/bygning-moensted-dc-kalk.jpg)
*Magasinet har sin primære fysiske opbevaring i DC Kalk i Mønsted Kalkgruber og spejles løbende til DC Klint i Höganäs.*

## 1. Arkivets lag og bevaringsprincipper

For at journalister kan søge hurtigt uden at flytte terabyte-store masterfiler, er Magasinet opdelt i fire lag:

| Lag | Indhold | Formål | Placering |
|---|---|---|---|
| **Aktiv produktion** | I gangværende programmer, råmateriale og arbejdskopier | Hurtig redigering i klippesuiter og Pulten | DC Kalk + DC Klint |
| **Research- og proxylag** | Lav-bitrate video- og lydkopier med synkroniseret tidskode, stillbilleder og søgeindeks | Øjeblikkelig gennemsyn for journalister, tilrettelæggere og arkivarer | Egne datacentre |
| **Langtidsarkiv (master)** | Ukomprimerede eller tabsfri mastere (IMF/MXF, FFV1, PCM-lyd, TIFF), as-run-optagelser og web-arkiver | Bevarelse i årtier med løbende checksum-verificering (fixity) | DC Kalk (objektlager + LTO-bånd) spejlet i DC Klint |
| **Spærret arkiv** | Materiale med ukendte rettigheder — herunder de 31 resterende bånd på [Hylde 37](../wiki/hylde-37.md) | Teknisk bevaring uden afspilning, deling eller AI-analyse | Adskilt sikkerhedszone i Mønsted |

Ikke alt materiale bevares for evigt. Alle udsendte programmer (as-run), udvalgte nyhedsindslag, publicerede artikler og temasider samt historisk værdifulde begivenheder arkiveres permanent. Almindeligt råmateriale uden blivende værdi får en automatisk slettefrist af hensyn til persondata og lagerøkonomi, medmindre en redaktør eller arkivar aktivt udtager klip til langtidsbevaring.

---

## 2. Sådan bruges arkivet til redaktionel research

Når en redaktion dækker et nyt vejrforlig, en stormflod eller en gammel politisk sag, skal den kunne finde tidligere udtalelser, billeder og sammenhænge på få minutter.

```mermaid
flowchart LR
  j[Journalist eller researcher] --> s[Søgning i Magasinet<br/>metadata + Bisidderens tidslinje]
  s --> p[Gennemsyn i proxy<br/>med tidskode og udskrift]
  p --> h{Rettighedstjek<br/>i Hjemmel}
  h -->|grøn: fri| u[Del-udtagning<br/>kun ind/ud-tidskode i masterkvalitet]
  h -->|gul: kræver clearing| c[Bestilling til<br/>Jura og rettigheder]
  h -->|rød / ved ikke| x[Spærret for genbrug<br/>kan evt. bruges som baggrundsviden]
  u --> k[Leveres til Pulten<br/>eller klippesuite med arkiv-id]
```

### Arbejdsgangen i praksis

1. **Kombineret søgning:** Søgefeltet i Magasinet samler både redaktionelle **EBUCore-metadata** (titel, serie, værks-id, sendetidspunkt, region, medvirkende, emneord) og **Bisidderens** tidskodede lag fra [medieanalysen](medieanalyse.md) (tale til tekst, talerskift, tekst i billedet/OCR og beskrivelse af scener). En journalist kan derfor søge efter både *"Vejrforlig 1998"* og *"båd ved Doggerhavn + ordet telefonnet"*.
2. **Øjeblikkeligt gennemsyn på proxy:** Søgeresultatet åbner lav-bitrate arbejdskopier direkte i browseren med klikbar udskrift. Hvert citat peger ned på sekundet i den originale optagelse, så journalisten altid hører og verificerer originalen.
3. **Indbygget trafiklys for rettigheder:** Magasinet spørger [Hjemmel](systemkatalog.md#hjemmel) allerede i søgeresultatet:
   - **Grøn:** Egenproduktion med frie rettigheder til genbrug på den valgte flade.
   - **Gul:** Indkøbt materiale, arkivmusik eller eksterne rettighedshavere — kræver clearing eller betaling før genudsendelse.
   - **Rød / "Ved ikke":** Må ikke bruges i udsendelser eller på web. Materiale på [Hylde 37](../wiki/hylde-37.md) dukker slet ikke op i redaktionens afspiller.
4. **Del-udtagning (partial restore):** I stedet for at hente en hel to-timers udsendelse fra båndlageret markerer journalisten ind- og ud-tidskode på proxyen. Magasinet henter kun de ønskede 45 sekunder i fuld masterkvalitet og leverer dem direkte til Pulten eller klippesuiten med tilhørende kildehenvisning, rettighedsnote og originalt `dps:medie:*`-id.
5. **Samarbejde med arkivarerne i Mønsted:** Ved historiske forespørgsler før 1990, svære rettighedskæder eller udvalgte bånd, der endnu kun er registreret på papir eller kartotekskort, kobles redaktionen direkte på arkivarerne i Mønsted — herunder Bodil Mulvad, som stadig kender flere hyldemetre udenad end nogen søgemaskine.
6. **Redaktionel og etisk kontrol:** Selv når et arkivklip er teknisk og juridisk frit, vurderer redaktionen altid kontekst og privatliv (f.eks. når private borgere fra et 20 år gammelt indslag genbruges i en ny sag). Materiale fra **kildezonen** er helt afskåret fra researcharkivet.

---

## 3. Udveksling med Det Kongelige Bibliotek (kulturarvsbevarelse)

DPS' udsendelser og digitale nyheder udgør en væsentlig del af danmarkshistorien — fra 1950'ernes første tv-vejrkort over Vejrloven i 1974 til dækningen af stormfloden på Dogger i 1998 og hverdagen i Skåneland. Bevaring af den samlede kulturarv varetages i tæt samspil med **Det Kongelige Bibliotek (KB)**, som er landets nationale kulturarvsinstitution for pligtaflevering af radio, tv og netmedier.

```mermaid
flowchart LR
  subgraph dps["DPS — Magasinet og Forsiden"]
    m[As-run udsendelser<br/>15 kanaler]
    v[Udvalgte egenproduktioner<br/>og digitaliserede bånd]
    w[dps.example, artikler<br/>og temasider]
    meta[EBUCore-metadata,<br/>undertekster og rettelser]
  end
  subgraph pak["Afleveringspakker — OAIS SIP"]
    sip[Krypteret SIP-pakke<br/>METS, PREMIS og SHA-256]
    warc[WARC-webhøstning]
  end
  subgraph kb["Det Kongelige Bibliotek"]
    mod[Modtagelse og fixity-kontrol]
    bev[Nationalt langtidsarkiv]
    forsk[Forsknings- og<br/>kulturarvsadgang]
  end
  m --> sip
  v --> sip
  meta --> sip
  w --> warc
  sip -->|daglig sikker linje| mod
  warc -->|løbende høstning| mod
  mod -->|kvittering og checksum-ok| dps
  mod --> bev --> forsk
  bev -.tilbagelevering af historiske<br/>optagelser og berigede metadata.-> dps
```

### Hvad udveksles, og hvordan?

Udvekslingen bygger på internationale bevaringsstandarder efter **OAIS-referencemodellen (ISO 14721)**, så pakkerne kan læses og migreres om både 10 og 100 år:

| Indholdstype | Hvad der afleveres fra DPS til KB | Format og metadata | Kadence |
|---|---|---|---|
| **Lineære udsendelser (as-run)** | Komplet optagelse af alle 15 kanaler (4 tv, 4 landsdækkende radioer, 7 regionale radioer) inkl. continuity og beredskabsafbrydelser | Bevaringsformat (MXF/FFV1 + PCM-lyd) med fuld as-run-sendeliste, EBUCore-metadata, undertekster (EBU-TT-D) og synstolkning | Dagligt, automatiseret om natten |
| **Udvalgte masterværker** | Danske egenproduktioner, dokumentarer, koncerter, regionale nøgleværker og bevaringsværdige indslag i højeste kvalitet | Tabsfri master + METS/PREMIS-bevaringsmetadata og SHA-256-checksums | Ved færdiglevering i Magasinet |
| **Web, nyheder og temasider** | Artikler, liveblogs, temasider og forsider fra dps.example, DPS Nyt og Halvstor (inklusiv synlige rettelseslogs) | WARC-pakker (Netarkivet) samt strukturerede JSON/NewsML-G2-metadata | Løbende høstning + øjebliksbilleder ved større begivenheder |
| **Digitaliserede historiske bånd** | Ældre 16mm-film, 1/4"-lydbånd, U-matic og Betacam fra 1924–2000 efterhånden som de reddes og overføres i Mønsted | Ukomprimeret/tabsfri scanning (FFV1/DPX/BWF) med tilstandsrapport for det fysiske bånd | Løbende projektbatch |
| **Rettelses- og bemærkningsposter** | Tilknyttede noter når en tidligere udsendelse har fået en efterfølgende rettelse eller ombudsafgørelse | PREMIS-hændelse koblet til oprindeligt `dps:vaerk:*`-id | Ved godkendt rettelse |

### Teknisk overførsel og integritet

- **Dedikeret overførsel:** Afleveringspakker (SIP — *Submission Information Packages*) sendes over krypteret, gensidigt autentificeret forbindelse mellem DC Kalk/DC Klint og KB's modtageplatform.
- **Automatisk fixity-kontrol:** Hver fil ledsages af en SHA-256-checksum i pakkens METS-manifest. KB verificerer pakken ved modtagelse og sender en digital kvittering tilbage til Magasinet. Først ved modtaget kvittering markeres afleveringen som gennemført.
- **Løbende formatmigrering:** DPS og KB koordinerer fælles bevaringsformater, så materialet ikke strander på uddøde codecs, og de to institutioner fungerer i praksis som geografisk adskilte ekstra sikkerhedskopier for hinanden på nationalt niveau.

### To-vejs udveksling: KB leverer også tilbage til DPS

Samarbejdet er ikke kun en ensrettet aflevering:

- **Historiske huller udfyldes:** Optagelser fra før DPS blev oprettet i 1959 — f.eks. tidlige radiooptagelser på lakplader fra fælleslytningen, historiske avisklip og smalfilm fra Skåneland — findes ofte kun i KB's samlinger. Når KB digitaliserer dem, udveksles arbejdskopier og metadata med Magasinet, så DPS' redaktioner kan bruge dem i dokumentarer og historiske temasider (under gældende rettigheder).
- **Fælles berigelse af metadata:** Forskere, sprogfolk og historikere hos KB beriger løbende ældre udsendelser med stednavne, personidentifikation og dialektmærkning (særligt skånsk og doggersk), som synkroniseres tilbage som foreslåede metadata i Magasinet.
- **Forskningsadgang:** Via KB's forskningsadgang kan studerende og forskere tilgå afleverede radio- og tv-udsendelser i et lukket, rettighedsstyret miljø uden at belaste DPS' produktionssystemer.

### Grænser, rettigheder og særtilfælde

1. **Kildezonen afleveres aldrig:** Materiale fra anonyme kilder, fortrolige journalistiske arbejdspapirer og ikke-offentliggjort efterforskningsmateriale falder uden for pligtafleveringen og forlader aldrig kildezonen.
2. **Hylde 37 bevares, men spærres:** De 31 uafklarede bånd på [Hylde 37](../wiki/hylde-37.md) digitaliseres i samarbejde med KB's bevaringseksperter, fordi magnetbånd fra 1970'erne og 1980'erne ellers nedbrydes fysisk. I afleveringspakken bærer de dog en hård adgangsklausul (`klausul: ukendte_rettigheder`), der låser både offentlig visning, forskningsadgang og AI-indeksering, indtil Hjemmel registrerer en afklaring.
3. **Historien skrives ikke om:** En udsendelse, der har været i luften, redigeres eller slettes ikke i kulturarvsarkivet, hvis den senere viste sig at indeholde en fejl. I stedet knyttes en synlig rettelses- eller bemærkningspost til det oprindelige værks-id, så både eftertidens forskere og DPS' egne journalister kan se både det, der blev sagt, og det, der senere blev rettet.
4. **Doggers tidevandsarkiv:** Særlige lokaloptagelser fra Radio Dogger spejles til DC Kalk ved hvert lavvande, før de samles i nattens pakke til KB — fordi vandet ikke respekterer afleveringsfrister.

## Læs videre

- [Domænemodel for DPS](domaenemodel.md)
- [Transkription og analyse af medier](medieanalyse.md)
- [Hylde 37](../wiki/hylde-37.md)
- [Platform og drift](platform-og-drift.md)

# Domænemodel for DPS

Domænemodelen beskriver de centrale forretningsobjekter på tværs af redaktion, produktion, planlægning, rettigheder, udgivelse og arkiv. Formålet er, at hele virksomheden mener det samme, når nogen siger "værk", "indslag", "råmateriale", "samsending" eller "temaside" — og at alle systemer peger på de samme id'er gennem [Rørposten](integration.md).

Modellen bygger på internationale branchestandarder som [EBUCore](https://tech.ebu.ch/MetadataEbuCore) for broadcast- og arkivmetadata, [IPTC NewsML-G2](https://iptc.org/standards/newsml-g2) for nyheder og [SCTE 224](https://account.scte.org/standards/library/catalog/scte-224-event-scheduling-and-notification-interface/) til udveksling af planlægnings- og rettighedsregler.

## Samlet overblik

```mermaid
erDiagram
  SERIE ||--o{ SAESON : "indeholder"
  SAESON ||--o{ VAERK : "samler"
  VAERK ||--o{ INDSLAG : "bestaar_af"
  VAERK ||--o{ MEDIEAKTIV : "har"
  INDSLAG ||--o{ MEDIEAKTIV : "har"
  RAAMATERIALE }o--o{ INDSLAG : "bruges_i"
  RAAMATERIALE }o--o{ VAERK : "bruges_i"
  RETTIGHED }o--|| VAERK : "regulerer"
  RETTIGHED }o--o{ MEDIEAKTIV : "regulerer"

  KANAL ||--o{ LINEAER_SENDEPLAN : "har"
  LINEAER_SENDEPLAN ||--o{ SENDEPLADS : "indeholder"
  SENDEPLADS }o--|| VAERK : "afvikler"
  SENDEPLADS ||--o{ SAMSENDING : "spejles_via"
  SAMSENDING }o--|| KANAL : "sendes_paa"

  FLADE ||--o{ ONDEMAND_SENDEPLAN : "styrer"
  ONDEMAND_SENDEPLAN ||--o{ UDGIVELSESVINDUE : "indeholder"
  UDGIVELSESVINDUE }o--|| VAERK : "viser"
  UDGIVELSESVINDUE }o--o| INDSLAG : "fremhaever"

  HISTORIEKERNE ||--o{ ARTIKEL : "skaber"
  HISTORIEKERNE ||--o{ INDSLAG : "skaber"
  HISTORIEKERNE }o--o{ MEDIEAKTIV : "bruger"
  TEMASIDE }o--o{ HISTORIEKERNE : "samler"
  TEMASIDE }o--o{ VAERK : "samler"
```

---

## 1. Indhold, værker og medier

Indholdshierarkiet skiller det **redaktionelle og ophavsretlige objekt** fra de **tekniske filer**, der gemmes i Magasinet og leveres gennem Strømmen og Masten.

### Kerneobjekter

| Objekt | Beskrivelse | Primært system | Eksempel |
|---|---|---|---|
| **Serie** | Overordnet ramme for sammenhængende programmer eller formater. Kan være afgrænset fiktion, dokumentarserie eller løbende magasinformat. | Kurven, Tavlen, Magasinet | *Slusen*, *Toldboden*, *Kvart i Syv*, *Flodligaen* |
| **Sæson** | Tids- eller nummerramme under en serie med egen bestilling, budget og typisk fælles rettighedsramme. | Kurven, Hjemmel | *Toldboden, sæson 4*, *Flodligaen 2027* |
| **Værk** | Den grundlæggende intellektuelle enhed: et programafsnit, en enkeltstående dokumentar, en koncert eller en hel sportsudsendelse. Bærer titel, synops, genre, ophav, aldersgrænse, produktionsår og hovedrettigheder. | Kurven, Hjemmel, Magasinet | *Slusen afsnit 1*, *Den våde vinter 1658*, *Kvart i Syv 11. marts 2027* |
| **Indslag** | En afgrænset redaktionel del inde i et værk eller en nyhedsudsendelse. Har eget id, egen tidskode (ind/ud) og kan udgives selvstændigt som klip, kobles til en artikel eller genfindes i arkivet. | Pulten, Magasinet, Strømmen | Indslaget om færgepriser kl. 18.51 i *Kvart i Syv*; ét regionsindslag i *Syv på stribe* |
| **Medieaktiv (video, lyd, billede)** | En konkret digital fil eller spor-pakke knyttet til et værk, et indslag, en artikel eller en temaside. Et værk har ofte mange medieaktiver (master, proxy, streamingpakke, stillbilleder, tilgængelighedsspor). | Magasinet, Værkstedet, Tolken | IMF-master, CMAF-stream, stereolyd i EBU R 128, pressefoto |
| **Råmateriale** | Uklippede optagelser fra kameraer, mikrofoner, OB-vogne, OB-kutteren, bureaufeeds eller indsendte borgertip. Indgår i redigering uden at være et udgivet værk. | Magasinet, Kilden, Bisidderen | 42 minutters råoptagelse fra færgehavnen i Ballen; uklippet pressemøde |

### Billeder, lyd og video i detalje

Hvert medieaktiv er typet, versioneret og knyttet til rettigheder i [Hjemmel](systemkatalog.md#hjemmel):

| Medietype | Typiske repræsentationer | Vigtige metadata | Særlige krav |
|---|---|---|---|
| **Video** | Master (IMF/MXF), arbejdskopi/proxy til klip og research, streamingpakker (CMAF til HLS/DASH), lodrette udgaver (9:16) til DPS Nyt og sociale medier | Opløsning, billedfrekvens, farverum, varighed, tidskode, tilknyttede lyd- og undertekstspor, C2PA-oprindelsesmærke | Teknisk kontrol i Værkstedet før udsendelse; adskillelse mellem færdig master og optaget flow |
| **Lyd** | Flerspors-master (tale, effekt, musik på adskilte spor), færdigt udsendelsesmiks, ren lydudgave/podcast til DPS Lyt, synstolkningsspor | Lydniveau (EBU R 128), sprog/dialekt (f.eks. dansk, skånsk, doggersk), talere, musikliste (cue sheet) | Musikbrug i lyd og video indberettes automatisk til Tonekassen via Pladetasken og Hjemmel |
| **Billeder** | Presse- og redaktionsfotos, stillbilleder fra produktion, billedserier (3–5 kort), programkort/thumbnails, grafik og kort | Fotograf/bureau, kreditering, billedtekst, alt-tekst til skærmlæsere, optagedato/sted, C2PA-mærke, beskæringspunkter (focal point) | Rettigheder tjekkes pr. flade — et bureaufoto kan være tilladt på dps.example og forbudt på sociale medier |
| **Tilgængelighedsspor** | Undertekster (EBU-TT-D og WebVTT), synstolkning (lydspor), tegnsprogsvideo, oplæst tekst | Sprog, spor-type (almindelig, for hørehæmmede, oversættelse), version bundet til bestemt videomaster | Må aldrig miste synkronisering ved genklip eller rettelse; se [tilgængelighed](tilgaengelighed.md) |

### Råmaterialets særlige livscyklus

Råmateriale behandles som et særskilt domæneobjekt og ikke bare som "halvfærdige programmer", fordi reglerne for adgang, persondata og bevaring er helt anderledes:

1. **Indtag og mærkning:** Når materiale lander fra et kamerahold, en OB-kutter eller [Kilden](systemkatalog.md#kilden), får det et unikt `dps:raa:*`-id, optagested, dato, kildeklassifikation og en **slettefrist**.
2. **Zoner og adgang:**
   - *Almindeligt produktionsråmateriale:* Tilgængeligt for redaktionen og kan indekseres af [Bisidderen](medieanalyse.md) i eget datacenter, så journalister kan finde citater og billeder.
   - *Kildezone:* Anonyme kilder og følsomt undersøgende materiale ligger helt uden for Bisidderen og almindelig søgning med egne krypteringsnøgler.
   - *Spærret arkiv ([Hylde 37](../wiki/hylde-37.md)):* Bevares uden afspilning, deling eller AI-indeksering.
3. **Sporbarhed til værker og indslag:** Når 20 sekunder af en råoptagelse klippes ind i et nyhedsindslag eller en dokumentar, gemmes referencen (`kilde_raa_id` + tidskode). Dermed ved DPS altid, hvor et citat eller billede stammer fra, og hvilke rettigheder eller kildehensyn der følger med.
4. **Sletning eller udtagning til langtidsarkiv:** Råmateriale indeholder persondata om medvirkende og forbipasserende, som aldrig blev sendt. Efter projektets afslutning slettes det automatisk ved slettefristens udløb, medmindre en redaktør eller arkivar aktivt markerer udvalgte klip som **bevaringsværdig dokumentation** til [langtidsarkivet](arkiv-og-kulturarv.md).

---

## 2. Planlægning: kanaler, samsendinger, lineære sendeplaner og on demand

Planlægningen i [Tavlen](systemkatalog.md#tavlen) og afviklingen i [Masten](systemkatalog.md#masten) og [Strømmen](systemkatalog.md#stroemmen) bygger på fire sammenhængende begreber.

### Kanaler og flader

| Begreb | Beskrivelse | Egenskaber i modellen |
|---|---|---|
| **Lineær kanal** | En kontinuerlig tidsstrøm med fast profil (4 tv-kanaler, 4 landsdækkende radioer, 7 regionale radioer). | `kanal_id`, type (tv, landsdækkende radio, regional radio), sendevindue, aldersgrænseregler (f.eks. børnekanal uden aldersgrænse og 15+-reglen efter kl. 21), standard-reserveplan og evt. ekstern tilstand (tidevandsflag for Radio Dogger). |
| **Digital flade** | En app eller et website (dps.example, DPS Nyt, DPS Se, DPS Lyt, DPS Pjat), som præsenterer katalog, nyheder og livestreams. | `flade_id`, målgruppe (almen eller børn uden login/reklamer), understøttede formater, kuraterede forsidehylder og aldersfiltrering. |

### Lineære sendeplaner

En **lineær sendeplan** beskriver, hvad der sendes på én kanal i et givet tidsrum. Modellen adskiller tre versioner af sandheden:

- **Planlagt sendeplan (Tavlen):** Sendepladser (slots) med starttid, planlagt varighed, tilknyttet værk eller live-event, udgivelsesmodel, ankerpunkt-flag og valgt overtræksregel (`skub`, `anker` eller `flyt`). Låses 14 dage før, men kan opdateres helt frem til udsendelse.
- **Afviklingsliste (Masten):** Den sekundnøje køreliste med færdige mediefiler, livekilder, SCTE 35-mærker, continuity-elementer (trailere, kanal-id, speak) og tilgængelighedsspor.
- **Faktisk afvikling (As-Run):** Loggen over, hvad der faktisk blev sendt, inkl. præcise start- og sluttidspunkter ved overtræk, afbrydelser fra Sirenen eller skift til Pausekartoflen. As-run bruges til rettighedsafregning i Hjemmel, live-til-VOD-klipning i Strømmen, seertalsmåling i Måleren og pligtaflevering til [Det Kongelige Bibliotek](arkiv-og-kulturarv.md).

### Samsendinger

En **samsending** opstår, når samme indhold sendes samtidigt på to eller flere kanaler eller flader. I stedet for at duplikere programmet i planen modelleres en samsending som en **master-sendeplads** med én eller flere **samsendingsrelationer**:

```mermaid
flowchart LR
  m[Master-sendeplads<br/>f.eks. Kvart i Syv på DPS Ét<br/>eller DPS Strøm kl. 18–06]
  m -->|samsending: fuld| n[DPS Nu<br/>samme signal og anker]
  m -->|samsending: med lokal opt-out| r1[Regionale radioer<br/>kan bryde ind lokalt]
  m -->|samsending: tidevandsstyret| r2[Radio Dogger<br/>skifter ved højvande]
  m -->|samsending: nødplan N4| alle[Alle 15 kanaler<br/>én fælles nødudsendelse]
```

| Samsendingstype | Hvordan den bruges i DPS | Tekniske og redaktionelle regler |
|---|---|---|
| **Fast redaktionel samsending** | *Morgenvagten* og *Kvart i Syv* sendes samtidigt på DPS Ét og DPS Nu. | Fælles tidskode og SCTE 35-mærker; hver kanal lægger eget kanalmærke (bug) og egne efterfølgende trailere i continuity. |
| **Regional fællessending med opt-out** | De syv regionale radioer samsender DPS Strøm mellem kl. 18 og 06 — og Radio Dogger kobler automatisk på fællessendingen ved højvande. | Regionalt studie kan afbryde samsendingen ved lokale nyheder eller varsler (opt-out) og vende tilbage ved næste skiftepunkt (opt-in). |
| **Event-samsending** | Store koncerter, valg eller pokalfinaler på både tv, radio og ekstra livestream i DPS Se. | Fælles eventplan i Nøgleskabet; overtræk på én kanal opdaterer automatisk alle samsendende flader og guiden. |
| **Nødsamsending** | Nødsendeplan N4 samler alle kanaler om én fælles nødudsendelse, og Sirenen afbryder samtlige kanaler samtidigt. | Tilsidesætter almindelig sendeplan og rettighedsvisninger efter beredskabsreglerne; se [nødsendeplaner](noedsendeplaner.md). |

Hjemmel tæller visninger og kontrollerer rettigheder **pr. kanal og flade** i en samsending: en indkøbt udsendelse kan godt have ret til samsending på DPS Ét og DPS Se, men ikke på en ekstra regional flade.

### On demand-sendeplaner

En **on demand-sendeplan** (udgivelsesplan i Tavlen) planlægger kataloget på DPS Se, DPS Lyt, DPS Pjat og dps.example som en ligeværdig plan ved siden af det lineære:

| Komponent | Formål | Styringsregel |
|---|---|---|
| **Udgivelsesmodel** | Fastlægger forholdet mellem flow og on demand: *Digital først*, *Samtidig*, *Afledt af flow*, *Altid tilgængelig* eller *Kun flow*. | Se de fem modeller i [planlægning](planlaegning.md). |
| **Udgivelsesvindue** | Eksplicit `tilgængelig_fra` og `tilgængelig_til` pr. værk, sæson eller indslag — samt geografi (Danmark inkl. Skåneland og Dogger, EU-portabilitet eller hele verden). | Kan aldrig overstige gyldig kontrakt i Hjemmel. Udløb udløser automatisk afpublicering i Strømmen og Forsiden. |
| **Sæson- og drypplan** | Styrer om alle afsnit i en serie frigives samlet (boks-slip) eller uge for uge (f.eks. syv dage før tv-visning). | Forudsætter færdiggodkendte mediefiler og undertekster i Værkstedet/Tolken før vinduet åbner. |
| **Kuratering og hylder** | Planlægger hvilke værker, indslag og samlinger der fremhæves på forsiden af DPS Se, DPS Lyt og DPS Pjat — og i hvilken periode. | Følger Rugbrødsreglen i Nikket og særlige børnekrav på DPS Pjat (ingen uendelig scroll, lukning kl. 20 på øen Pjat). |
| **Automatisk nedtagning** | Midlertidig eller permanent fjernelse ved rettighedsudløb, klageafgørelse eller rettelse i en nyhedskerne (`kerne.rettet.v1`). | Forældede video- og lydklip trækkes straks fra kataloget, indtil en rettet udgave er godkendt. |

---

## 3. Nyheder: historiekerne, artikler, temasider og løbende dækning

Nyhedsdomænet er beskrevet forretningsmæssigt i [indholdsmodellen](indholdsmodel.md). I den samlede domænemodel bindes nyhederne tæt sammen med værker, indslag, billeder, lyd, video og arkiv:

| Objekt | Beskrivelse | Relationer og særlige krav |
|---|---|---|
| **Tip og kildepakke** | Indkommende oplysning, borgerhenvendelse, telegram eller indsendt foto/video i [Kilden](systemkatalog.md#kilden). | Har verificeringsstatus, kildebeskyttelsesniveau og C2PA-/oprindelsestjek. Kan fremmes til en historiekerne. |
| **Historiekerne** | Det versionerede redaktionelle anker for en nyhed: vinkel, dokumenterede fakta, citater med tidskode fra råmateriale, kilder og rettigheder. | Ejes af én redaktion; kræver godkendelse af to par øjne. Alle afledte udgaver gemmer `kerne_version`. |
| **Artikel** | Tekstbaseret nyhedsudgave til dps.example og DPS Nyt (nyhed, baggrund, interview, analyse, overblik). Opbygget af strukturerede indholdsblokke: rubrik, underrubrik, brødtekst, byline, citatblokke, faktabokse, indlejrede billeder, video-/lydindslag, grafer og synlig **rettelseslog**. | Opdaterer kernedata automatisk ved `kerne.rettet.v1` og viser tydelig rettelsestekst med tidspunkt for publikum. |
| **Temaside** | En længerelevende, redaktionelt kurateret samlingsside, som samler alle relevante vinkler på et større emne eller en tilbagevendende begivenhed (f.eks. *Vejrforliget 2027*, *Regionsvalg*, *Grønmarksbeslutningen*, *Flodligaen* eller *Stormfloden på Dogger*). | Binder **artikler**, **indslag**, **værker** (dokumentarer/debatprogrammer), **podcasts**, **tidslinjer**, **forklaringsbokse** og **historiske arkivklip** sammen. Har ansvarlig redaktør og livscyklus (`aktiv`, `hvilende`, `arkiveret`). |
| **Liveblog** | Tidsstemplet løbende nyhedsstrøm til hurtige begivenheder (valg, pokalfinale, vejrforlig, beredskab). | Består af korte, selvstændigt redigerbare indlæg med tidspunkt, forfatter, billeder, lydklip eller indlejrede livestreams. Kan kobles til både et event i Nøgleskabet og en temaside. |
| **Forside og sektioner** | Redaktionel prioritering af nyheder på dps.example og DPS Nyt (forside, regioner, indland, udland, politik, kultur, sport, vejr). | Kombinerer redaktionelt låste toppladser med regionale udsnit og regler fra Nikket; skifter automatisk til nødforside ved beredskab eller ekstrem belastning. |
| **Push-varsel** | Kort nyhedsbesked (højst 110 tegn) til DPS Nyt, knyttet til en artikel eller liveblog. | Skal godkendes særskilt; adskilt skarpt fra myndighedsvarsler i Sirenen. |
| **Børneudgave (Halvstor)** | Særskilt redaktionel nyhedsudgave til børn mellem 8 og 12 år med fast opbygning (*Hvad sker der?*, *Hvorfor?*, *Hvad betyder det for dig?*). | Eget udgivelsesflow uden kommentarer, login, reklamer eller voldsomme billeder; se [børn og digitale flader](boern.md). |
| **SoMe-udgave** | Lodret video (maks. 60 sek.) eller billedserie (3–5 kort) udgivet gennem [Opslaget](systemkatalog.md#opslaget). | Særskilt rettighedskontrol pr. medieaktiv (billeder/musik/klip), og automatisk markering til tilbagetrækning ved rettelse i kernen. |

---

## 4. Fælles id-model og ejerskab

Et bærende princip i DPS' arkitektur er, at objekter oprettes én gang og bærer et stabilt, læsbart id gennem hele deres levetid — fra idé i Kurven eller tip i Kilden til bevaring i Magasinet og pligtaflevering til Det Kongelige Bibliotek.

| Præfiks | Objekt | Oprettes i |
|---|---|---|
| `dps:serie:<id>` | Serie | Kurven |
| `dps:saeson:<id>` | Sæson | Kurven |
| `dps:vaerk:<id>` | Værk / programafsnit | Kurven eller Pulten |
| `dps:indslag:<id>` | Indslag / klip | Pulten eller Strømmen |
| `dps:medie:<id>` | Medieaktiv (video, lyd, billede, spor) | Magasinet / Værkstedet |
| `dps:raa:<id>` | Råmateriale | Magasinet / Kilden |
| `dps:historie:<id>` | Historiekerne | Pulten |
| `dps:artikel:<id>` | Artikel | Pulten / Forsiden |
| `dps:tema:<id>` | Temaside | Forsiden / Pulten |
| `dps:plan:<kanal>:<dato>` | Lineær sendeplan / on demand-vindue | Tavlen |
| `dps:rettighed:<id>` | Rettighedsaftale / udnyttelsesvindue | Hjemmel |

## 5. Ufravigelige domæneregler

1. **Rettigheden afgør altid udgivelsen:** Hverken en lineær sendeplads, en samsending, en on demand-hylde eller et billede i en artikel må udgives, hvis Hjemmel svarer "nej" eller "ved ikke".
2. **Én kilde til sandhed pr. begreb:** Historiekerne ejes i Pulten, værkets master i Magasinet, planen i Tavlen og rettigheder i Hjemmel. Andre systemer gemmer kun referencer og skrivebeskyttede kopier.
3. **Adskillelse af indhold og pakning:** Et værk eller indslag slettes ikke, blot fordi en streamingpakke eller en forsideplacering udløber — master og metadata lever videre i [arkivet](arkiv-og-kulturarv.md).
4. **Sporbarhed ved rettelser:** Udgivne artikler og temasider viser synlige rettelser; allerede udsendte programmer rettes aldrig med tilbagevirkende kraft i arkivet, men forsynes med en tilknyttet rettelsesnote.
5. **Kildebeskyttelse trumfer genbrug:** Materiale i kildezonen indgår aldrig i den fælles råmaterialesøgning, i medieanalyse eller i pligtaflevering.

## Læs videre

- [Indholdsmodel: én historie, mange flader](indholdsmodel.md)
- [Planlægning af flow og on demand](planlaegning.md)
- [Live, forproduceret og events](live-og-events.md)
- [Arkiv, research og kulturarv med Det Kongelige Bibliotek](arkiv-og-kulturarv.md)
- [Medieflow](medieflow.md)

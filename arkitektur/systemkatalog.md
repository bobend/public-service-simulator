<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->
# Systemkatalog

DPS har 26 systemer i 8 domæner. 23 af dem kan prøves i simulatoren.

| System | Hvad er det? | Domæne | Ejer | Tilgang | Klasse |
|---|---|---|---|---|---|
| [Kilden](#kilden) | Indtag og verificering | Redaktion | DPS Nyheder | Saml | B |
| [Pulten](#pulten) | Redaktionssystem | Redaktion | DPS Nyheder | Saml | A |
| [Vejrhanen](#vejrhanen) | Vejrdata og vejrforlig | Redaktion | DPS Nyheder | Byg | B |
| [Kurven](#kurven) | Bestilling og indkøb af programmer | Planlægning og rettigheder | DPS Indhold | Køb | C |
| [Hjemmel](#hjemmel) | Rettigheder og kontrakter | Planlægning og rettigheder | DPS Drift og Økonomi | Saml | B |
| [Tavlen](#tavlen) | Kanal- og udgivelsesplan | Planlægning og rettigheder | DPS Publikum og Flader | Køb | A |
| [Nøgleskabet](#noegleskabet) | Events og ressourcer | Medieproduktion | DPS Produktion | Saml | B |
| [Magasinet](#magasinet) | Mediebibliotek og arkiv | Medieproduktion | DPS Teknologi | Køb | A |
| [Værkstedet](#vaerkstedet) | Medieforarbejdning | Medieproduktion | DPS Teknologi | Saml | B |
| [Tolken](#tolken) | Tilgængelighedstjenester | Medieproduktion | DPS Publikum og Flader | Saml | A |
| [Pladetasken](#pladetasken) | Musikstyring | Medieproduktion | DPS Lyd og Musik | Køb | B |
| [Masten](#masten) | Playout og distribution | Udsendelse | DPS Produktion | Saml | A |
| [Strømmen](#stroemmen) | Streamingplatform | Udsendelse | DPS Teknologi | Saml | A |
| [Sirenen](#sirenen) | Beredskabsmeddelelser | Udsendelse | DPS Drift og Økonomi | Byg | A |
| [Bavnen](#bavnen) | LoRa-net til beredskab | Udsendelse | DPS Drift og Økonomi | Byg | A |
| [Forsiden](#forsiden) | Udgivelse til web og apps | Publikum | DPS Publikum og Flader | Saml | A |
| [Opslaget](#opslaget) | Udgivelse til sociale medier | Publikum | DPS Publikum og Flader | Køb | C |
| [Nøglen](#noeglen) | Publikumslogin og samtykke | Publikum | DPS Publikum og Flader | Køb | B |
| [Nikket](#nikket) | Anbefalinger | Publikum | DPS Publikum og Flader | Byg | C |
| [Postkassen](#postkassen) | Publikumshenvendelser og klager | Publikum | DPS Publikum og Flader | Køb | C |
| [Måleren](#maaleren) | Dataplatform og publikumsindsigt | Data og AI | DPS Teknologi | Saml | C |
| [Bisidderen](#bisidderen) | Medieanalyse og AI-assistance | Data og AI | DPS Teknologi | Saml | C |
| [Husholdningen](#husholdningen) | Økonomi, HR og løn | Virksomhed | DPS Drift og Økonomi | Køb | B |
| [Rørposten](#roerposten) | Hændelser og integration | Fundament | DPS Teknologi | Saml | A |
| [Portvagten](#portvagten) | Identitet og adgang | Fundament | DPS Teknologi | Køb | A |
| [Vagttårnet](#vagttaarnet) | Overvågning og servicedesk | Fundament | DPS Teknologi | Saml | A |

**Tilgang:** *Køb* er et standardprodukt. *Saml* er standardprodukter med DPS' egen udvidelse. *Byg* er egenudvikling. **Klasse** er forklaret under [platform og drift](platform-og-drift.md#kritikalitet).

## Redaktion

Fra tip til færdig historie.

<a id="kilden"></a>

### Kilden

**Indtag og verificering.** Samler telegrammer, tip og materiale fra publikum og hjælper med at kontrollere kilder.

- Modtagelse af telegrammer, mails, billeder og tip
- Verificering med tjekliste og kildestatus
- Kildebeskyttelse med adskilt nøgleopbevaring

Ejer: [DPS Nyheder](../wiki/afdelinger/nyheder.md). Tilgang: Saml. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Bisidderen](#bisidderen).

*Tip fra Dogger kommer i bølger, cirka to gange i døgnet.*

<a id="pulten"></a>

### Pulten

**Redaktionssystem.** Redaktionens fælles arbejdsbord: historier, vinkler, godkendelse og køreplaner.

- Fælles kerne med fakta, materiale og rettigheder
- Udgaver til tv, radio, web, push og sociale medier
- Godkendelse med to par øjne
- Køreplaner til nyhedsudsendelser med tidsberegning

Ejer: [DPS Nyheder](../wiki/afdelinger/nyheder.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet), [Bisidderen](#bisidderen).

*Ordet "danskerne" udløser et venligt spørgsmål om, hvilke.*

<a id="vejrhanen"></a>

### Vejrhanen

**Vejrdata og vejrforlig.** Henter målinger, registrerer det politisk vedtagne vejr og leverer begge dele til fladerne.

- Målinger og prognoser pr. region
- Mandatberegner til torsdagens vejrforlig
- Mindretalsudtalelse fra meteorologerne

Ejer: [DPS Nyheder](../wiki/afdelinger/nyheder.md). Tilgang: Byg. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten).

*Afvigelse mellem vedtaget og faktisk vejr offentliggøres som åbne data.*

## Planlægning og rettigheder

Hvad sender vi, og må vi det?.

<a id="kurven"></a>

### Kurven

**Bestilling og indkøb af programmer.** Følger programidéer fra pitch til bestilling, produktion eller indkøb.

- Idéer, vurdering og bestilling
- Produktionsbudget og milepæle
- Forhandling med eksterne producenter

Ejer: [DPS Indhold](../wiki/afdelinger/indhold.md). Tilgang: Køb. Klasse: C, vigtig. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Hjemmel](#hjemmel), [Husholdningen](#husholdningen).

*Idéer med ordet "nordic" lægges automatisk i en separat bunke.*

<a id="hjemmel"></a>

### Hjemmel

**Rettigheder og kontrakter.** Ved hvad DPS må sende, hvor, hvornår og hvor mange gange.

- Kontrakter og visningsvinduer
- Regelopslag: må dette program på denne flade nu?
- Vederlag og afregning

Ejer: [DPS Drift og Økonomi](../wiki/afdelinger/drift.md). Tilgang: Saml. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Husholdningen](#husholdningen).

*Har en særskilt kontrakttype for programmer, der endnu ikke er lavet.*

<a id="tavlen"></a>

### Tavlen

**Kanal- og udgivelsesplan.** Den samlede plan for alle kanaler og for udgivelse on demand.

- Sendeplaner for tv og radio
- Udgivelsesplan for on demand med model pr. program
- Kontrol af rettigheder, teknik, varighed og aldersgrænse
- Programoversigt til web, apps og aviser

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Køb. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Hjemmel](#hjemmel), [Magasinet](#magasinet).

*Dogger planlægges efter tidevandstabellen.*

## Medieproduktion

Filer, studier og arkiv.

<a id="noegleskabet"></a>

### Nøgleskabet

**Events og ressourcer.** Planlægger live events og booker studier, hold, OB-vogne og en kutter.

- Eventplan med flader, produktion og plan B
- Kalender for studier, hold og udstyr
- Konfliktkontrol på tværs af redaktioner

Ejer: [DPS Produktion](../wiki/afdelinger/produktion.md). Tilgang: Saml. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Hjemmel](#hjemmel).

*Studie 5 kan ikke bookes i julen. Det er optaget, men ingen har booket det.*

<a id="magasinet"></a>

### Magasinet

**Mediebibliotek og arkiv.** Alt materiale DPS har produceret, købt eller fundet, med metadata og langtidsbevaring.

- Søgning i video, lyd, tekst og billeder
- Originaler, arbejdskopier og bevaring
- Metadata og oprindelsesmærkning

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Køb. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten).

*Hylde 37 rummer 31 bånd, som ingen kender rettighederne til. De må bevares, men ikke sendes.*

<a id="vaerkstedet"></a>

### Værkstedet

**Medieforarbejdning.** Automatiske arbejdsgange for transkodning, teknisk kontrol og undertekster.

- Transkoderplatform med prioriteret kø
- Kvalitetsstige og pakning til alle skærme
- Teknisk kontrol af billede og lydniveau
- Undertekster med menneskelig godkendelse

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet), [Bisidderen](#bisidderen).

*Skånsk sendes altid til to undertekstere, som skal være enige.*

<a id="tolken"></a>

### Tolken

**Tilgængelighedstjenester.** Laver undertekster, synstolkning, tegnsprog og oplæste undertekster til alle flader.

- Bestilling og dækning pr. program
- Live-tekstning med redaktør
- Synstolkning og tegnsprog som valgfrie spor
- Oplæsning af undertekster til fremmed tale

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet), [Bisidderen](#bisidderen).

*Regibemærkningen "trykket stilhed" kræver særskilt godkendelse.*

<a id="pladetasken"></a>

### Pladetasken

**Musikstyring.** Musikbibliotek, playlister, danskandel og indberetning af spillet musik.

- Playlister og rotation
- Løbende måling af danskandel
- Indberetning til rettighedsselskabet Tonekassen

Ejer: [DPS Lyd og Musik](../wiki/afdelinger/lyd.md). Tilgang: Køb. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet).

*En melodi, som ingen har lagt ind, spilles hver 24. december kl. 03.12.*

## Udsendelse

Signalet ud til befolkningen.

<a id="masten"></a>

### Masten

**Playout og distribution.** Afvikler alle kanaler og leverer signal til antenne, satellit, kabel og net.

- Automatisk afvikling efter Tavlens plan
- Continuity: trailere, speak, logo og overgange på sekundet
- Sendekæde i to ben og nødsendeplaner
- Blanding af live og færdige filer, med regler for overtræk
- Overvågning af billede, lyd og undertekster
- Reservesignal fra det andet datacenter

Ejer: [DPS Produktion](../wiki/afdelinger/produktion.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Tavlen](#tavlen), [Magasinet](#magasinet).

*Ved udfald vises Pausekartoflen, en levende transmission af en samsøkartoffel.*

<a id="stroemmen"></a>

### Strømmen

**Streamingplatform.** Leverer live og on demand til web, apps og smart-tv og laver on demand af flow.

- Live-kodning og start forfra
- Automatisk on demand og klip ud fra mærker i udsendelsen
- On demand-katalog og kopibeskyttelse, hvor kontrakten kræver det
- Styring af flere leveringsnetværk

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Magasinet](#magasinet), [Hjemmel](#hjemmel), [Nøglen](#noeglen).

*Kvaliteten sænkes ikke i Skåneland, heller ikke i drillerier.*

<a id="sirenen"></a>

### Sirenen

**Beredskabsmeddelelser.** Afbryder sendefladen og varsler befolkningen, når myndighederne beder om det.

- Meddelelser pr. region eller for hele landet
- To personer skal frigive
- Virker uden resten af it-miljøet

Ejer: [DPS Drift og Økonomi](../wiki/afdelinger/drift.md). Tilgang: Byg. Klasse: A, sendekritisk. Afhænger af: ingen andre systemer.

*Prøves to gange om året. Prøven varsles på forhånd, så ingen ringer og spørger. Det gør de alligevel.*

<a id="bavnen"></a>

### Bavnen

**LoRa-net til beredskab.** Sender korte varsler ad et selvstændigt radionet til bokse, tavler og redaktioner.

- Kodede varsler, som modtageren selv oversætter til tekst, tale og lys
- Basestationer med batteri og flere veje hjem
- Planlægning af sendetid, dækning og gentagelser

Ejer: [DPS Drift og Økonomi](../wiki/afdelinger/drift.md). Tilgang: Byg. Klasse: A, sendekritisk. Afhænger af: ingen andre systemer.

*Navnet kommer fra bavnerne, som var hurtigere end posten og dårligere til detaljer.*

## Publikum

Web, apps og dialog.

<a id="forsiden"></a>

### Forsiden

**Udgivelse til web og apps.** Styrer forsider, artikler, programsider og pushbeskeder på alle digitale flader.

- Samme indhold til web, Nyt, Se, Lyt og Pjat
- Redaktionel prioritering af forsiden
- Push med loft over antal pr. dag

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet), [Nikket](#nikket).

*Der må højst være to udråbstegn i døgnet på hele dps.example.*

<a id="opslaget"></a>

### Opslaget

**Udgivelse til sociale medier.** Udgiver korte udgaver af historierne på sociale medier og sender publikum tilbage til DPS.

- Kalender og udgivelse på tværs af platforme
- Kontrol af rettigheder til hvert opslag
- Rettelser og tilbagetrækning fra ét sted

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Køb. Klasse: C, vigtig. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Magasinet](#magasinet), [Hjemmel](#hjemmel).

*Kommentarsporet om vejrforliget bliver lukket hver torsdag kl. 20.*

<a id="noeglen"></a>

### Nøglen

**Publikumslogin og samtykke.** Frivilligt login for borgere, med samtykke og profil på tværs af apps.

- Login og husstandsprofiler
- Samtykke og indsigt i egne data
- Sletning på alle flader

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Køb. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten).

*Den hyppigste brugerfejl er borgere, der prøver at logge ind for at klage over login.*

<a id="nikket"></a>

### Nikket

**Anbefalinger.** Anbefaler programmer efter smag, men også efter public service-formålet.

- Åben og forklarlig rangering
- Rugbrødsreglen: hver tredje anbefaling skal være sund
- Slå personalisering fra med ét klik

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Byg. Klasse: C, vigtig. Afhænger af: [Rørposten](#roerposten), [Måleren](#maaleren), [Nøglen](#noeglen).

*Rugbrødsreglen kan ikke slås fra. Den er lov.*

<a id="postkassen"></a>

### Postkassen

**Publikumshenvendelser og klager.** Modtager ros, spørgsmål og klager og sender dem til rette redaktion.

- Fælles indbakke for mail, telefon og formular
- Svarfrister og eskalering til Lytternes Ombud
- Emner og tendenser til redaktionerne

Ejer: [DPS Publikum og Flader](../wiki/afdelinger/publikum.md). Tilgang: Køb. Klasse: C, vigtig. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten), [Bisidderen](#bisidderen).

*Alle borgere har ret til at klage én gang årligt uden begrundelse.*

## Data og AI

Måling, analyse og assistance.

<a id="maaleren"></a>

### Måleren

**Dataplatform og publikumsindsigt.** Samler hændelser og målinger til analyser, rapporter og kontraktopfølgning.

- Dataprodukter med navngivne ejere
- Rækkevidde, tid og tillid
- Public service-regnskab

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: C, vigtig. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten).

*Måler også "køkkenlytning", hvor ingen kan huske, hvad de hørte.*

<a id="bisidderen"></a>

### Bisidderen

**Medieanalyse og AI-assistance.** Transskriberer og analyserer lyd, billede og tekst og foreslår, hvad materialet kan bruges til.

- Tale til tekst, sceneskift, lyde og beskrivelse af billeder
- Søgning på tværs af tale, billede og lyd i råmateriale
- Godkendte modeller bag én grænseflade
- Log over brug, model og kilde
- Forslag, aldrig udgivelse

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: C, vigtig. Afhænger af: [Portvagten](#portvagten).

*Må gerne foreslå. Må aldrig sidde for bordenden.*

## Virksomhed

Penge, mennesker og aftaler.

<a id="husholdningen"></a>

### Husholdningen

**Økonomi, HR og løn.** Budget, regnskab, fakturaer, ansættelser og løn i ét standardsystem.

- Budget og forbrug pr. direktorat
- Fakturagodkendelse
- Løn, vagter og tillæg

Ejer: [DPS Drift og Økonomi](../wiki/afdelinger/drift.md). Tilgang: Køb. Klasse: B, forretningskritisk. Afhænger af: [Rørposten](#roerposten), [Portvagten](#portvagten).

*Færgebilletter til Samsø er husets største udgiftspost under 500 kroner.*

## Fundament

Integration, adgang og drift.

<a id="roerposten"></a>

### Rørposten

**Hændelser og integration.** Fælles rygrad, hvor systemer udgiver hændelser og andre abonnerer.

- Hændelser med ejer og version
- API-katalog og adgangsaftaler
- Kø og genafspilning ved nedbrud

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: ingen andre systemer.

*Den fysiske rørpost på Samsø er bevaret som reserve og bruges til wienerbrød.*

<a id="portvagten"></a>

### Portvagten

**Identitet og adgang.** Login, roller og adgang for medarbejdere, freelancere, systemer og gæster.

- Ét login med stærk godkendelse
- Roller og tidsbegrænset adgang
- Adgang mellem systemer

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Køb. Klasse: A, sendekritisk. Afhænger af: ingen andre systemer.

*Sommerpraktikanter får adgang på dag ét. Det var ikke altid sådan.*

<a id="vagttaarnet"></a>

### Vagttårnet

**Overvågning og servicedesk.** Viser driftstilstand på tværs og samler hændelser, sager og vagtplan.

- Målinger, logs og spor fra alle systemer
- Hændelsesstyring og vagtkald
- Selvbetjening og servicedesk

Ejer: [DPS Teknologi](../wiki/afdelinger/teknologi.md). Tilgang: Saml. Klasse: A, sendekritisk. Afhænger af: [Portvagten](#portvagten).

*Den hyppigste årsagskode er "nogen lavede en lille ændring".*

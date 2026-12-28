# Nødsendeplaner

En nødsendeplan svarer på ét spørgsmål: Hvad sender vi, når vi ikke kan sende det, vi plejer? Planerne er korte, så de kan læses på papir med en lommelygte. Papirudgaven hænger i Sendeafviklingen, i Aarhus, i Malmø og på OB-kutteren.

De beskriver DPS' egen udsendelse. [Beredskabsmeddelelser](sikkerhed-og-beredskab.md) fra myndighederne går altid gennem Sirenen og går forud for alt andet.

## Hvilken plan?

```mermaid
flowchart TD
  a{Kan vi sende<br/>fra Ballen?} -->|nej| n1[N1: Aarhus og Malmø]
  a -->|ja| b{Er begge<br/>datacentre i drift?}
  b -->|nej, ét mangler| n2[N2: Det andet overtager]
  b -->|ja| c{Er der<br/>angreb i gang?}
  c -->|ja| n5[N5: Isoleret nødstudie]
  c -->|nej| d{Hvad mangler?}
  d -->|internet| n3[N3: Antenne og radio]
  d -->|strøm| n4[N4: Én fælles nødkanal]
  d -->|tørt gulv på Dogger| n6[N6: Radio Hede]
```

Er der tvivl mellem to planer, vælger vagthavende den, der samler flest kanaler. Det er lettere at gå tilbage til normal end at samle op bagefter.

## Hvad beskytter vi først?

1. Beredskabsmeddelelser på radio
2. Beredskabsmeddelelser på tv med undertekster og tegnsprog
3. En fælles nyhedsudsendelse
4. Regionale opdateringer
5. Web og apps i let udgave
6. Alt andet, herunder kartoflen

Radio kommer først, fordi en batteriradio virker længst, når strømmen er væk.

## Planerne

<!-- GENERERET:planer -->
### N1: Studierne på Samsø kan ikke bruges

**Udløses af:** Brand, røg eller evakuering i Ballen.
**Sådan sendes der:** Aarhus overtager nyheder. Radio sendes fra Malmø.
**Mål:** i luften igen inden 10 minutter.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Vagthavende | Skift DPS Ét til fil eller Pausekartoffel |
| 2 | Vagthavende | Ring til Aarhus og bekræft kontrolrum 2 |
| 5 | Teknik | Flyt køreplan og grafik til kontrolrum 2 |
| 10 | Redaktionschef | Vært i Aarhus går i luften |

### N2: Et datacenter er væk

**Udløses af:** DC Kalk eller DC Klint svarer ikke.
**Sådan sendes der:** Det andet datacenter afvikler alle 15 kanaler.
**Mål:** i luften igen inden 1 minut.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Automatik | Masten skifter til det andet datacenter |
| 1 | Vagthavende | Kontrollér billede, lyd, undertekster og logo på alle kanaler |
| 10 | Teknik | Stop alle ændringer i det datacenter, der er tilbage |
| 30 | Beredskab | Vurdér nødplan N4, hvis det andet også er truet |

### N3: Internet og cloud er væk

**Udløses af:** Web, apps og streaming kan ikke nås.
**Sådan sendes der:** Antenne-tv, DAB+ og FM fortsætter fra egne datacentre.
**Mål:** i luften igen inden 5 minutter.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Vagthavende | Fortæl på skærmen, at web og apps er nede |
| 3 | Redaktionschef | Flyt alle vigtige oplysninger til radio og tv |
| 5 | Teknik | Slå den lette nødforside til, så den er klar, når nettet vender tilbage |
| 30 | Publikumskontakt | Bemand telefonerne |

### N4: Landsdækkende strømudfald

**Udløses af:** Strømmen er væk i flere regioner i mere end 15 minutter.
**Sådan sendes der:** Én fælles nødkanal på tv og radio. Radio har førsteret til strøm.
**Mål:** i luften igen inden 15 minutter.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Vagthavende | Saml alle kanaler i én nødudsendelse |
| 5 | Teknik | Sluk alt andet end sendekæde, ét studie og Bavnen |
| 10 | Beredskab | Aftal opdateringer med myndighederne |
| 15 | Redaktionschef | Begynd den faste nødtime |

### N5: Cyberangreb på sendezonen

**Udløses af:** Uvedkommende har eller kan have adgang til Masten.
**Sådan sendes der:** Isoleret nødstudie med eget udstyr og aftalte lydfiler.
**Mål:** i luften igen inden 20 minutter.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Vagthavende | Afbryd forbindelsen mellem Masten og resten af huset |
| 5 | Cybersikkerhed | Bekræft, at nødstudiet aldrig har været på nettet |
| 10 | To godkendere | Lås op for nødstudiet sammen |
| 20 | Redaktionschef | Send fra nødstudiet, og fortæl åbent hvorfor |

### N6: Dogger under vand uden for tiden

**Udløses af:** Vandet når studiet, mens Radio Dogger sender.
**Sådan sendes der:** Radio Hede sender for Dogger. Bavnen og OB-kutteren er reserve.
**Mål:** i luften igen inden 3 minutter.

| Minut | Hvem | Hvad |
|---|---|---|
| 0 | Automatik | Vandføleren skifter til Radio Hede |
| 3 | Vagthavende | Læs farvandsudsigt og evakueringsråd op |
| 10 | OB-kutteren | Melder position og modtager lytteropkald |
| 240 | Teknik | Sæt bundproppen i |
<!-- /GENERERET -->

## Den faste nødtime

Når kanalerne er samlet, gentages det samme skema hver time. Så ved man, hvornår man skal tænde, og kan spare på batteriet.

<!-- GENERERET:time -->
| Tid | Indhold |
|---|---|
| Hel | Nyt om hændelsen med tegnsprog og undertekster |
| 10 over | Myndighederne: Det skal du gøre |
| 20 over | Regionerne på skift |
| Halv | Gentagelse, læst langsomt og på let dansk |
| 40 over | Spørgsmål fra lyttere og seere |
| 10 i | Resumé på engelsk og skånsk |
<!-- /GENERERET -->

Tegnsprog og undertekster er med fra første udsendelse. Er tolken ikke nået frem, siges det højt, hvornår tolken kommer.

## Det skal ligge klar

| Ting | Hvor | Kontrolleres |
|---|---|---|
| Nødstudie uden netforbindelse | Mønsted Kalkgruber | Hver måned, med en rigtig prøveoptagelse |
| Indtalte beskeder på dansk, let dansk og engelsk | Nødstudiet og begge datacentre | Hvert halve år |
| Generator og brændstof til syv døgn | Ballen, DC Kalk og DC Klint | Hver måned under belastning |
| Trykt telefonliste | Sendeafviklingen og hjemme hos vagterne | Hvert kvartal |
| Pausekartoffel | Alle sendere | Hver mandag |

## Tilbage til normal

Vagthavende afslutter planen, når begge ben i [sendekæden](sendekaede.md) har været stabile i 30 minutter. Kanalerne slås til én ad gangen med DPS Ord først. Inden 14 dage holdes et møde om, hvad der virkede, og planen rettes.

Tider og mængder er antagelser. Et rigtigt beredskab skal bygge på egne risikovurderinger, aftaler med myndigheder og øvelser. Sådanne planer skal godkendes på direktørniveau og holdes fortrolige, hvor det er nødvendigt.

## Prøv det i simulatoren

Skift til vagthavende, og åbn **Masten, Nødsendeplaner**. Tag N4 eller N5 i brug, og se skærmvæggen på forsiden. Forløbet "Sort skærm" samler det hele.

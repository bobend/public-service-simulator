# Organisationen

DPS ledes af en generaldirektør, som refererer til en bestyrelse på elleve medlemmer. Ti er udpeget for deres indsigt i medier, kultur, teknologi og ledelse. Det ellevte vælges ved lodtrækning blandt alle borgere, og vedkommende har de sidste tolv år været den bedst forberedte.

<!-- GENERERET:diagram -->
```mermaid
flowchart TB
  best[Bestyrelse<br/>11 medlemmer] --> gd[Generaldirektør<br/>Vibeke Stormgaard]
  ombud[Lytternes Ombud<br/>uafhængigt] -.-> best
  gd --> indh[Indhold]
  indh --> nyheder["DPS Nyheder<br/>520 ansatte"]
  indh --> indhold["DPS Indhold<br/>430 ansatte"]
  indh --> lyd["DPS Lyd og Musik<br/>410 ansatte"]
  indh --> regioner["DPS Regioner<br/>385 ansatte"]
  gd --> stoette[Produktion og fælles funktioner]
  stoette --> produktion["DPS Produktion<br/>540 ansatte"]
  stoette --> publikum["DPS Publikum og Flader<br/>210 ansatte"]
  stoette --> teknologi["DPS Teknologi<br/>310 ansatte"]
  stoette --> drift["DPS Drift og Økonomi<br/>235 ansatte"]
```
<!-- /GENERERET -->

I simulatoren findes diagrammet i en klikbar udgave under **Organisation**, også med størrelse og systemejerskab.

## Direktorater

<!-- GENERERET:organisation -->
| Direktorat | Ledes af | Ansatte | Budget, mio. kr. | Opgave |
|---|---|---|---|---|
| [Generaldirektør og sekretariat](afdelinger/ledelse.md) | Vibeke Stormgaard | 60 | 70 | Strategi, kontrakt med staten, kommunikation og Lytternes Ombud. |
| [DPS Nyheder](afdelinger/nyheder.md) | Anders Holm-Kjærulf | 520 | 690 | Nyheder, aktualitet, sport og vejr til alle flader. |
| [DPS Indhold](afdelinger/indhold.md) | Fatima Rosenlund | 430 | 1.010 | Drama, underholdning, børn, fakta og indkøbte programmer. |
| [DPS Lyd og Musik](afdelinger/lyd.md) | Jeppe Tangsø | 410 | 480 | Landsdækkende radio, podcast, orkester og kor. |
| [DPS Regioner](afdelinger/regioner.md) | Karna Bølling | 385 | 370 | Syv lokale radiokanaler og regionale nyheder til tv, web og apps. |
| [DPS Produktion](afdelinger/produktion.md) | Torben Kvistgaard-Olsen | 540 | 520 | Studier, OB-vogne, post, grafik, scenografi og playout. |
| [DPS Publikum og Flader](afdelinger/publikum.md) | Signe Maribo | 210 | 240 | Kanalplaner, web, apps, analyse, markedsføring og publikumskontakt. |
| [DPS Teknologi](afdelinger/teknologi.md) | Mikkel Rønnebæk | 310 | 400 | Al it, medieteknologi, data, sikkerhed og platforme. |
| [DPS Drift og Økonomi](afdelinger/drift.md) | Birthe Ask Lund | 235 | 180 | Økonomi, HR, jura, rettigheder, indkøb, ejendomme og beredskab. |
| **I alt** |  | **3.100** | **3.960** |  |
<!-- /GENERERET -->

## Sådan arbejder redaktionerne sammen om én historie

```mermaid
flowchart LR
  tip[Verificering og data<br/>kontrollerer tippet] --> kerne[Centralredaktionen<br/>ejer den fælles kerne]
  reg[Regional redaktion<br/>leverer materiale] --> kerne
  jura[Jura og rettigheder<br/>svarer på, hvad der må bruges] -.-> kerne
  kerne --> web[Digital redaktion<br/>artikel og push]
  kerne --> tv[Kvart i Syv<br/>tv-indslag]
  kerne --> radio[Radioredaktionerne<br/>radioindslag]
  kerne --> some[Digital redaktion<br/>sociale medier]
  tv --> prod[DPS Produktion<br/>afvikling]
  radio --> prod
```

Den redaktion, der begyndte på historien, ejer kernen, indtil Centralredaktionen overtager den. De andre redaktioner ejer hver deres udgave. Se [indholdsmodellen](../arkitektur/indholdsmodel.md).

## Hvem planlægger hvad?

```mermaid
flowchart TB
  raad[Udgivelsesrådet<br/>fælles regler] --> kp[Kanalplanlægning<br/>tv, radio og on demand]
  raad --> dr[Digital redaktion<br/>forside og sociale medier]
  raad --> ev[DPS Produktion<br/>live events og ressourcer]
  kp <--> ev
  kp --> sa[Sendeafviklingen<br/>beslutter i luften]
  ev --> sa
```

## Sådan træffes beslutninger

- **Det publicistiske:** Redaktionerne beslutter indholdet. Generaldirektøren er ansvarlig, men blander sig ikke i den enkelte historie.
- **Kanaler og flader:** DPS Publikum og Flader beslutter placeringen sammen med redaktørerne.
- **Teknologi:** Hvert system har en ejer i forretningen og et produktteam i DPS Teknologi. Fælles principper vedtages i Arkitekturrådet.
- **Penge:** Direktørerne råder over deres egen ramme. Beløb over 5 mio. kr. går til direktionen.

## Tværgående råd

| Råd | Opgave | Mødes |
|---|---|---|
| Programrådet | Balancen mellem genrer, målgrupper og regioner | Hver uge |
| Arkitekturrådet | Principper, standarder og undtagelser | Hver anden onsdag |
| Data- og AI-rådet | Godkender nye brug af data og AI | Månedligt |
| Beredskabsgruppen | Øvelser, planer og beredskabsniveau | Kvartalsvis |
| Udgivelsesrådet | Fælles regler for deling mellem tv, radio, web og sociale medier | Hver uge |

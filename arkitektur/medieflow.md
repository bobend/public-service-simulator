# Medieflow

Der er fire hovedforløb fra idé til publikum. De bruger de samme systemer og de samme id'er, men har forskelligt tempo.

## 1. Nyheder: minutter

```mermaid
flowchart LR
  a[Kilden<br/>tip og verificering] --> b[Pulten<br/>historie] --> c{To par øjne}
  c -->|godkendt| d[Forsiden<br/>web og app]
  c -->|godkendt| e[Køreplan] --> f[Studie] --> g[Masten]
  c -->|retur| b
```

Køreplanen i Pulten styrer studiets grafik, indslag og rullende tekst. Forbindelsen til studieudstyr bygger på MOS-protokollen, så udstyr kan udskiftes hver for sig.

## 2. Egne og eksterne produktioner: måneder

Kurven styrer bestilling og budget. Nøgleskabet booker studier og hold. Optagelser lægges i Magasinet samme dag, og klip sker i arbejdskopier. Det færdige program går gennem Værkstedet og kan derefter planlægges.

## 3. Indkøbte programmer: uger

```mermaid
flowchart LR
  a[Kurven<br/>køb aftalt] --> b[Hjemmel<br/>kontrakt og vindue] --> c[Magasinet<br/>master modtaget]
  c --> d[Værkstedet<br/>kontrol og tekster] --> e[Tavlen<br/>planlagt]
  b -.må vi det?.-> e
  e --> f[Masten<br/>tv]
  e --> g[Strømmen<br/>on demand]
  f -.visning brugt.-> b
```

Tavlen tillader ikke planlægning uden varsel, hvis et af disse forhold mangler:

- gyldig kontrakt og ledige visninger
- godkendt teknisk kontrol
- undertekster
- korrekt aldersgrænse i forhold til tidspunktet
- en varighed, der passer til hullet

## 4. Radio: live

Radio er live som udgangspunkt. Pladetasken leverer playlister, studiet styrer udsendelsen, og Masten distribuerer. De regionale kanaler skifter automatisk mellem lokalt studie og fællessending. På Dogger er skiftet styret af tidevandstabellen.

## Tekniske valg

Transformationen fra fil til udgaver er beskrevet i [transkoderplatformen](transkodning.md), vejen til seerne i [sendekæden](sendekaede.md) og sporene til tilgængelighed i [tilgængelighed](tilgaengelighed.md).

| Område | Valg | Hvorfor |
|---|---|---|
| Studier | IP-baseret produktion efter SMPTE ST 2110, styret med AMWA NMOS | Fælles netværk for lyd, billede og data |
| Fjernproduktion | Komprimeret signal over IP, for eksempel SRT | Mindre udstyr på stedet og færre færgebilletter |
| Programudveksling | IMF og MXF | Udbredte masterformater |
| Lydniveau | EBU R 128 | Ens lydstyrke på tværs af kanaler |
| Metadata | EBUCore som grundlag | Fælles sprog med andre broadcastere |
| Streaming | CMAF til både HLS og DASH | Én pakning til de fleste enheder |
| Undertekster | EBU-TT-D og WebVTT | Tv og web fra samme kilde |
| Oprindelse | C2PA-mærkning af billeder og video | Publikum kan se, hvor materiale kommer fra |
| Radio | DAB+, FM som beredskab, og streaming | Dækning, også når mobilnettet er nede |

Materialet på [Hylde 37](../wiki/hylde-37.md) er en undtagelse: Det bevares, men må ikke afspilles, deles eller analyseres, før rettighederne er afklaret.

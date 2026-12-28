<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->
# DPS Drift og Økonomi

DPS Drift og Økonomi sørger for penge, mennesker, aftaler, bygninger og beredskab. Standardprocesser er en dyd, bortset fra færgen.

| | |
|---|---|
| Ledes af | Birthe Ask Lund, økonomidirektør |
| Ansatte | 235 |
| Budget 2027 | 180 mio. kr. |

## Enheder

```mermaid
flowchart LR
  d["DPS Drift og Økonomi<br/>235 ansatte"]
  d --> e0["Økonomi"]
  d --> e1["HR og overenskomster"]
  d --> e2["Jura og rettigheder"]
  d --> e3["Indkøb"]
  d --> e4["Ejendomme og færge"]
  d --> e5["Beredskab"]
```

| Enhed | Funktion |
|---|---|
| **Økonomi** | Budget, regnskab og fakturaer. |
| **HR og overenskomster** | Løn og ansættelse, overenskomster og vagtregler. |
| **Jura og rettigheder** | Kontrakter, ophavsret, persondata og værker uden kendt ophav. |
| **Indkøb** | Udbud, leverandører og rammeaftaler. |
| **Ejendomme og færge** | Bygninger, vagt, kantine og personalefærgen M/F Sendefladen. |
| **Beredskab** | Planer, øvelser, Sirenen og Bavnen. |

## Hverdagen

Fakturaer betales hver fredag. Løn udbetales sidste bankdag i måneden.

## Samspil

- Husholdningen er fælles for økonomi, HR og løn.
- Hjemmel bruges af jura, indkøb, planlægning og streaming.
- Beredskab og Sendeafviklingen øver Sirenen den første onsdag i maj og november.

## Systemer, afdelingen ejer

- [Hjemmel](../../arkitektur/systemkatalog.md#hjemmel): rettigheder og kontrakter
- [Sirenen](../../arkitektur/systemkatalog.md#sirenen): beredskabsmeddelelser
- [Bavnen](../../arkitektur/systemkatalog.md#bavnen): lora-net til beredskab
- [Husholdningen](../../arkitektur/systemkatalog.md#husholdningen): økonomi, hr og løn

## Kendt for

M/F Sendefladen er bogført som både transportmiddel, mødelokale og kantine.

[Tilbage til organisationen](../organisation.md)

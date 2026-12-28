<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->
# DPS Nyheder

DPS Nyheder leverer nyheder til alle flader. Redaktionen arbejder efter princippet "én historie, flere formater": en historie har én fælles kerne og udkommer i udgaver til tv, radio, web og sociale medier.

| | |
|---|---|
| Ledes af | Anders Holm-Kjærulf, nyhedsdirektør |
| Ansatte | 520 |
| Budget 2027 | 690 mio. kr. |

## Enheder

```mermaid
flowchart LR
  d["DPS Nyheder<br/>520 ansatte"]
  d --> e0["Centralredaktionen"]
  d --> e1["Politik og samfund"]
  d --> e2["Undersøgende redaktion"]
  d --> e3["Verificering og data"]
  d --> e4["Udland"]
  d --> e5["Sport"]
  d --> e6["Vejrredaktionen"]
```

| Enhed | Funktion |
|---|---|
| **Centralredaktionen** | Prioriterer dagens historier og driver DPS Nu. |
| **Politik og samfund** | Dækker Rigsdagen, regionsråd og vejrforhandlinger. |
| **Undersøgende redaktion** | Lange historier, aktindsigter og dataanalyser. |
| **Verificering og data** | Kontrollerer kilder, billeder og påstande, før de udgives. |
| **Udland** | Korrespondenter i ni byer og en i Doggerhavn ved lavvande. |
| **Sport** | Fodbold, håndbold, ringridning og tidevandskrocket på nationalt niveau. |
| **Vejrredaktionen** | Formidler både det vedtagne og det faktiske vejr. |

## Hverdagen

Redaktionsmøder kl. 7.30, 13.00 og 17.15. Det sidste møde låser køreplanen til Kvart i Syv, som går i luften kl. 18.45. Torsdag eftermiddag er reserveret til vejrforliget.

## Samspil

- Kilden modtager tip og telegrammer, som kontrolleres af Verificering og data.
- Pulten samler historier og køreplaner. En anden end forfatteren skal godkende.
- DPS Regioner deler historier med Centralredaktionen begge veje.

## Systemer, afdelingen ejer

- [Kilden](../../arkitektur/systemkatalog.md#kilden): indtag og verificering
- [Pulten](../../arkitektur/systemkatalog.md#pulten): redaktionssystem
- [Vejrhanen](../../arkitektur/systemkatalog.md#vejrhanen): vejrdata og vejrforlig

## Kendt for

Vejrredaktionen har to værter på skærmen: én, der læser det vedtagne vejr op, og én, der kigger ud ad vinduet.

[Tilbage til organisationen](../organisation.md)

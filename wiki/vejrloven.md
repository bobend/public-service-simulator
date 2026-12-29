# Vejrloven

Lov nummer 211 af 1974 giver Rigsdagen ansvar for vejret. Den blev vedtaget efter to regnfulde somre, hvor alle partier havde lovet noget andet. Loven har 14 paragraffer og ingen kendt virkning.

![Pressefoto fra 1974 på Christiansborg: fire rigsdagspolitikere bøjet over et danmarkskort med sol- og regnsymboler under forhandlingerne om Vejrloven](../simulator/billeder/begivenhed-1974-vejrloven.jpg)
*Christiansborg, 1974: Udvalgsforhandlinger om det første vejrforlig efter vedtagelsen af lov nr. 211.*

## De vigtigste paragraffer

| § | Indhold |
|---|---|
| 1 | Vejret er et fælles anliggende. |
| 2 | Næste uges vejr vedtages hver torsdag kl. 19.20. |
| 4 | Forliget kræver mindst 90 af 179 mandater. |
| 7 | Meteorologerne kan afgive mindretalsudtalelse. |
| 9 | Ingen region må tildeles regn mere end tre uger i træk uden kompensation. |
| 11 | Afviger det faktiske vejr fra det vedtagne, har vejret handlet på eget ansvar. |
| 14 | Loven gælder også på Dogger, når der er nogen til stede. |

## Sådan foregår det

Mandag sender regionerne deres ønsker. Onsdag udarbejder Vejrministeriet et udkast, som er lækket tirsdag. Torsdag kl. 19.20 forhandles der for åben skærm i [Vejrforliget](programmer.md). Forhandlingerne varer planlagt 40 minutter og i praksis, til de er færdige.

Bliver partierne ikke enige, gælder nødvejret: let skyet, 11 grader og svag vind fra vest.

## Vejret på DPS

DPS formidler både det vedtagne og det faktiske vejr. De må aldrig vises, så man kan forveksle dem. Det vedtagne vejr har en ramme af Rigsdagens segl, og det faktiske har et vindue.

Varsler om farligt vejr følger altid det faktiske vejr. Det blev præciseret i 1998 og er den eneste ændring af loven, som blev vedtaget enstemmigt.

## Hvorfor det er godt for arkitekturen

Vejret giver to modstridende kilder om det samme emne, begge officielle. [Vejrhanen](../arkitektur/systemkatalog.md#vejrhanen) skal kunne gemme begge, sige hvor de kommer fra, og lade varsler vinde. Samme problem findes i mindre skala alle steder, hvor to systemer mener noget om det samme.

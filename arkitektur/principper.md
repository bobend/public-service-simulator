# Arkitekturprincipper

Ti principper styrer alle valg. Undtagelser er tilladt, men skal godkendes i Arkitekturrådet, have en ejer og have en udløbsdato.

| Princip | Det betyder i praksis |
|---|---|
| **1. Sendefladen først** | Intet andet system må kunne tage tv, radio eller varsling ned. Sendekritiske systemer har egne ressourcer og kan køre 24 timer uden kontakt til resten. |
| **2. Ét indhold, mange flader** | Historier og programmer oprettes én gang med ét id. Tv, radio, web og apps er visninger af det samme indhold. |
| **3. Hændelser frem for kopier** | Systemer fortæller, hvad der er sket. Andre reagerer. Ingen læser direkte i andres databaser. |
| **4. Køb det almindelige, byg det særlige** | Økonomi, HR, login og planlægning er standard. Vejrforlig, anbefalinger og varsling bygger DPS selv. |
| **5. Åbne standarder** | Formater og protokoller vælges, så en leverandør kan skiftes uden at skifte arbejdsgange. |
| **6. Mennesker har det sidste ord** | AI foreslår. En redaktør udgiver. Kritiske handlinger kræver to personer. |
| **7. Forklarligt for borgerne** | DPS kan forklare, hvorfor nogen fik en anbefaling, og hvilke data den bygger på. |
| **8. Alle kan være med** | Digitale flader følger WCAG 2.2 AA. Tilgængelighed er et krav for at gå i luften. |
| **9. Teams ejer det, de bygger** | Samme team udvikler, driver og har vagten. Platformen gør den rigtige løsning til den nemme. |
| **10. Beslutninger kan prøves** | Vigtige valg afprøves i simulatoren mod mindst ét alternativ, før de vedtages. Målingen gemmes sammen med [beslutningen](beslutninger.md#målinger-fra-laboratoriet). |

## Hvornår bygger DPS selv?

Et system bygges kun internt, hvis svaret er ja til mindst to af spørgsmålene:

1. Er opgaven særlig for public service?
2. Findes der ingen standardløsning, som dækker mindst 80 % af behovet?
3. Vil afhængighed af en leverandør true redaktionel uafhængighed eller beredskab?

Derfor er kun Vejrhanen, Nikket, Sirenen og Bavnen markeret som "Byg" i [systemkataloget](systemkatalog.md).

# Planlægning af flow og on demand

En lineær kanal er en rækkefølge i tid. On demand er et katalog med åbningstider. DPS planlægger dem i samme værktøj, fordi det ene ofte er lavet af det andet.

## Tre planer, der hænger sammen

| Plan | Spørgsmål | Horisont | System |
|---|---|---|---|
| **Udgivelsesplan** | Hvornår og hvor er programmet tilgængeligt? | Måneder | Tavlen |
| **Sendeplan** | Hvad kommer efter hvad på kanalen? | 14 dage | Tavlen |
| **Afvikling** | Hvad sker der lige nu? | Timer og sekunder | Masten |

Planerne går ned gennem lagene. Virkeligheden går op igen: Når live trækker ud, skal guide og on demand vide det.

## Fem udgivelsesmodeller

Hvert program har én model. Den kan ændres pr. afsnit, men er sat på forhånd, så ingen skal huske noget om aftenen.

<!-- GENERERET:modeller -->
| Model | Hvad sker der? | Eksempler |
|---|---|---|
| **Digital først** | Ligger i DPS Se syv dage før premieren på tv. | Slusen, Saltvand, The Lighthouse Accountants |
| **Samtidig** | Kan ses on demand fra det øjeblik, udsendelsen begynder. | Kartoffeldysten, Hvad koster en færge?, Under hammeren i Hobro |
| **Afledt af flow** | Udsendelsen optages, klippes efter mærkerne og lægges ud få minutter efter. | Kvart i Syv, Kvart over Seks, Morgenvagten |
| **Altid tilgængelig** | Ligger i kataloget uafhængigt af tv-planen. | Haveskuret, Toldboden, Den våde vinter 1658 |
| **Kun flow** | Vises kun på kanalen. Bruges, når rettighederne ikke dækker streaming. | Døgnet rundt, Fjeldpolitiet, Natkartoflen |
<!-- /GENERERET -->

## Når on demand laves af flow

```mermaid
flowchart LR
  a[Masten<br/>sender og mærker] --> b[Strømmen<br/>optager signalet]
  b --> c{Må vi vise det<br/>on demand?}
  c -->|ja| d[Klip start og slut<br/>efter mærker]
  c -->|nej| x[Kun flow]
  d --> e[Helt program<br/>i DPS Se]
  d --> f[Et klip pr. indslag]
  d --> g[Kun lyd<br/>i DPS Lyt]
  f --> h[Kobles til historiens<br/>artikel]
```

Forløbet bygger på mærker i signalet. De fortæller præcist, hvornår programmet og hvert indslag begynder og slutter. Standarden SCTE 35 bruges til sådanne mærker, og flere leverandører beskriver, hvordan de kan gøre [et livesignal til on demand](https://docs.unified-streaming.com/documentation/capture/live-to-vod.html).

Reglerne for, hvem der må se hvad hvornår, kan udveksles i [SCTE 224](https://account.scte.org/standards/library/catalog/scte-224-event-scheduling-and-notification-interface/). I arkitekturen er Hjemmel kilden, og formatet er kun til udveksling.

## Regler, der afgør konflikter

1. **Rettigheden vinder altid.** Et on demand-vindue kan aldrig være længere end kontrakten.
2. **Den faktiske udsendelse vinder over planen.** On demand klippes efter mærker, ikke efter sendeplanen.
3. **Den fil, der har højest kvalitet, vinder.** Findes programmet som færdig fil, bruges den frem for optagelsen af flow.
4. **Digital først kræver færdig fil.** Et liveprogram kan ikke være digitalt først. Det er forsøgt.

## Hvad ligger hvor i kataloget?

- **Produceret som fil:** drama, dokumentar, børn. Filen findes før udsendelsen.
- **Afledt af flow:** nyheder, debat, vejrforlig. Filen opstår af udsendelsen.
- **Kun digitalt:** ekstra kameraer, hele pressemøder, udvidede interview. Kommer aldrig på en kanal.

## Prøv det i simulatoren

Åbn **Tavlen** og fanen **Udgivelsesplan** for at ændre model. Sæt derefter farten op, til Kvart i Syv er slut, og se klippene dukke op i **Strømmen** og på **Web og apps**.

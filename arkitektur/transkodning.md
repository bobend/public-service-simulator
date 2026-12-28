# Transkoderplatformen

Transkoderplatformen gør én fil eller ét signal til alle de udgaver, som sendere, web og apps har brug for. Den er en del af [Værkstedet](systemkatalog.md#værkstedet), men er bygget som en fælles tjeneste, som også Pulten, Magasinet og Strømmen bruger.

## Opbygning

```mermaid
flowchart TB
  subgraph ind[Ind]
    f[Filer fra Magasinet]
    l[Livesignaler]
  end
  subgraph styr[Styring]
    k[Kø med prioritet] --> s[Skærer filer i korte stykker]
  end
  subgraph arb[Noder]
    e[Egne noder<br/>grundlast og live]
    c[Cloudnoder<br/>spidser og arkiv]
  end
  subgraph ud[Ud]
    q[Kvalitetskontrol] --> p[Pakning<br/>CMAF, HLS og DASH]
  end
  f --> k
  l -->|egne noder, aldrig i kø| e
  s --> e
  s --> c
  e --> q
  c --> q
  t[Tolken<br/>tekst, syn, tegn, oplæsning] --> p
  p --> st[Strømmen]
  q -->|transkodning.faerdig.v1| r[Rørposten]
```

## Seks regler

1. **Én mellemmaster.** Alt omsættes først til samme høje kvalitet. Så skal hvert nyt format kun læres én gang.
2. **Live har egne noder.** En kø af arkivbånd må aldrig kunne tage plads fra Kvart i Syv.
3. **Nyheder går forrest.** Filer deles i stykker på få sekunder. Derfor kan et nyhedsklip overhale en film, der allerede er i gang.
4. **Alt kan køres igen.** Et job har et id, og samme job giver samme resultat. En node må dø uden at nogen ringer.
5. **Pakning sker til sidst.** Billede, lyd, undertekster og tegnsprog gemmes hver for sig og samles, når de afspilles.
6. **Originalen røres aldrig.** Udgaver kan slettes og laves igen, når et bedre format kommer.

## Formater

<!-- GENERERET:codecs -->
| Format | Regnearbejde | Data pr. seer | Kan bruges af | Bemærkning |
|---|---|---|---|---|
| **H.264** | 1× | 5 Mbit/s | 100 % | Kan afspilles af næsten alt. Er altid med. |
| **HEVC** | 3× | 3,4 Mbit/s | 60 % | Nyere tv og telefoner. |
| **AV1** | 8× | 2,7 Mbit/s | 30 % | Mindst data, mest regnearbejde. |
<!-- /GENERERET -->

Arbejde og data er antagelser og afhænger af udstyr, indstillinger og indhold. Princippet er stabilt: Nyere formater sparer data hos seeren og koster regnekraft hos DPS. Et program, som få ser, bør derfor ikke laves i alle formater på forhånd.

| Indhold | H.264 | HEVC | AV1 |
|---|---|---|---|
| Live | Altid | Store begivenheder | Senere |
| Nyhedsklip | Med det samme | Ved mange visninger | Nej |
| Drama og store programmer | Ja | Ja | Ja, inden premieren |
| Arkiv | Kun ved efterspørgsel | Nej | Nej |

**Tilpasning til hvert program** betyder, at Værkstedet først prøver kvaliteten på udsnit og derefter vælger datamængde. Natkartoflen bevæger sig meget lidt og kan klare sig med en brøkdel af det, pokalfinalen kræver.

Brug af formater kan være omfattet af patenter og licenser. Det skal afklares med jurister og indkøb før et valg.

## Kvalitetskontrol

| Kontrol | Sker | Hvis den fejler |
|---|---|---|
| Længde, billedfrekvens og lydspor | Ved modtagelse | Filen sendes retur med en begrundelse |
| Lydstyrke efter EBU R 128 | Ved modtagelse | Rettes automatisk inden for faste grænser |
| Sort billede og stilhed | Efter transkodning | Et menneske ser på stedet. Radio Hede er undtaget for stilhed |
| Billedkvalitet målt mod mellemmasteren | Efter transkodning | Laves igen med mere data |
| Undertekster og lydspor følger billedet | Efter pakning | Udgives ikke |

## Størrelse

Platformen dimensioneres efter to tal: noder til live, som altid er tændt, og noder til filer, som kan svinge. Egne noder dækker en normal dag. Cloudnoder tages i brug, når køen er på vej til at overskride en frist, og bruges til arkivet om natten. Materiale fra kildezonen må aldrig sendes til cloud.

## Prøv det i simulatoren

Åbn **Værkstedet, Transkodning**. Slå AV1 til, skru ned for noderne, og skift til "Først til mølle". Følg derefter virkningen på data pr. seer i **Strømmen, Medie-CDN**.

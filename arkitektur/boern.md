# Børn og digitale flader

Børn bruger DPS på delte enheder, uden at kunne læse alt og uden at kunne overskue, hvad de siger ja til. Derfor får DPS Pjat sine egne krav, men ikke sin egen platform. Universet er beskrevet i [DPS Pjat](../wiki/dps-pjat.md) og [Halvstor](../wiki/halvstor.md).

## Samme systemer, strammere regler

```mermaid
flowchart LR
  pulten[Pulten<br/>kerne og udgaver] -->|børneudgave,<br/>godkendt af redaktionschef| forsiden[Forsiden<br/>Halvstor]
  tavlen[Tavlen<br/>lukketid og aldersmærke] --> forsiden
  tavlen --> masten[Masten<br/>DPS Pjat]
  hjemmel[Hjemmel<br/>figurer og programmer] --> forsiden
  sirenen[Sirenen] --> forsiden
  sirenen --> masten
  forsiden --> app[Pjat-appen<br/>og web]
  forsiden -->|kun samlede tal| maaleren[Måleren]
  noeglen[Nøglen<br/>login] -.ikke forbundet.- app
```

## Krav

| Krav | Sådan løses det | Vises i simulatoren |
|---|---|---|
| Ingen persondata | Pjat er ikke forbundet med Nøglen. Fremskridt ligger kun på enheden | "Til de voksne" på øen |
| Ingen personlige anbefalinger | Nikket kaldes ikke. En redaktør vælger rækkefølgen | Fast rækkefølge |
| Kun samlede målinger | Forsiden tæller visninger pr. døgn uden enheds-id | Måleren |
| Fast lukketid | Tavlen ejer tidspunktet. Kanal og app følger samme regel | Øen sover efter kl. 20 |
| Rigtigt indhold til alderen | Aldersmærke på programmet. Hjemmel afviser resten | Aldersgrænse i Tavlen |
| Voksen redaktion | Kun en redaktionschef kan udgive en børneudgave | Pulten, Deling |
| Varsling når alle | Sirenen går forud for alle andre regler, også lukketiden | Varsling på Halvstor |

Kravene er DPS' egne. En virkelig løsning skal vurderes juridisk, blandt andet efter databeskyttelsesreglerne om børn. Tal med jurister og databeskyttelsesrådgiver, før noget bygges efter dette dokument.

## Børneudgaven

Børneudgaven er den syvende udgave i [indholdsmodellen](indholdsmodel.md). Den bruger de samme faktafelter som de andre og har tre faste dele: hvad der sker, hvorfor, og hvad det betyder for barnet.

- **Ret én gang:** Når kernen rettes, markeres børneudgaven som forældet. Den skrives ikke om automatisk, fordi en ny oplysning kan kræve en ny forklaring.
- **AI må foreslå, ikke udgive:** Bisidderen kan foreslå et lettere ord. Et menneske skriver og godkender teksten.
- **Pris:** En børneudgave koster cirka 25 minutters arbejde. Tallet er en antagelse.

## Figurer som rettigheder

En figur er et værk i Hjemmel med egne regler for flader, medvirken og godkendelse. Øens otte figurer har alle flader. Indkøbte figurer har kun det, aftalen giver. Derfor kan Monsterskolen ses som program, men ikke indgå i legene på øen.

## Prøv at udfordre det

- Skal børn have deres egen app, eller skal alt ligge i DPS Se med en børnetilstand?
- Hvordan ved vi, om øen virker, når vi ikke måler det enkelte barn?
- Må en lukketid sættes af redaktionen, eller skal forældre kunne flytte den?

# Rettidige klokker

En udsendelse kan ikke nå frem i samme øjeblik, som den bliver til. [Sendekæden](sendekaede.md#hvor-gammelt-er-live) tager mellem 2,8 og 22,4 sekunder. Når et bestemt sekund er selve indholdet, må indholdet derfor ligge hos modtageren på forhånd og kun vente på tiden. [Rådhusklokkerne](../wiki/raadhusklokkerne.md) er prøven på idéen.

## Princippet

```mermaid
flowchart LR
  k1[Webserveren] --> i[Intervaller]
  k2[Cloudflare] --> i
  k3[Time.Now] --> i
  i --> e[Enighed] --> u[Uret]
  u --> l[Klokker lægges i kø<br/>1,2 sek. før]
  u --> b[Billede, visere og hamre]
  h[Højttalerens forsinkelse] --> l
```

1. Hver kilde spørges flere gange. Et svar siger kun, at den rigtige tid ligger i et interval, som er lige så langt som ventetiden.
2. Intervallerne skæres til den fælles del. En webserver, der kun svarer i hele sekunder, kan derfor også bruges, når den spørges omkring sekundskiftet.
3. Kilderne sammenlignes. En kilde, der er uenig med de andre, bliver ikke brugt.
4. Klokkerne lægges i lydkortets egen kø. Browseren oplyser, hvor længe lyden er om at nå højttaleren, og det trækkes fra.

Skærmen viser den usikkerhed, der er målt. Kan ingen kilde nås, bruges enhedens ur, og det står der også.

## Det, der stadig kan gå galt

| Fejl | Følge | Løsning |
|---|---|---|
| Trådløs højttaler eller tv oplyser ikke sin forsinkelse | Klokkerne lyder for sent | Kan rettes med en skyder |
| Svar er hurtigere den ene vej end den anden | Fejl på højst halvdelen af ventetiden | Vises som usikkerhed |
| Netværk uden adgang til kilderne | Enhedens ur bruges | Vises på skærmen |
| Billedet hakker | Klokkerne er upåvirkede | Lyd og billede kører hver for sig |

## Hvad kan idéen ellers bruges til?

- Nedtælling til valgresultatet kl. 20, hvor alle flader skal skifte samtidig.
- Prøver af Sirenen, hvor en enhed uden net kan have lyden liggende.
- Overgange mellem [flow og streaming](live-og-events.md), så naboen ikke jubler først.

Idéen passer ikke til indhold, som ikke er kendt på forhånd. Et mål i pokalfinalen kan ikke lægges i kø.

# Sendekæde, continuity og medie-CDN

Dokumentet følger signalet fra kameraet til skærmen: først den direkte afvikling, så kanalens samlepunkt, og til sidst distributionen på nettet.

## Sendekæden

```mermaid
flowchart LR
  st[Studie og OB] --> kr[Kontrolrum<br/>billede, lyd, grafik]
  kr --> co[Continuity<br/>kanalen samles]
  fil[(Filer<br/>de næste 24 timer)] --> co
  sir[Sirenen] ==> co
  tolk[Tolken<br/>spor] --> co
  co --> ko[Kodning]
  ko --> mx[Samling til antenne og DAB+] --> se[Sendere]
  ko --> pk[Pakning og oprindelse] --> cdn[Medie-CDN] --> af[Apps og web]
```

Alle led findes to gange og sender hele tiden. Der er ikke et ben, som skal startes først, når det går galt.

<!-- GENERERET:led -->
| Led | Ben A | Ben B | Opgave |
|---|---|---|---|
| **Studie og OB** | Ballen | Aarhus | Kameraer, lyd og signaler udefra. |
| **Kontrolrum** | Kontrolrum 1 | Kontrolrum 2 | Billedet klippes, og grafikken lægges på. |
| **Continuity** | DC Kalk | DC Klint | Kanalens samlepunkt: programmer, trailere, speak, logo og tilgængelighed. |
| **Kodning** | DC Kalk | DC Klint | Signalet komprimeres til antenne, radio og net. |
| **Transport** | Fiber nord | Fiber syd | To adskilte veje til sendere og til streaming. |
<!-- /GENERERET -->

**Krydsforbindelser** gør forskellen. Uden dem er hvert ben en kæde for sig, og én fejl i hvert ben er nok til at slukke. Med dem kan hvert led vælge det bedste signal fra leddet før, og kæden bryder først, når begge ben svigter i samme led. Prisen er mere udstyr til at sammenligne og skifte signaler.

Mellem studier og datacentre bruges to adskilte fiberveje med samme signal. Modtageren samler dem pakke for pakke. Princippet er beskrevet i standarden SMPTE ST 2022-7. Den bør læses i originalen før et valg af udstyr.

## Continuity

Continuity er det sted, hvor programmer bliver til en kanal. Her ligger fem lag oven på hinanden:

| Lag | Indhold | Regel |
|---|---|---|
| 1. Program | Live eller fil efter planen | Skift på billedet |
| 2. Overgang | Trailere, speak og kending | Fylder præcis frem til næste faste tidspunkt |
| 3. Grafik | Logo, "straks" og programinformation | Aldrig oven på undertekster |
| 4. Tilgængelighed | Undertekster, lydspor og tegnsprog | Følger programmet gennem overgangen |
| 5. Varsling | Sirenen | Altid øverst og kan ikke slås fra |

Når et liveprogram slutter for tidligt eller for sent, beregner Masten en ny overgang. Rækkefølgen for, hvad der udgår, er fast: speak, trailere og til sidst kendingen. Er der ingen pause tilbage, gælder reglerne i [live og events](live-og-events.md).

## Hvor gammelt er "live"?

<!-- GENERERET:forsinkelse -->
| Vej til publikum | Fra kamera til skærm | Største led |
|---|---|---|
| Antenne-tv | 3,5 sek. | Kodning, 1,5 sek. |
| DAB+ | 2,8 sek. | Samling og sender, 1,2 sek. |
| DPS Se, lav forsinkelse | 5 sek. | Buffer hos seeren, 2,7 sek. |
| DPS Se, almindelig | 22,4 sek. | Buffer hos seeren, 16 sek. |
<!-- /GENERERET -->

Tallene er antagelser og bruges til at vise forholdet mellem leddene. Hos seere på nettet er det bufferen i afspilleren, der fylder mest, ikke netværket. Lav forsinkelse kræver kortere stykker, flere hentninger og giver mindre tid til at redde en dårlig forbindelse.

Ét sted er selv 2,8 sekunder for meget: nytårsaften kl. 24. Der flytter DPS klokkerne ud i seerens egen enhed. Se [rettidige klokker](rettidig-tid.md).

## Medie-CDN

```mermaid
flowchart LR
  o1[Oprindelse<br/>DC Kalk] --> sk[Skjold<br/>samler hentninger]
  o2[Oprindelse<br/>DC Klint] --> sk
  sk --> a[Net A] --> s[Seere]
  sk --> b[Net B] --> s
  sk --> d[Nærlageret<br/>hos bredbåndsselskaber] --> s
  sty[Styring] -.rækkefølge.-> s
  s -.målt kvalitet.-> sty
```

| Valg | Hvorfor | Pris |
|---|---|---|
| **Flere net i brug samtidig** | Ingen leverandør kan alene slukke for DPS | Flere aftaler og ens målinger på tværs |
| **Skjold foran oprindelsen** | Hvert net henter hvert stykke én gang i stedet for én gang pr. kant | Et ekstra led, der skal findes to steder |
| **Nærlager hos bredbåndsselskaberne** | Aflaster forbindelserne, når alle ser det samme | Egne servere, der skal passes |
| **Styring i afspilleren** | Kan flytte seere midt i en udsendelse | Afspilleren skal understøtte det |
| **Korte stykker kun til live** | Lav forsinkelse, hvor den betyder noget | Otte gange så mange hentninger ved et halvt sekund frem for fire |

Styringen kan følge mønsteret *content steering*: Afspilleren henter med jævne mellemrum en liste over net i prioriteret rækkefølge. Forslaget er beskrevet i [et udkast hos IETF](https://datatracker.ietf.org/doc/html/draft-pantos-content-steering-03), som anbefaler fem minutter mellem hentningerne. Det er et udkast og ikke en vedtaget standard.

Tilgængelighed vejer på samme vægt: Et ekstra lydspor fylder kun lidt, men tegnsprog som eget videospor skal med i kapacitetsberegningen.

## Prøv det i simulatoren

- **Masten, Sendekæde:** Afbryd led i ben A og B, og slå krydsforbindelserne fra.
- **Masten, Continuity:** Lad Kvart i Syv slutte for sent, og se overgangen skrumpe.
- **Strømmen, Medie-CDN:** Vælg vejrforlig i en ferieuge, og afbryd Net A.

Kapacitet, antal kanter og data pr. seer er antagelser. Før et rigtigt valg skal de erstattes af målinger og leverandørernes egne tal.

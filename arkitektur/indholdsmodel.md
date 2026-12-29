# Indholdsmodel: én historie, mange flader

Den samme historie skal kunne bruges i radio, tv, på web og på sociale medier uden at blive researchet fire gange og uden at være den samme fire gange. Modellen skiller derfor det, vi ved, fra måden, vi fortæller det på.

## Fire lag

```mermaid
flowchart LR
  subgraph kerne[Historiens kerne]
    v[Vinkel]
    f[Fakta med kilde]
    m[Materiale<br/>video, lyd og foto]
    r[Rettigheder pr. flade]
  end
  kerne --> a[Artikel]
  kerne --> p[Push]
  kerne --> t[Tv-indslag]
  kerne --> l[Radioindslag]
  kerne --> k[Kort lodret video]
  kerne --> b[Billedserie]
  kerne --> bo[Børneudgave]
  a --> web[(dps.example<br/>og DPS Nyt)]
  p --> web
  t --> flow[(Kvart i Syv)]
  t --> se[(DPS Se)]
  l --> ord[(DPS Ord og regioner)]
  l --> lyt[(DPS Lyt)]
  k --> some[(Sociale medier)]
  b --> some
  bo --> halv[(Halvstor og<br/>Kvart over Seks)]
```

| Lag | Indhold | Ejer |
|---|---|---|
| **Kerne** | Det, der er sandt på tværs: vinkel, fakta, kilder, materiale og rettigheder | Den redaktion, der fører historien |
| **Udgave** | Historien formet til én flade, med egen længde, tone og opbygning | Den redaktion, der kender fladen |
| **Udgivelse** | Hvor og hvornår en udgave er synlig | Fladens redaktør |
| **Brug** | Hvordan publikum mødte den | Måleren |

En udgave gemmer, hvilken version af kernen den bygger på. Det er hele tricket: Når kernen rettes, ved systemet, hvilke udgaver der er forældede.

## Udgaverne

<!-- GENERERET:udgaver -->
| Udgave | Hvor | Ejes af | Form | Ved rettelse |
|---|---|---|---|---|
| **Artikel** | dps.example og DPS Nyt | Centralredaktionen | Tekst med billede eller video | Opdateres fra kernen |
| **Push** | DPS Nyt | Centralredaktionen | Højst 110 tegn | Opdateres fra kernen |
| **Tv-indslag** | Kvart i Syv og DPS Se | Kvart i Syv | Klippet indslag, 1.30 til 3 minutter | Skal laves om af redaktionen |
| **Radioindslag** | DPS Ord, regionerne og DPS Lyt | Radioredaktionerne | Speak og lydklip, 1 til 4 minutter | Skal laves om af redaktionen |
| **Kort lodret video** | Sociale medier og DPS Nyt | Digital redaktion | Højst 60 sekunder, tekst på billedet | Skal laves om af redaktionen |
| **Billedserie** | Sociale medier | Digital redaktion | Tre til fem kort med én oplysning på hvert | Opdateres fra kernen |
| **Børneudgave** | Halvstor og Kvart over Seks | Børneredaktionen | Hvad sker der, hvorfor, og hvad betyder det for dig? | Skal laves om af redaktionen |
<!-- /GENERERET -->

## Hvad deles, og hvad deles ikke?

- **Fakta, citater og kilder deles altid.** De rettes ét sted.
- **Materiale deles, hvis rettigheden dækker fladen.** Et bureaufoto kan være fint på web og ulovligt på sociale medier.
- **Rubrikker og speak deles ikke.** En god radiointroduktion er sjældent en god rubrik.
- **Godkendelse deles delvist.** To par øjne på kernen gælder alle udgaver. En udgave med ny påstand skal godkendes igen.

## Når noget skal rettes

1. En journalist foreslår rettelsen, og en redaktionschef godkender den. Kernen får et nyt versionsnummer.
2. Pulten udsender `kerne.rettet.v1`.
3. Tekster, der henter oplysningen fra kernen, opdateres. Artiklen får en synlig rettelse.
4. Tv, radio og korte videoer kan ikke rette sig selv. De markeres som forældede og bliver trukket fra on demand, til en ny udgave er klar.
5. Opslag på sociale medier rettes eller trækkes tilbage fra Opslaget.

En udsendelse, der allerede har været i luften, kan ikke rettes. Den får en rettelse i næste udsendelse og en note i arkivet.

## Artikler, temasider og løbende dækning

På de digitale flader samles udgaverne i flere redaktionelle former, som alle bygger på de samme id'er:

- **Artikler:** Strukturerede nyhedsudgaver på dps.example og DPS Nyt med rubrik, brødtekst, byline, faktabokse, indlejrede billeder, video- og lydindslag samt automatisk opdatering og synlig rettelseslog ved rettelse i kernen.
- **Temasider:** Kuraterede samlingssider om længerevarende sager eller begivenheder (f.eks. *Vejrforliget 2027*, *Regionsvalg*, *Grønmarksbeslutningen* eller *Flodligaen*). En temaside samler artikler, tv- og radioindslag, hele programmer/værker, tidslinjer, baggrundsforklaringer og udvalgte arkivklip på ét sted.
- **Liveblogs og sektioner:** Tidsstemplede opdateringer under hurtige forløb (valg, sport, stormflod) samt redaktionelle forsider og regionale sektioner.
- **Billeder, lyd, video og råmateriale:** Materiale kan bruges på tværs af artikler, indslag og udsendelser, når rettighederne i Hjemmel dækker fladen, og citater peger direkte tilbage til tidskoden i råmaterialet.

Hele sammenhængen mellem værker, serier, indslag, billeder, lyd, video, råmateriale og nyheder er beskrevet i den samlede [domænemodel](domaenemodel.md).

## Id'er

Historien, udgaven, indslaget og mediefilen har hver sit id (`dps:historie:*`, `dps:artikel:*`, `dps:indslag:*`, `dps:medie:*`, `dps:tema:*`). Et tv-indslag i arkivet peger derfor stadig på historien ti år efter. Til udveksling med bureauer og andre medier kan kernen udtrykkes i IPTC's formater, herunder NewsML-G2, som også har en type til [planlægning af dækning](https://iptc.org/standards/newsml-g2).

Tanken om at organisere nyhedsarbejdet efter historier frem for udsendelser er velkendt i branchen, se for eksempel [denne gennemgang](https://www.tvtechnology.com/opinions/storycentric-workflow). DPS' model er vores egen forenkling.

## Prøv det i simulatoren

Åbn **Pulten** og fanen **Deling**. Lav udgaver, ret en oplysning, og se, hvem der følger med. Skift derefter indholdsmodel i **Laboratoriet**.

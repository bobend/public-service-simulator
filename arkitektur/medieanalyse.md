# Transkription og analyse af medier

DPS modtager 900 timer video og lyd i døgnet. Ingen kan se det hele. Bisidderen kan finde rundt i det, men den afgør ikke, hvad der er sandt, og den udgiver ikke noget.

Multimodal analyse betyder, at tale, billede, lyde og tekst i billedet læses hver for sig og lægges på samme tidslinje. Så kan en journalist finde "stedet, hvor hun taler om prisen, mens færgen lægger til".

## Forløbet

```mermaid
flowchart LR
  m[Magasinet<br/>nyt materiale] --> h{Må det<br/>analyseres?}
  h -->|nej eller ved ikke| x[Spærret]
  h -->|ja| d[Deles op<br/>i scener og ytringer]
  d --> t[Tale og talere]
  d --> b[Hvad ses]
  d --> l[Lyde og musik]
  d --> s[Tekst i billedet]
  t --> f[Fælles tidslinje<br/>med sikkerhed i procent]
  b --> f
  l --> f
  s --> f
  f --> r[Menneske retter<br/>og godkender]
  r -->|analyse.klar.v1| u[Pulten, Tolken,<br/>Magasinet]
```

Kontrollen af, om materialet må analyseres, ligger først. Den spørger Hjemmel om rettigheder og Magasinet om zone. "Ved ikke" betyder nej.

## Arbejdsgange, som bruger analysen

<!-- GENERERET:processer -->
| Proces | Trin | Mennesket | Leverer til | Kører |
|---|---|---|---|---|
| **Undertekster til færdigt program** | Tale til tekst, Hvem taler?, Opdeling i læsbare linjer, Lydeffekter | Undertekster retter og godkender | Tolken | Eget datacenter |
| **Undertekster til live** | Tale til tekst med ordbog fra Pulten, Tegnsætning | Redaktør retter undervejs | Masten | Eget datacenter |
| **Find rundt i råmateriale** | Tale til tekst, Sceneskift, Hvad ses, Lyde, Tekst i billedet | Journalist kontrollerer citater mod lyden | Pulten og Magasinet | Eget datacenter |
| **Udkast til synstolkning** | Find pauser i talen, Beskriv handling, Forkort til pausen | Synstolk skriver om og indtaler | Tolken | Eget datacenter |
| **Kapitler, klip og forslag til some** | Emneskift, Tale til tekst, Forslag til udsnit i lodret format | Digital redaktion vælger | Strømmen og Opslaget | Cloud i EU |
| **Berig arkivet** | Tale til tekst, Hvad ses, Musik, Sammenlign med andre optagelser | Arkivar godkender emneord i stikprøver | Magasinet | Eget datacenter, om natten |
| **Kontrol af indsendt materiale** | Oprindelsesmærke, Sted ud fra skilte og landskab, Tegn på redigering, Søg efter tidligere brug | Verificering og data afgør altid | Kilden | Eget datacenter |
<!-- /GENERERET -->

## Hvad gemmes?

| Felt | Eksempel |
|---|---|
| Medie og tid | `dps:medie:faergen`, 25 til 38 sekunder |
| Lag | Tale |
| Resultat | "Det svarer til en sulten hund" |
| Sikkerhed | 61 % før rettelse |
| Model og version | Navn på den model, der blev brugt |
| Rettet af | Rolle og tidspunkt |

Analysen er et lag oven på originalen. Den kan slettes og laves om med en bedre model. Rettelser fra mennesker overskrives aldrig af en ny kørsel.

Et citat, der sendes til Pulten, har altid en henvisning til tidspunktet i optagelsen. Redaktøren kan derfor høre stedet med ét klik.

## Hvor kører det?

| Materiale | Sted |
|---|---|
| Råmateriale, live og arkiv | Eget datacenter |
| Udsendte programmer | Cloud i EU er tilladt |
| Anonyme kilder | Kun på en maskine uden net hos redaktionen. Bisidderen har ingen adgang |
| Hylde 37 | Ingen steder, før rettighederne er afklaret |

Modeller kan skiftes, fordi alle kald går gennem Bisidderen. Hver ny model prøves mod et fast sæt optagelser: rent studie, blæst, skånsk, doggersk og en politiker, der taler i munden på en anden.

## Grænser

- **Ingen genkendelse af private personer.** Analysen beskriver, hvad der ses. Navne sættes på af redaktionen. Stemmer mærkes "Taler 1", indtil et menneske navngiver dem.
- **Råmateriale er persondata.** Optagelser af mennesker kræver et formål, adgangsstyring og slettefrist, også når intet udgives.
- **Sikkerheden i procent er modellens eget bud.** Den er god til at finde steder, der skal kontrolleres. Den er ikke et bevis for, at resten er rigtigt.
- **Kun nogle sprog virker godt.** Kvaliteten måles pr. dialekt. Er den for lav, slås automatikken fra.
- **DPS' indhold træner ikke andres modeller** uden en aftale om rettigheder.

Retlige krav til persondata og AI er ikke vurderet her. De skal afklares med jurister, før et rigtigt system tages i brug.

## Prøv det i simulatoren

Åbn **Bisidderen**. Søg efter "sæl", find det usikre sted i færgeinterviewet, ret det, og send citatet til Pulten. Eksemplerne er faste, og der kaldes ingen AI-tjeneste.

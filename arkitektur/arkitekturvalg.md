# Arkitekturvalg, der kan afprøves

Simulatoren er lavet til at prøve idéer af. Fire af de vigtigste valg kan skiftes i **Laboratoriet**, og hele miljøet opfører sig derefter.

<!-- GENERERET:valg -->
### Indholdsmodel

Hvordan deler redaktionerne en historie?

| Mulighed | Hvad betyder det? | Valgt i målarkitekturen |
|---|---|---|
| **Fælles kerne** | Alle udgaver peger på samme fakta. En rettelse når alle. | Ja |
| **Kopi til hver flade** | Hver redaktion kopierer og arbejder videre selv. Ingen ved, hvem der har den gamle oplysning. |  |

### Integration

Hvordan får systemer besked?

| Mulighed | Hvad betyder det? | Valgt i målarkitekturen |
|---|---|---|
| **Hændelser med kø** | Besked med det samme. Venter i kø, hvis modtageren er nede. | Ja |
| **Direkte kald** | Besked med det samme. Går tabt, hvis modtageren er nede. |  |
| **Filer hver halve time** | Alle ændringer samles og sendes hel og halv. |  |

### On demand

Hvordan bliver en udsendelse til on demand?

| Mulighed | Hvad betyder det? | Valgt i målarkitekturen |
|---|---|---|
| **Automatisk fra flow** | Mærker i udsendelsen styrer start, slut og klip. Klar efter 10 minutter. | Ja |
| **Manuel eksport** | En redigerende klipper filen bagefter. Klar efter fire timer, og kun som helt program. |  |

### Planlægning

Er der én plan eller to?

| Mulighed | Hvad betyder det? | Valgt i målarkitekturen |
|---|---|---|
| **Fælles plan** | Ændringer i flow slår igennem i guide og on demand. | Ja |
| **Særskilt digital plan** | Guide og on demand vedligeholdes for sig. Sene ændringer opdages af seerne. |  |
<!-- /GENERERET -->

## Sådan måles et forsøg

Laboratoriet kører den samme aften igennem to gange: én gang med dine valg og én gang med målarkitekturen. Aftenen indeholder de samme problemer hver gang:

1. En historie laves i syv udgaver, og en oplysning rettes bagefter.
2. Forsiden er nede i 20 minutter, mens der sker ændringer.
3. Vejrforliget trækker ud i 15 minutter.
4. Kvart i Syv og resten af aftenens programmer skal blive til on demand.

| Måling | Hvorfor |
|---|---|
| Arbejdsminutter for syv udgaver | Prisen for at være på alle flader |
| Udgivne udgaver med forkert oplysning | Troværdighed |
| Tabte hændelser | Robusthed |
| Minutter, til Kvart i Syv kan ses on demand | Værdien af flow på digitale flader |
| Klip fra Kvart i Syv | Hvor meget af udsendelsen der lever videre som selvstændige klip |
| Forkerte tider i guiden | Om publikum kan stole på planen |

## Hvad målingen ikke siger

Tid, hændelser og fejl kommer fra simulatorens motor. Arbejdsminutter er antagelser i `data/udgivelse.mjs` og ikke målinger fra en virkelig redaktion. Simulatoren regner heller ikke på pris, licenser, kompetencer eller modstand mod forandring. Brug tallene til at diskutere retning og ikke som en forretningssag.

## Tilføj dit eget valg

1. Beskriv valget og mulighederne under `arkitekturvalg` i `data/udgivelse.mjs`.
2. Lad motoren i `simulator/js/motor.js` læse valget med `valgt('dit-id')`.
3. Tilføj en måling i `koerAften`, hvis de seks ikke viser forskellen.
4. Skriv resultatet ind i [beslutningerne](beslutninger.md).

Oplagte næste valg er fælles eller lokal afvikling i regionerne, eget eller fælles leveringsnetværk og personalisering med eller uden login.

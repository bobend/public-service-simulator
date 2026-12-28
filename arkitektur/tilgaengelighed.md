# Tilgængelighed

Tilgængelighed er en del af sendekæden og ikke en efterbehandling. Undertekster, synstolkning, tegnsprog og oplæste undertekster planlægges, kontrolleres og distribueres på samme måde som billede og lyd. Systemet hedder [Tolken](systemkatalog.md#tolken) og ejes af DPS Publikum og Flader.

## Fire tjenester

<!-- GENERERET:tjenester -->
| Tjeneste | Hvad er det? | Mål kl. 17-24 |
|---|---|---|
| **Undertekster** | Dansk tekst til døve, hørehæmmede og alle, der ser med i et tog. | 100 % |
| **Synstolkning** | En stemme beskriver det, der kun kan ses. Vælges som ekstra lydspor. | 35 % |
| **Tegnsprog** | Tolk på dansk tegnsprog som valgfrit billede eller på en særskilt udgave. | 25 % |
| **Oplæste undertekster** | Undertekster til fremmed tale læses op af en syntetisk stemme. | 100 % |
<!-- /GENERERET -->

Målene er DPS' egne og opdigtede. Andelen beregnes af den sendetid, hvor tjenesten er relevant. Oplæste undertekster tæller for eksempel kun, når der tales et andet sprog.

## Ét program, flere spor

Et program har ét id. Tilgængelighed er spor på programmet, ikke særskilte programmer med egne titler. Så følger sporene med, når programmet genudsendes, klippes om eller flyttes fra flow til on demand.

```mermaid
flowchart LR
  vk[Værkstedet<br/>færdigt program] --> tk[Tolken]
  bis[Bisidderen<br/>udkast] -.forslag.-> tk
  folk[Undertekster, synstolk<br/>og tegnsprogstolk] --> tk
  tk -->|tilgaengelighed.klar.v1| mg[Magasinet<br/>spor med samme id]
  tk --> tv[Tavlen<br/>mangler vises i planen]
  mg --> ma[Masten<br/>tv]
  mg --> st[Strømmen<br/>web og apps]
  st --> fo[Forsiden<br/>mærker og filtre]
```

| Spor | Leveres som | Kilde i arkitekturen |
|---|---|---|
| Undertekster | EBU-TT-D og WebVTT, aldrig brændt ind i billedet | Én tekstfil med tider |
| Synstolkning | Ekstra lydspor, blandet på forhånd | Manuskript, speak og programmets lydmix |
| Tegnsprog | Tolk som eget videospor, der kan flyttes og skaleres. På antenne-tv en særskilt udgave | Optagelse med ensfarvet baggrund |
| Oplæste undertekster | Ekstra lydspor med syntetisk stemme | Den godkendte undertekst |
| Tydelig tale | Alternativt lydmix med dæmpet musik og effekter | Adskilte lydspor fra lydmixet |

Seerens valg gemmes i profilen eller på enheden og gælder på tværs af web, apps og tv. Ingen skal finde synstolkningen i en menu hver aften.

## Live

Live er det svære. Her er fire måder at lave tekst på:

<!-- GENERERET:live -->
| Metode | Forsinkelse | Fejl i ord | Bruges, når |
|---|---|---|---|
| **Manuskript fra Pulten** | 0,5 sek. | 0,5 % | Teksten til oplæsning findes i forvejen. Virker kun, når værten følger manus. |
| **Gentaler med talegenkendelse** | 5 sek. | 2 % | En undertekster gentager det sagte tydeligt og retter undervejs. |
| **Automatisk med redaktør** | 3 sek. | 6 % | Bisidderen skriver, og en redaktør retter det vigtigste. |
| **Kun automatisk** | 2 sek. | 9 % | Nødløsning, når ingen er på vagt. Skal mærkes på skærmen. |
<!-- /GENERERET -->

Tallene for forsinkelse og fejl er antagelser. De skal måles på rigtige udsendelser, også på skånsk og doggersk.

Masten kan holde billede og lyd nogle sekunder tilbage, så teksten når med. Det er en redaktionel afgørelse: Forsinkelsen fungerer dårligt sammen med seere i telefonen, og beredskabsmeddelelser må aldrig forsinkes.

Tegnsprogstolken til Kvart i Syv står i studiet og får køreplanen samtidig med værten. Synstolkning af live bruges til store begivenheder og kræver en egen kommentatorplads.

## Hvad bliver tjekket?

1. Tavlen advarer, når et planlagt program mangler en tjeneste, der tæller med i målet.
2. Værkstedet kontrollerer, at sporene er synkrone og har rigtig lydstyrke.
3. Masten viser, hvilke spor der er med i signalet nu.
4. Programguiden mærker programmerne, så man kan vælge før afspilning.
5. Brugere af tjenesterne prøver nye udgaver. Automatiske test finder højst en del af fejlene.

## Krav udefra

- European Accessibility Act har fundet anvendelse siden 28. juni 2025. Ifølge [gennemgangen hos Taylor Wessing](https://www.taylorwessing.com/en/interface/2025/media-hot-topics-2025/access-to-audiovisual-media-services-under-the-european-accessibility-act) skal tjenester, der giver adgang til audiovisuelle medier, blandt andet vise tilgængeligheden i programguiden og videreføre sporene fuldt, synkront og med brugerstyring. Loven kræver ikke i sig selv, at selve indholdet er tilgængeligt.
- [EN 301 549, kapitel 7](https://accessible.canada.ca/node/382) beskriver blandt andet, at undertekster skal kunne vælges, være synkrone inden for 100 millisekunder og kunne læses op.
- [DVB's retningslinjer for tilgængelighed](https://www.w3.org/2011/webtv/wiki/images/b/b7/Meig-meeting-2025-11-10-dvb-a11y-guidlines.pdf) (Bluebook A185) beskriver, hvordan tjenesterne signaleres før og under afspilning.
- [EBU-TT](https://tech.ebu.ch/timedtext) er familien af formater til undertekster.

Hvad der gælder for en bestemt virksomhed, er en juridisk vurdering, som ikke er foretaget her.

## Prøv det i simulatoren

Åbn **Tolken**. Skift rolle til tilgængelighedsredaktør, bestil synstolkning, og prøv afspilleren under "Prøv som seer". Tegnsprogsfiguren er et symbol og viser ikke rigtigt tegnsprog. Oplæsningen bruger stemmen i din egen browser.

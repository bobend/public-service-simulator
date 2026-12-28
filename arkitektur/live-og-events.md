# Live, forproduceret og events

En aften på DPS Ét er en blanding af færdige filer og ting, der sker, mens de sendes. Filer er forudsigelige. Live er grunden til, at folk ser med, og grunden til, at planen skrider.

## Tre slags byggeklodser

| Type | Eksempel | Varighed | Risiko |
|---|---|---|---|
| **Fil** | Toldboden, indslag, trailere | Kendt på billedet | Forkert eller manglende fil |
| **Live fra studie** | Værten i Kvart i Syv | Styres af redaktionen | Få sekunder |
| **Live fra stedet** | Pokalfinale, vejrforlig | Kun et skøn | Minutter til timer |

Mange programmer er alle tre på én gang. Kvart i Syv er et livestudie med forproducerede indslag og en reporter i Rigsdagen. Derfor er afviklingen opdelt i to niveauer: Masten styrer programmer, og køreplanen i Pulten styrer indslag.

## Når live trækker ud

Hver liveudsendelse har en regel, som er valgt på forhånd:

<!-- GENERERET:strategier -->
| Regel | Hvad sker der? |
|---|---|
| **Skub alt** | Alt efter liveudsendelsen begynder senere. Intet går tabt, men aftenen skrider. |
| **Hold ankerpunkter** | Faste programmer begynder til tiden. Det, der ligger imellem, forkortes eller udgår. |
| **Flyt live til DPS Nu** | Kanalen følger planen. Liveudsendelsen fortsætter på DPS Nu og i DPS Se. |
<!-- /GENERERET -->

Vagthavende kan vælge om i situationen. Masten viser følgerne, før valget træffes, og udsender `afvikling.forskudt.v1`, så guide, optagelser og on demand følger med.

```mermaid
sequenceDiagram
  participant S as Stedet
  participant M as Masten
  participant R as Rørposten
  participant T as Tavlen
  participant F as Forsiden
  participant O as Strømmen
  S->>M: Forlænget spilletid, 15 minutter
  M->>M: Beregn resten af aftenen
  Note over M: Vagthavende vælger regel
  M->>R: afvikling.forskudt.v1
  R->>T: Ny faktisk plan
  R->>F: Nye tider i guiden
  R->>O: Flyt start og slut for optagelser
```

## Planlægning af et event

Et event er ikke et program. Det er en begivenhed, som kan blive til flere programmer, streams, artikler og opslag. Derfor har det sin egen plan i Nøgleskabet.

| Spor | Skal besvares, før eventet kan godkendes |
|---|---|
| **Rettigheder** | Hvad må vises direkte, bagefter og på sociale medier? |
| **Produktion** | Hvilke kameraer, hvilken forbindelse, og hvor styres det fra? |
| **Flader** | Hvilken kanal, hvilken radio, ekstra stream, liveblog? |
| **Plan B** | Hvad gør vi, hvis det trækker ud, aflyses eller mister signalet? |

```mermaid
flowchart LR
  a[Nøgleskabet<br/>eventplan] -->|begivenhed.planlagt.v1| b[Tavlen<br/>plads på kanalen]
  a --> c[Strømmen<br/>ekstra livestream]
  a --> d[Forsiden<br/>liveblog]
  a --> e[Pulten<br/>historie oprettes]
  b --> f[Masten<br/>live med regel for overtræk]
  f --> g[Strømmen<br/>højdepunkter bagefter]
```

## Uvarslede events

En stormflod venter ikke på et planlægningsmøde. Samme eventplan bruges, men med færre krav: ét rygsækhold, mobilnet og DPS Nu. Resten kan tilføjes, mens vi sender. En beredskabsmeddelelse er noget andet og går altid gennem Sirenen.

## Prøv det i simulatoren

Planlæg pokalfinalen i **Nøgleskabet**. Gå til **Masten** og fanen **Afvikling**, lad live trække ud, og sammenlign de tre regler. Guiden på **Web og apps** viser, om publikum får det at vide.

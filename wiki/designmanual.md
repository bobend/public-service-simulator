# Designmanual

DPS skal kunne kendes på et halvt sekund, også når lyden er slukket, skærmen er lille, eller seeren kigger op fra en kartoffel. Manualen dækker logoet, kanalmærkerne og det, seerne møder mellem og oven på programmerne. I simulatoren kan alle elementer afspilles under **Designmanual**.

## Logoet

Logoet er bogstaverne D, P og S. De er bygget af halvcirkler. En halvcirkel er en skål rødgrød, en sol over havet og en halv kartoffel. S'et består af to dele, der peger hver sin vej, fordi en sag har mindst to sider.

Det nye logo kom til efter [Grønmarksbeslutningen](historie.md#grønmarksbeslutningen). Det gamle fandtes i 41 udgaver. Ingen af dem havde samme røde farve, og én viste sig at være en kaffeplet.

Filerne ligger i projektets mappe `design/logo`, én for logoet i rødgrød, én i fløde og én for hvert mærke.

## Kanalmærker

Hvert mærke er lavet af den samme halvcirkel. Mærket står altid i øverste højre hjørne, når kanalen er på skærmen. De syv regionale kanaler deler ét mærke og kendes på navnet.

<!-- GENERERET:maerker -->
| Mærke | Idé |
|---|---|
| **DPS Ét** | Én halvcirkel. Hovedkanalen skal ikke forklare sig. |
| **DPS Nu** | To halvcirkler på vej fremad. |
| **DPS Lup** | En hel cirkel, set som to sider af samme sag. |
| **DPS Pjat** | Halvcirklen vender flad side op og bliver til et grin. |
| **Halvstor** | Halvt fyldt og på vej. |
| **DPS Ord** | En taleboble med ét skarpt hjørne. |
| **DPS Strøm** | To halvcirkler, der bølger. |
| **DPS Puls** | Tre slag. Det midterste er højest. |
| **DPS Klang** | Lyd, der breder sig fra en scene. |
| **DPS Lokal** | Sol over en horisont. På Dogger er det vand. |
<!-- /GENERERET -->

## Farver

<!-- GENERERET:farver -->
| Farve | Kode | Tekst på farven | Bruges til |
|---|---|---|---|
| **Rødgrød** | `#8e1230` | `#fff6e8` | Logo, DPS Ét og hovedflader |
| **Fløde** | `#fff6e8` | `#8e1230` | Logo på mørkt, skilte og overgange |
| **Solbær** | `#2a0d14` | `#fff6e8` | Tekst og skilte over billeder |
| **Varselsgul** | `#ffd23f` | `#1d1013` | Små markeringer. En hel gul flade er kun til beredskab |
<!-- /GENERERET -->

Hver kanal har desuden sin egen farve. Den bruges i kendingen og i navneskiltets halvcirkel, aldrig til nyhedstekst.

## On air

<!-- GENERERET:elementer -->
| Element | Hvad sker der? | Varighed | Regel |
|---|---|---|---|
| **Kanalkending** | De fire dele af logoet falder på plads. Derefter vises kanalens mærke. | 5 til 10 sekunder | Sendes altid lige før et program, aldrig midt i det. |
| **Overgang** | Fløde hældes hen over billedet og åbner til det næste. | Halvandet sekund | Bruges mellem programmer. Mellem indslag bruges et almindeligt klip. |
| **Navneskilt** | Navn og titel på en person. Halvcirklen bagest har kanalens farve. | 4 sekunder | Højst to linjer. Vises første gang, en person taler. |
| **Om lidt** | De næste tre programmer og de tilgængelighedstjenester, de har. | 8 sekunder | Tiderne hentes fra Tavlen. Ingen skriver dem i hånden. |
| **Undertekster** | Teksten har sit eget felt nederst, som ingen anden grafik må bruge. | Følger talen | Navneskiltet flytter op, når undertekster er slået til. |
| **Varsling** | Hele billedet bliver gult. Der er ingen animation og ingen kanalfarve. | Til faren er drevet over | Må aldrig bruges i sketches, trailere eller drama. |
<!-- /GENERERET -->

Overgangen kaldes i huset "fløden". Grafikerne har målt, at rigtig fløde er for langsom til tv.

## Lyd

Kendingen har tre toner: D, A og D. Den spilles af DPS Symfonikerne til hverdag og af triangelen alene efter midnat. En beredskabsmeddelelse har sin egen lyd, som ikke må bruges til andet.

## Regler

<!-- GENERERET:regler -->
- **Hold afstand:** Rundt om logoet er der mindst en halv P-stamme fri plads, altså 14 af logoets 120 enheder.
- **Hold størrelsen:** Logoet er mindst 16 pixel højt på web og 48 linjer højt på tv.
- **Hold ro:** Bevægelse varer højst to sekunder og stopper helt. Er bevægelse slået fra på enheden, vises slutbilledet med det samme.
- **Hold kontrasten:** Tekst skal have en kontrast på mindst 4,5 til 1 mod sin baggrund. Over billeder står den altid på et skilt.
- **Hold inden for rammen:** Tekst og logo ligger mindst 5 procent fra billedets kant.
- **Hold øje med tolken:** Nederste højre fjerdedel er reserveret, når tegnsprogstolken er på skærmen.
<!-- /GENERERET -->

## Når noget går galt

[Pausekartoflen](kanaler.md#pausekartoflen) er undtaget fra manualen. Den har hverken mærke, skilt eller kending. Den er blevet spurgt.

## Hvem bestemmer?

DPS Publikum og Flader ejer manualen. DPS Produktion ejer grafikmaskinerne. En ny undtagelse kræver, at to gamle afskaffes. Teknikken bag er beskrevet i [beslutning B-18](../arkitektur/beslutninger.md#b-18-designet-har-én-kilde).

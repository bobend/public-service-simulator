# Designmanual

DPS skal kunne kendes på et halvt sekund, også når lyden er slukket, skærmen er lille, eller seeren kigger op fra en kartoffel. Manualen dækker logoet, kanalmærkerne og det, seerne møder mellem og oven på programmerne. I simulatoren kan alle elementer afspilles under **Designmanual**.

## Logoet

Logoet er bogstaverne D, P og S. De er bygget af halvcirkler. En halvcirkel er en skål rødgrød, en sol over havet og en halv kartoffel. S'et består af to dele, der peger hver sin vej, fordi en sag har mindst to sider.

Det nye logo kom til efter [Grønmarksbeslutningen](historie.md#grønmarksbeslutningen). Det gamle fandtes i 41 udgaver. Ingen af dem havde samme røde farve, og én viste sig at være en kaffeplet.

Filerne ligger i projektets mappe `design/logo`, én for logoet i rødgrød, én i fløde og én for hvert mærke. De levende udgaver ligger i `design/animation` og kan bruges direkte på en webside.

## Kanalmærker

Hvert mærke er lavet af den samme halvcirkel. Mærket står altid i øverste højre hjørne, når kanalen er på skærmen. De syv regionale kanaler deler ét mærke og kendes på navnet.

<!-- GENERERET:maerker -->
| Mærke | Idé | Bevægelse |
|---|---|---|
| **DPS Ét** | Én halvcirkel. Hovedkanalen skal ikke forklare sig. | Folder sig ud fra sin lige kant, som et tæppe, der går op. |
| **DPS Nu** | To halvcirkler på vej fremad. | Kører ind fra venstre og bremser hårdt, den ene efter den anden. |
| **DPS Lup** | En hel cirkel, set som to sider af samme sag. | De to sider går hver sin halve omgang og mødes på midten. |
| **DPS Pjat** | Halvcirklen vender flad side op og bliver til et grin. | Øjnene popper op, munden falder på plads og griner, og så blinkes der. |
| **Halvstor** | Halvt fyldt og på vej. | Skålen står klar, og den øverste halvdel vokser op af den. |
| **DPS Ord** | En taleboble med ét skarpt hjørne. | Vokser ud af det skarpe hjørne og siger to stavelser. |
| **DPS Strøm** | To halvcirkler, der bølger. | Gynger i modtakt og falder langsomt til ro. |
| **DPS Puls** | Tre slag. Det midterste er højest. | Tre slag i takt og så et ekstra. |
| **DPS Klang** | Lyd, der breder sig fra en scene. | Ét anslag på scenen, og buen breder sig derfra. |
| **DPS Lokal** | Sol over en horisont. På Dogger er det vand. | Horisonten trækkes op, og solen står op bag den. |
<!-- /GENERERET -->

Mærkerne kan bevæge sig, og hver kanal gør det på sin måde. Bevægelsen bruges i kendingen og ender altid i det stille mærke.

## Applogoer

Apps har ikke kanalmærker, fordi de samler flere kanaler. De er tegnet af de samme halvcirkler, men viser, hvad man gør i appen: læser, ser, lytter eller griner.

<!-- GENERERET:apps -->
| App | Idé | Når appen åbner |
|---|---|---|
| **DPS Nyt** | Et n for nyt og én ny ting, der venter på dig. | Stammen skyder op, buen svinger over, og til sidst kommer det gule punkt. |
| **DPS Se** | Et øje, hvor pupillen er en afspilknap. | Øjet åbner sig, pupillen finder dig, og der blinkes én gang. |
| **DPS Lyt** | Hovedtelefoner af halvcirkler med lyd imellem. | Bøjlen lægges ned, ørerne klapper ind, og lyden slår tre gange. |
| **DPS Pjat** | Grinet fra kanalen kigger op af vandet ved øen Pjat. | Figuren dykker op, kigger til begge sider og griner. |
| **dps.example** | Logoets D og et punktum. Det er hele adressen. | D folder sig ud, og punktummet triller på plads. |
<!-- /GENERERET -->

Filerne ligger i `design/app`. De er firkantede, fordi telefonen selv runder hjørnerne af. DPS Pjat har fået sin egen figur, der kigger op af vandet, så appen ikke forveksles med tv-kanalen.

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
| Element | Ind | Ud | Varighed | Regel |
|---|---|---|---|---|
| **Kanalkending** | Mærket samler sig på kanalens egen måde, stort bagved og lille foran. Så følger navnet og logoet. | Farven trækker sig tilbage og åbner til programmet. | 5 til 10 sekunder | Sendes altid lige før et program, aldrig midt i det. |
| **Overgang** | Kanalens farve og fløde hældes hen over billedet og åbner til det næste. | Klippes | Halvandet sekund | Bruges mellem programmer. Mellem indslag bruges et almindeligt klip. |
| **Navneskilt** | Navn og titel på en person. Halvcirklen bagest har kanalens farve og kommer først. | Skiltet lukker sig ind i halvcirklen. | 4 sekunder | Højst to linjer. Vises første gang, en person taler. |
| **Om lidt** | De næste tre programmer og de tilgængelighedstjenester, de har. | Tavlen ruller ud til højre. | 8 sekunder | Tiderne hentes fra Tavlen. Ingen skriver dem i hånden. |
| **Direkte** | Sted og tid øverst til venstre. Halvcirklen slår to gange og står derefter stille. | Skiltet lukker sig ind mod kanten. | Så længe der sendes direkte | Kun når billedet er direkte. Optagelser fra tidligere i dag får et klokkeslæt i stedet. |
| **Trailerslut** | Titel, dag og tid på en stor halvcirkel. Billedet fortsætter ved siden af. | Halvcirklen glider ud til venstre. | 4 sekunder | Dagen skrives, som man siger den. "I morgen" er bedre end en dato. |
| **Rulletekster** | Billedet gør plads til navnene og det næste program. | Billedet fylder skærmen igen. | Mindst 12 sekunder | Navnene står stille, så de kan læses. Ingen må klippes væk for at nå en trailer. |
| **Undertekster** | Teksten har sit eget felt nederst, som ingen anden grafik må bruge. | Klippes | Følger talen | Navneskiltet flytter op, når undertekster er slået til. |
| **Varsling** | Hele billedet bliver gult. Der er ingen animation og ingen kanalfarve. | Klippes | Til faren er drevet over | Må aldrig bruges i sketches, trailere eller drama. |
<!-- /GENERERET -->

Under **On air** kan elementerne afspilles ind og ud på hver kanal. Knappen "Kør et programskift" viser dem i den rækkefølge, seerne møder dem.

Overgangen kaldes i huset "fløden". Grafikerne har målt, at rigtig fløde er for langsom til tv.

## Lyd

Kendingen har tre toner: D, A og D. Den spilles af DPS Symfonikerne til hverdag og af triangelen alene efter midnat. En beredskabsmeddelelse har sin egen lyd, som ikke må bruges til andet.

## Regler

<!-- GENERERET:regler -->
- **Hold afstand:** Rundt om logoet er der mindst en halv P-stamme fri plads, altså 14 af logoets 120 enheder.
- **Hold størrelsen:** Logoet er mindst 16 pixel højt på web og 48 linjer højt på tv.
- **Hold ro:** Bevægelse varer højst to sekunder og stopper helt. Applogoer bevæger sig kun, når appen åbner. Er bevægelse slået fra på enheden, vises slutbilledet med det samme.
- **Hold kontrasten:** Tekst skal have en kontrast på mindst 4,5 til 1 mod sin baggrund. Over billeder står den altid på et skilt.
- **Hold applogoet helt:** Telefonen runder selv hjørnerne af. Alt vigtigt ligger mindst 16 af 120 enheder fra kanten.
- **Hold inden for rammen:** Tekst og logo ligger mindst 5 procent fra billedets kant.
- **Hold øje med tolken:** Nederste højre fjerdedel er reserveret, når tegnsprogstolken er på skærmen.
<!-- /GENERERET -->

## Når noget går galt

[Pausekartoflen](kanaler.md#pausekartoflen) er undtaget fra manualen. Den har hverken mærke, skilt eller kending. Den er blevet spurgt.

## Hvem bestemmer?

DPS Publikum og Flader ejer manualen. DPS Produktion ejer grafikmaskinerne. En ny undtagelse kræver, at to gamle afskaffes. Teknikken bag er beskrevet i [beslutning B-18](../arkitektur/beslutninger.md#b-18-designet-har-én-kilde).

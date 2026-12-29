# Beredskab

DPS har pligt til at varsle befolkningen, når myndighederne beder om det. Det sker med [Sirenen](../arkitektur/systemkatalog.md#sirenen), som afbryder kanalerne og viser en besked på web og apps.

De fleste meddelelser handler om brand, giftig røg, forurenet drikkevand, stormflod og store it-nedbrud. Dogger får flest, fordi vandet kommer to gange om dagen, og nogen bliver overrasket hver gang.

## Regler

- Myndigheden beder om meddelelsen. DPS vurderer ikke, om den er nødvendig.
- To personer hos DPS skal frigive den.
- Den sendes på tv, radio, web og apps i de berørte regioner.
- Den skal kunne sendes, selv om resten af DPS' it er nede.

## Beredskabsniveauer

| Niveau | Tilstand | DPS gør |
|---|---|---|
| 1 | Normal drift | Ingenting ud over det sædvanlige |
| 2 | Skærpet opmærksomhed | Vagthavende orienteres |
| 3 | Forhøjet beredskab | Beredskabschefen kaldes ind |
| 4 | Varsling forberedes | Alle kanaler gøres klar til afbrydelse |
| 5 | Varsling | Kanaler afbrydes, og befolkningen varsles |

## Når telefonen ikke virker

Stormfloden på [Dogger](dogger.md#stormfloden-i-1998) i 1998 viste, at et varsel ikke må afhænge af den forbindelse, ulykken ødelægger. Derfor har DPS flere veje:

![Natfoto fra stormfloden i Doggerhavn i november 1998 med OB-kutteren ved kajen og beboere på hævede gangbroer](../simulator/billeder/begivenhed-1998-stormflod-dogger.jpg)
*Fra stormfloden på Dogger i november 1998 — baggrunden for, at Sirenen og Bavnen har egne strøm- og sendeveje.*

| Vej | Virker uden strøm i hjemmet | Virker uden mobilnet | Kan forklare |
|---|---|---|---|
| Radio på batteri | Ja | Ja | Ja |
| Tv | Nej | Ja | Ja |
| Web og apps | Til telefonen er flad | Nej | Ja |
| Bavnen | Ja | Ja | Kun kort |

**Bavnen** er et net af små radiosendere, der sender korte koder til en gul boks. Boksen lyser, siger en lyd, vibrerer og viser en besked med store bogstaver. Den er især til dem, der ikke hører sirener eller ikke har en telefon ved hånden. Nettet bygges først på Dogger. Se [planen](../arkitektur/beredskabsnet.md).

Boksen hedder officielt Modtager type 3. Alle kalder den Bavneboksen, og børnene på Dogger tegner øjne på den.

## Når DPS selv er ramt

DPS har seks nødsendeplaner, fra røg i Ballen til vand på Dogger. Er det værst, samles alle kanaler i én udsendelse med en fast nødtime, så man ved, hvornår man skal tænde. Planerne står i [Nødsendeplaner](../arkitektur/noedsendeplaner.md) og hænger på papir ved siden af kaffemaskinen, fordi alle kan finde den i mørke.

## Øvelser

Den store øvelse hvert femte år hedder Øvelse Holger efter sagnet om Holger Danske under Kronborg. Han har aldrig deltaget.

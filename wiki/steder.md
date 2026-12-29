# Steder

DPS er spredt over hele landet. Det er godt for demokratiet og besværligt for alle, der har glemt en oplader.

```mermaid
flowchart LR
  ballen[Ballen, Samsø<br/>hovedsæde, nyheder, Sendeafviklingen]
  aarhus[Aarhus<br/>drama og kontrolrum 2]
  kbh[København<br/>underholdning og politik]
  malmoe[Malmø<br/>radio og reserve]
  kalk[Mønsted<br/>DC Kalk, arkiv, nødstudie]
  klint[Höganäs<br/>DC Klint]
  dogger[Doggerhavn<br/>studie med bundprop]
  ballen <-->|fiber nord| kalk
  ballen <-->|fiber syd| klint
  aarhus <--> kalk
  kbh <--> klint
  malmoe <--> klint
  kalk <==> klint
  dogger -.OB-kutter.- aarhus
```

## Ballen

Hovedsædet ligger ti minutters gang fra færgen, 14 med modvind. Her er Sendeafviklingen, nyhedsstudierne og kantinen, hvor kartofler er tilbehør til kartofler. Rørposten af messing går stadig mellem etagerne. Den bruges til wienerbrød kl. 9.15.

![DPS' hovedsæde i Ballen på Samsø med røde mursten, træbeklædning, sendemast og Kattegat i baggrunden](../simulator/billeder/bygning-ballen-hovedsaede.jpg)
*DPS' hovedsæde i Ballen på Samsø, marts 2027 — ti minutters gang fra færgehavnen og lige ud til Kattegat.*

### Studie 5

Studiet lå oprindelig i en lade. Kvart i Syv sendes herfra. Der er én luge i gulvet, som ikke står på tegningen, og et rygte om en nisse.

## M/F Sendefladen

Personalefærgen sejler mellem Ballen og fastlandet på en time. Ombord er otte mødelokaler, og de er alle opkaldt efter lande uden kyst. Mobilsignalet forsvinder efter 25 minutter, og derfor træffes de fleste beslutninger på tilbageturen.

![Personalefærgen M/F Sendefladen på overfart over Kattegat med mødelokaler langs øverste dæk](../simulator/billeder/bygning-mf-sendefladen.jpg)
*M/F Sendefladen på overfart mellem Samsø og fastlandet. På øverste dæk ligger mødelokalerne Schweiz, Østrig og seks andre indlandsstater.*

## Mønsted Kalkgruber

DC Kalk, arkivet og nødstudiet ligger under jorden sammen med et ostelager. Temperaturen er otte grader året rundt. Flagermusene har fortrinsret i gang C fra november til marts. Det står i lejekontrakten.

![Serverracks og arkivgange i DC Kalk indbygget i de udhuggede kalkstenshvælvinger i Mønsted Kalkgruber](../simulator/billeder/bygning-moensted-dc-kalk.jpg)
*DC Kalk og Magasinet i Mønsted Kalkgruber (2027). De faste otte grader udnyttes sammen med naboens ostelager.*

**Nødstudiet** ligger i gang F. Det har et bord, to mikrofoner, et kamera og en kaffemaskine uden netadgang. Se [nødsendeplanerne](../arkitektur/noedsendeplaner.md) og [arkiv og kulturarv](../arkitektur/arkiv-og-kulturarv.md).

## Höganäs

DC Klint ligger i en nedlagt kulmine og kan overtage alle kanaler på under et minut. Elevatoren ned tager fire.

![Indgangen til DC Klint i den tidligere kulminebygning i Höganäs med det bevarede skilt Ild forbudt ved sikkerhedsdøren](../simulator/billeder/bygning-hoeganaes-dc-klint.jpg)
*Indgangen til DC Klint i Höganäs i Skåneland. Det gamle emaljeskilt fra 1922 om forbud mod åben ild hænger stadig ved siden af nøglekortlæseren.*

## Aarhus, København og Malmø

De tre produktionshuse laver drama, underholdning og radio. Rekvisitlageret ligger i Aarhus. Det rummer 61.000 genstande, og én af lænestolene er forsikret som skuespiller.

## Regionerne

Hver af de syv redaktioner har studie, redaktion og udstyr til 24 timers udsendelse uden forbindelse. Se [Landet i dag](landet.md).

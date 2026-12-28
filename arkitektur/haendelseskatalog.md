<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->
# Hændelseskatalog

Simulatoren udveksler præcis disse hændelser. Åbn Rørposten i simulatoren for at se dem i bevægelse. Reglerne står under [integration](integration.md#regler-for-hændelser).

| Hændelse | Udgives af | Modtages af | Betydning |
|---|---|---|---|
| `tip.verificeret.v1` | Kilden | Pulten | Et tip er kontrolleret og klar til en historie |
| `historie.godkendt.v1` | Pulten | Forsiden, Måleren | To par øjne har godkendt en historie |
| `historie.udgivet.v1` | Forsiden | Pulten, Måleren, Postkassen | En historie er synlig for publikum |
| `push.sendt.v1` | Forsiden | Måleren, Postkassen | En pushbesked er sendt til DPS Nyt |
| `vejr.vedtaget.v1` | Vejrhanen | Forsiden, Masten, Postkassen | Ugens vejr er vedtaget |
| `rettighed.aendret.v1` | Hjemmel | Tavlen, Husholdningen | Et visningsvindue eller antal visninger er ændret |
| `medie.klar.v1` | Værkstedet | Magasinet, Tavlen | Et program er kontrolleret og tekstet |
| `plan.aendret.v1` | Tavlen | Masten, Forsiden, Måleren | En kanalplan er ændret |
| `udsendelse.startet.v1` | Masten | Hjemmel, Måleren, Pladetasken | Et program er gået i luften |
| `udsendelse.afbrudt.v1` | Masten | Vagttårnet, Postkassen | En kanal er skiftet til reservesignal |
| `musik.indberettet.v1` | Pladetasken | Husholdningen | Spillet musik er indberettet til Tonekassen |
| `henvendelse.besvaret.v1` | Postkassen | Måleren | En borger har fået svar |
| `faktura.godkendt.v1` | Husholdningen | Måleren | En faktura er frigivet til betaling |
| `beredskab.aktiveret.v1` | Sirenen | Masten, Forsiden, Bavnen, Vagttårnet | En meddelelse til befolkningen er frigivet |
| `beredskab.afblaest.v1` | Sirenen | Masten, Forsiden, Bavnen, Vagttårnet | Faren er drevet over |
| `kerne.rettet.v1` | Pulten | Forsiden, Opslaget, Masten, Strømmen | En oplysning i en historie er rettet, og udgaverne skal følge med |
| `udgave.klar.v1` | Pulten | Forsiden, Opslaget, Masten, Strømmen | En udgave af en historie er klar til en flade |
| `opslag.udgivet.v1` | Opslaget | Pulten, Måleren, Postkassen | En udgave er lagt på sociale medier |
| `udsendelse.sluttet.v1` | Masten | Strømmen, Måleren | Et program er slut, og mærkerne for start, slut og indslag er kendt |
| `ondemand.udgivet.v1` | Strømmen | Tavlen, Forsiden, Måleren | Et program eller klip kan ses on demand |
| `udgivelse.aendret.v1` | Tavlen | Strømmen, Forsiden | Et program har fået en ny udgivelsesmodel |
| `begivenhed.planlagt.v1` | Nøgleskabet | Tavlen, Strømmen, Forsiden, Pulten | Et live event er godkendt med flader og ressourcer |
| `afvikling.forskudt.v1` | Masten | Tavlen, Forsiden, Strømmen | Live trækker ud, og resten af aftenen har fået nye tider |
| `tilgaengelighed.klar.v1` | Tolken | Magasinet, Masten, Strømmen, Tavlen | Undertekster, synstolkning, tegnsprog eller oplæsning er klar til et program |
| `analyse.klar.v1` | Bisidderen | Pulten, Magasinet, Tolken | Et menneske har kontrolleret og frigivet resultatet af en analyse |
| `transkodning.faerdig.v1` | Værkstedet | Strømmen, Magasinet | En fil er omsat til alle udgaver i kvalitetsstigen |
| `noedplan.aktiveret.v1` | Masten | Tavlen, Vagttårnet, Forsiden | En nødsendeplan er taget i brug |
| `noedplan.afsluttet.v1` | Masten | Tavlen, Vagttårnet, Forsiden | Kanalerne er tilbage på den almindelige plan |
| `drift.aendret.v1` | Vagttårnet | Måleren | Et system har skiftet driftstilstand |

`beredskab.*` leveres til Masten, Forsiden og Bavnen ad Sirenens egen linje. De når derfor frem, selv om Rørposten er nede.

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
| `beredskab.aktiveret.v1` | Sirenen | Masten, Forsiden, Vagttårnet | En meddelelse til befolkningen er frigivet |
| `beredskab.afblaest.v1` | Sirenen | Masten, Forsiden, Vagttårnet | Faren er drevet over |
| `drift.aendret.v1` | Vagttårnet | Måleren | Et system har skiftet driftstilstand |

`beredskab.*` leveres til Masten og Forsiden ad Sirenens egen linje. De når derfor frem, selv om Rørposten er nede.

# Køreplan

Bygningen følger værdikæden: først fundamentet, så sendefladen, så resten. Hvert trin skal kunne bruges i virkelig produktion, før det næste begynder.

```mermaid
gantt
  dateFormat YYYY-MM
  axisFormat %Y
  section Fundament
  Rørposten, Portvagten, Vagttårnet :done, 2025-01, 9M
  section Sendeflade
  Magasinet, Tavlen, Masten, Sirenen :done, 2025-07, 12M
  section Redaktion
  Kilden, Pulten, Forsiden :done, 2025-10, 12M
  section Rettigheder og drift
  Hjemmel, Kurven, Husholdningen :done, 2026-01, 10M
  section Publikum
  Strømmen, Nøglen, Nikket, Postkassen :active, 2026-06, 12M
  section Data og AI
  Måleren, Bisidderen :active, 2026-09, 12M
  section Alle med
  Tolken og nyt CDN :active, 2027-01, 12M
  section Beredskab
  Bavnen, tre trin :2027-04, 31M
```

| Trin | Resultat | Færdig når |
|---|---|---|
| 1. Fundament | Fælles login, integration og overvågning | To systemer kan udveksle hændelser og overleve et nedbrud |
| 2. Sendeflade | Alle 15 kanaler sendes fra ny platform | En måned uden Pausekartofler |
| 3. Redaktion | Én historie til alle formater | Alle syv regioner arbejder i Pulten |
| 4. Rettigheder og drift | Kontrakter, budget og løn på standard | Første årsregnskab er lukket uden regneark |
| 5. Publikum | Nye apps og fælles profil | Rugbrødsreglen er målt og overholdt |
| 6. Data og AI | Samlet public service-regnskab | Lytternes Ombud kan læse det uden hjælp |
| 7. Alle med | Tolken, tilgængelige afspillere og flere leveringsnet | Målene for de fire tjenester er nået tre måneder i træk |
| 8. Beredskab | Bavnen i syv regioner og øvede nødsendeplaner | 72 timer uden strøm, fiber og mobilnet er øvet |

I simulatoren er året 2027. Trin 1 til 4 er færdige, og trin 5 til 7 er i gang. I simulatoren kan Bavnen prøves, som om den var bygget.

## Største risici

1. **For mange systemer på én gang.** Hvert team må højst have ét system i overgang.
2. **Leverandører, der lover integration.** Kravet er en demonstration på Rørposten, ikke en præsentation.
3. **Redaktionerne får ikke tid.** Hvert trin har frikøbte superbrugere.
4. **Tv, radio og digital planlægger hver for sig af gammel vane.** Udgivelsesrådet ejer den fælles plan.

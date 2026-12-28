# Skriveguide til universet

Reglerne holder wiki, arkitektur og simulator sammen, når vi bygger videre.

## 80/20-reglen

Fire ud af fem oplysninger skal kunne passe i en virkelig medievirksomhed. Den femte må være skæv. Brug den der, hvor den gør noget tydeligere: Fremtidsarkivet er sjovt, men det er også en rigtig prøve på metadata, rettigheder og adgang.

## Tone

- Skriv det absurde lige så tørt som resten. Ingen i universet synes, at det er mærkeligt.
- Lad humoren ramme systemer, vaner og bureaukrati, ikke grupper af mennesker.
- Krig, ulykker og virkelige tragedier er ikke humor.
- Ingen virkelige nulevende personer, partier eller virksomheder.
- Ingen oplysninger fra virkelige medievirksomheders interne forhold.

## Kanon

Fast viden, som kun ændres efter aftale:

1. Historien skiftede spor i vinteren 1658. Skåneland er dansk.
2. Der er syv regioner. Dogger er den syvende og er under vand cirka halvdelen af tiden.
3. Der er kun fem overnaturlige ting: nisserne, Fremtidsarkivet, Holger Danske, havfolkene og Dogger.
4. DPS blev grundlagt i 1959 og har hovedsæde på Samsø.
5. Vejret vedtages om torsdagen.
6. Al it er bygget forfra efter 2024.
7. Nutiden er den 11. marts 2027.

## Hvor står hvad

- Navne, tal, kanaler, programmer, systemer og hændelser står i `data/verden.mjs`.
- Tekst om afdelinger står i `data/afdelingstekster.mjs`.
- Øvrige wikisider og arkitektursider skrives direkte i Markdown.
- `node tools/build.mjs` opdaterer oversigter og simulator og kontrollerer links og summer.

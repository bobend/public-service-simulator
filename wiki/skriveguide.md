# Skriveguide til universet

Reglerne holder wiki, arkitektur og simulator sammen, når vi bygger videre.

## 90/10-reglen

Ni ud af ti oplysninger skal kunne passe i en virkelig medievirksomhed. Den tiende må være skæv. Brug den der, hvor den gør noget tydeligere: Hylde 37 er lidt sjov, men den er også en rigtig prøve på ukendte rettigheder.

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
3. Der er ingen magi, der virker. Dogger er en umulig ø, og nissen i Studie 5 er et rygte. Begge behandles som almindelige forhold.
4. DPS blev grundlagt i 1959 og har hovedsæde på Samsø.
5. Vejret vedtages om torsdagen.
6. Al it er bygget forfra efter 2024.
7. Formålet er at afprøve arkitekturidéer. Verden skal give gode prøver, ikke stjæle billedet.
8. Nutiden er den 11. marts 2027.
9. Stormfloden på Dogger var i november 1998. Alle kom i sikkerhed.
10. Tilgængelighed og beredskab behandles med respekt. Humoren må ramme skabet, kaffen og reglementet, aldrig brugerne.
11. Øen Pjat er et børneunivers inde i DPS. Figurerne findes ikke i nyhederne eller i resten af verden.

## Hvor står hvad

- Navne, tal, kanaler, programmer, systemer og hændelser står i `data/verden.mjs`.
- Tilgængelighed, sendekæde, transkodning, Bavnen, nødsendeplaner og medieanalyse står i `data/platform.mjs`.
- Logo, kanalmærker, farver og on air-elementer står i `data/design.mjs`.
- Børnefigurer og nyheder til børn står i `data/boern.mjs`.
- Tekst om afdelinger står i `data/afdelingstekster.mjs`.
- Øvrige wikisider og arkitektursider skrives direkte i Markdown.
- `node tools/build.mjs` opdaterer oversigter og simulator og kontrollerer links og summer.

# Arkitekturbeslutninger

Beslutningerne er korte og kan ændres. En ny beslutning erstatter en gammel, men den gamle slettes ikke.

## B-01: Hændelser som rygrad

**Valgt:** Systemer udgiver hændelser på Rørposten og bruger API'er til direkte opslag.
**Fravalgt:** Punkt til punkt-integrationer og én stor samlet suite.
**Konsekvens:** Systemer kan udskiftes hver for sig. Til gengæld skal alle kunne håndtere, at data er få sekunder forsinkede.

## B-02: Egne datacentre til sendefladen

**Valgt:** Playout, arkiv og integrationskerne kører i Mønsted og Höganäs. Publikumsflader kører i offentlig cloud i EU.
**Fravalgt:** Alt i cloud og alt i egne datacentre.
**Konsekvens:** DPS kan sende uden internet, men skal have kompetencer til begge dele.

## B-03: Fælles plan for flow og on demand

**Valgt:** Tavlen planlægger både kanaler og digital udgivelse.
**Fravalgt:** Særskilte systemer til tv, radio og streaming.
**Konsekvens:** Bedre samspil på tværs. Kanalplanlæggere og digitale redaktører skal arbejde i samme proces.

## B-04: Rettigheder som opslag

**Valgt:** Hjemmel svarer på "må vi?" gennem et API, og alle andre spørger.
**Fravalgt:** Rettighedsfelter kopieret til planlægning og streaming.
**Konsekvens:** Ét svar overalt. Hjemmel skal være hurtig, og andre skal kende sidste gyldige svar.

## B-05: AI bag én dør

**Valgt:** Bisidderen er eneste vej til AI-modeller.
**Fravalgt:** At hvert system bruger sin egen indbyggede AI uden fælles kontrol.
**Konsekvens:** Sporbarhed og mulighed for at skifte model. Nogle standardfunktioner i købte systemer må slås fra.

## B-06: Frivilligt login

**Valgt:** Alt indhold er tilgængeligt uden login.
**Fravalgt:** Obligatorisk login i DPS Se og DPS Lyt.
**Konsekvens:** Dårligere data, bedre public service.

## B-07: Rugbrødsreglen ligger i koden

**Valgt:** Hver tredje anbefaling har høj public service-værdi. Reglen kan testes automatisk og ikke slås fra.
**Fravalgt:** En hensigtserklæring på intranettet.
**Konsekvens:** Enkelte klik færre. Fordøjelsen er god.

## B-08: Risengrød er en valuta

**Valgt:** Husholdningen håndterer grød som valuta med kursen 1 GRØD = 1 liter.
**Fravalgt:** Et selvstændigt nissesystem.
**Konsekvens:** Standardsystemet kan bruges uden tilpasning. Revisionen har bedt om en forklaring og fået en skål.

## Åbne beslutninger

- Skal de regionale redaktioner have fuldt lokalt playout eller kun en nødløsning?
- Skal Strømmen bygges af DPS selv eller deles med andre public service-medier?
- Hvor længe skal afspilningsdata gemmes?
- Skal FM bevares som beredskab efter 2030?

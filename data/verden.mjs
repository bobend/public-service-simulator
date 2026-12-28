// Kanonisk data for DPS-universet. Alt her er opdigtet.
// Wiki, arkitektur og simulator bygger på denne fil: ret her, og kør `node tools/build.mjs`.

export const dps = {
  navn: 'DPS', langtNavn: 'Dansk Public Service', grundlagt: 1959, hovedsaede: 'Ballen, Samsø',
  medarbejdere: 3100, budgetMio: 3960, domaene: 'dps.example',
  simStart: '2027-03-11T17:55:00', // en torsdag, for torsdag er der vejrforlig
};

export const regioner = [
  { id: 'nord', navn: 'Nordjylland', by: 'Aalborg', indb: 590000, kaelenavn: 'Radio Limfjord', saerkende: 'Sender dagligt vindens navn. Den hedder som regel Preben.' },
  { id: 'midt', navn: 'Midtjylland', by: 'Viborg', indb: 1370000, kaelenavn: 'Radio Hede', saerkende: 'Har Danmarks længste sammenhængende interviewpause: 4 minutter og 11 sekunder.' },
  { id: 'syd', navn: 'Syddanmark', by: 'Odense', indb: 1240000, kaelenavn: 'Radio Brunkage', saerkende: 'Redaktionen er delt af Lillebælt og af spørgsmålet om brunsviger.' },
  { id: 'sjael', navn: 'Sjælland', by: 'Næstved', indb: 860000, kaelenavn: 'Radio Å og Sø', saerkende: 'Dækker også øerne, når færgen sejler.' },
  { id: 'hoved', navn: 'Hovedstaden', by: 'København', indb: 1900000, kaelenavn: 'Radio Volden', saerkende: 'Må højst omtale København i 40 % af sendetiden.' },
  { id: 'skaane', navn: 'Skåneland', by: 'Malmø', indb: 1930000, kaelenavn: 'Radio Øst for Sundet', saerkende: 'Sender på skånsk med danske undertekster, også i radioen.' },
  { id: 'dogger', navn: 'Dogger', by: 'Doggerhavn', indb: 41000, kaelenavn: 'Radio Dogger', saerkende: 'Sender kun ved lavvande. Ved højvande er studiet under vand.' },
];

export const kanaler = [
  { id: 'et', navn: 'DPS Ét', type: 'tv', kort: 'Den brede hovedkanal', farve: '#8e1230' },
  { id: 'nu', navn: 'DPS Nu', type: 'tv', kort: 'Nyheder og debat hele døgnet', farve: '#c8202f' },
  { id: 'lup', navn: 'DPS Lup', type: 'tv', kort: 'Dokumentar, kultur og fordybelse', farve: '#2f4a6d' },
  { id: 'pjat', navn: 'DPS Pjat', type: 'tv', kort: 'Børn fra 3 til 10 år', farve: '#e0761a' },
  { id: 'ord', navn: 'DPS Ord', type: 'radio', kort: 'Tale, nyheder og samtale', farve: '#5a3a66' },
  { id: 'stroem', navn: 'DPS Strøm', type: 'radio', kort: 'Musik og aktualitet for de mange', farve: '#0c6f7c' },
  { id: 'puls', navn: 'DPS Puls', type: 'radio', kort: 'Ny musik og unge stemmer', farve: '#b3285f' },
  { id: 'klang', navn: 'DPS Klang', type: 'radio', kort: 'Klassisk, jazz og levende koncerter', farve: '#6b4a2b' },
  ...regioner.map(r => ({ id: 'l-' + r.id, navn: 'DPS Lokal ' + r.navn, type: 'lokal', region: r.id, kort: r.kaelenavn, farve: '#8e1230' })),
];

export const flader = [
  { id: 'web', navn: 'dps.example', kort: 'Nyheder, kultur og live-tv på nettet' },
  { id: 'app-nyt', navn: 'DPS Nyt', kort: 'Nyhedsapp med push og regionalt udsnit' },
  { id: 'app-se', navn: 'DPS Se', kort: 'Streaming af tv, direkte og on demand' },
  { id: 'app-lyt', navn: 'DPS Lyt', kort: 'Radio, podcast og koncerter' },
  { id: 'app-pjat', navn: 'DPS Pjat', kort: 'Børneapp uden login, reklamer og uendelig scroll' },
];

export const direktorater = [
  { id: 'ledelse', navn: 'Generaldirektør og sekretariat', leder: 'Vibeke Stormgaard', titel: 'Generaldirektør', ansatte: 60, budget: 70, opgave: 'Strategi, kontrakt med staten, kommunikation og Lytternes Ombud.',
    afd: [['Direktionssekretariatet', 'Forbereder beslutninger og finder ud af, hvem der troede, de var truffet.'], ['Kommunikation og presse', 'Svarer på spørgsmål om DPS, også dem fra DPS Nyheder.'], ['Lytternes Ombud', 'Uafhængig klageinstans. Behandler også klager over vejret.'], ['Intern revision', 'Fører tilsyn med økonomi, processer og kontraktkrav.']] },
  { id: 'nyheder', navn: 'DPS Nyheder', leder: 'Anders Holm-Kjærulf', titel: 'Nyhedsdirektør', ansatte: 520, budget: 690, opgave: 'Nyheder, aktualitet, sport og vejr til alle flader.',
    afd: [['Centralredaktionen', 'Prioriterer dagens historier og driver DPS Nu.'], ['Politik og samfund', 'Dækker Rigsdagen, regionsråd og vejrforhandlinger.'], ['Undersøgende redaktion', 'Lange historier, aktindsigter og dataanalyser.'], ['Verificering og data', 'Kontrollerer kilder, billeder og påstande, før de udgives.'], ['Udland', 'Korrespondenter i ni byer og en i Doggerhavn ved lavvande.'], ['Sport', 'Fodbold, håndbold og ringridning på nationalt niveau.'], ['Vejrredaktionen', 'Formidler både det vedtagne og det faktiske vejr.']] },
  { id: 'indhold', navn: 'DPS Indhold', leder: 'Fatima Rosenlund', titel: 'Indholdsdirektør', ansatte: 430, budget: 1010, opgave: 'Drama, underholdning, børn, fakta og indkøbte programmer.',
    afd: [['Drama', 'Udvikler egne serier. Mindst én scene pr. sæson skal foregå i dagslys.'], ['Underholdning', 'Store fredagsprogrammer, quiz og dyster.'], ['Børn og unge', 'DPS Pjat, app og skoleindhold.'], ['Fakta og kultur', 'Dokumentar, historie, videnskab og kunst.'], ['Indkøb og koproduktion', 'Køber serier og film og forhandler med udenlandske partnere.']] },
  { id: 'lyd', navn: 'DPS Lyd og Musik', leder: 'Jeppe Tangsø', titel: 'Lyd- og musikdirektør', ansatte: 410, budget: 480, opgave: 'Landsdækkende radio, podcast, orkester og kor.',
    afd: [['Radioredaktionerne', 'DPS Ord, Strøm, Puls og Klang.'], ['Podcast', 'Originale lydserier og genudgivelser.'], ['Musikredaktionen', 'Vælger musik og passer på danskandelen.'], ['DPS Symfonikerne og Koret', '92 musikere, 48 sangere og en triangel med egen forsikring.']] },
  { id: 'regioner', navn: 'DPS Regioner', leder: 'Karna Bølling', titel: 'Regionsdirektør', ansatte: 385, budget: 370, opgave: 'Syv lokale radiokanaler og regionale nyheder til tv, web og apps.',
    afd: regioner.map(r => ['Redaktion ' + r.navn, r.by + '. ' + r.saerkende]) },
  { id: 'produktion', navn: 'DPS Produktion', leder: 'Torben Kvistgaard-Olsen', titel: 'Produktionsdirektør', ansatte: 540, budget: 520, opgave: 'Studier, OB-vogne, post, grafik, scenografi og playout.',
    afd: [['Studier', 'Ni tv-studier og 34 radiostudier.'], ['OB og feltproduktion', 'Fem OB-vogne og en OB-kutter til Dogger.'], ['Post, grafik og undertekster', 'Klip, lyd, grafik og tilgængelighed.'], ['Scenografi, kostume og rekvisit', '61.000 genstande, heraf 400 næsten ens lænestole.'], ['Sendeafviklingen', 'Overvåger alle kanaler døgnet rundt fra Masten.']] },
  { id: 'publikum', navn: 'DPS Publikum og Flader', leder: 'Signe Maribo', titel: 'Publikumsdirektør', ansatte: 210, budget: 240, opgave: 'Kanalplaner, web, apps, analyse, markedsføring og publikumskontakt.',
    afd: [['Kanalplanlægning', 'Beslutter hvad der sendes hvornår, på tværs af flow og on demand.'], ['Digitale produkter', 'Produktteams for web, Nyt, Se, Lyt og Pjat.'], ['Publikumsindsigt', 'Måler brug, rækkevidde og tillid.'], ['Publikumskontakt', 'Besvarer 210.000 henvendelser om året.'], ['Tilgængelighed', 'Undertekster, synstolkning, tegnsprog og letlæst.']] },
  { id: 'teknologi', navn: 'DPS Teknologi', leder: 'Mikkel Rønnebæk', titel: 'Teknologidirektør', ansatte: 310, budget: 400, opgave: 'Al it, medieteknologi, data, sikkerhed og platforme.',
    afd: [['Arkitektur og integration', 'Ejer målarkitekturen og Rørposten.'], ['Platform og drift', 'Cloud, to datacentre, netværk og Vagttårnet.'], ['Medieteknologi', 'IP-studier, playout, streaming og Magasinet.'], ['Data og AI', 'Dataplatform, analyser og Bisidderen.'], ['Cybersikkerhed', 'Adgang, overvågning og hændelseshåndtering.'], ['Digital arbejdsplads', 'Pc, telefon, samarbejde og servicedesk.'], ['Automatisering', 'Fjerner manuelle trin og de regneark, der dækker over dem.']] },
  { id: 'drift', navn: 'DPS Drift og Økonomi', leder: 'Birthe Ask Lund', titel: 'Økonomidirektør', ansatte: 235, budget: 180, opgave: 'Økonomi, HR, jura, rettigheder, indkøb, ejendomme og beredskab.',
    afd: [['Økonomi', 'Budget, regnskab og fakturaer.'], ['HR og overenskomster', 'Løn og ansættelse, overenskomster og vagtregler.'], ['Jura og rettigheder', 'Kontrakter, ophavsret, persondata og værker uden kendt ophav.'], ['Indkøb', 'Udbud, leverandører og rammeaftaler.'], ['Ejendomme og færge', 'Bygninger, vagt, kantine og personalefærgen M/F Sendefladen.'], ['Beredskab', 'Planer, øvelser og Sirenen.']] },
];

export const roller = [
  { id: 'journalist', navn: 'Nanna Overby', titel: 'Journalist, Centralredaktionen' },
  { id: 'redaktoer', navn: 'Palle Strandvig', titel: 'Redaktionschef, DPS Nyheder' },
  { id: 'planlaegger', navn: 'Liv Thorngreen', titel: 'Kanalplanlægger' },
  { id: 'vagt', navn: 'Osman Brink', titel: 'Vagthavende, Sendeafviklingen' },
  { id: 'it', navn: 'Rikke Dahlbo', titel: 'Driftsarkitekt, DPS Teknologi' },
  { id: 'publikum', navn: 'Yrsa Møllegaard', titel: 'Publikumskontakt' },
];

export const domaener = [
  { id: 'red', navn: 'Redaktion', kort: 'Fra tip til færdig historie' },
  { id: 'plan', navn: 'Planlægning og rettigheder', kort: 'Hvad sender vi, og må vi det?' },
  { id: 'medie', navn: 'Medieproduktion', kort: 'Filer, studier og arkiv' },
  { id: 'send', navn: 'Udsendelse', kort: 'Signalet ud til befolkningen' },
  { id: 'publ', navn: 'Publikum', kort: 'Web, apps og dialog' },
  { id: 'data', navn: 'Data og AI', kort: 'Måling, analyse og assistance' },
  { id: 'virk', navn: 'Virksomhed', kort: 'Penge, mennesker og aftaler' },
  { id: 'fund', navn: 'Fundament', kort: 'Integration, adgang og drift' },
];

// tilgang: Køb = standardprodukt, Byg = egenudvikling, Saml = standardprodukt med egen udvidelse
// klasse: A = sendekritisk (RTO 1 min), B = forretningskritisk (4 timer), C = vigtig (næste hverdag)
export const systemer = [
  { id: 'kilden', navn: 'Kilden', type: 'Indtag og verificering', dom: 'red', ejer: 'nyheder', sim: true, tilgang: 'Saml', klasse: 'B', deps: ['roerposten', 'portvagten', 'bisidderen'],
    kort: 'Samler telegrammer, tip og materiale fra publikum og hjælper med at kontrollere kilder.', funk: ['Modtagelse af telegrammer, mails, billeder og tip', 'Verificering med tjekliste og kildestatus', 'Kildebeskyttelse med adskilt nøgleopbevaring'], krog: 'Tip fra Dogger kommer i bølger, cirka to gange i døgnet.' },
  { id: 'pulten', navn: 'Pulten', type: 'Redaktionssystem', dom: 'red', ejer: 'nyheder', sim: true, tilgang: 'Saml', klasse: 'A', deps: ['roerposten', 'portvagten', 'magasinet', 'bisidderen'],
    kort: 'Redaktionens fælles arbejdsbord: historier, vinkler, godkendelse og køreplaner.', funk: ['Fælles kerne med fakta, materiale og rettigheder', 'Udgaver til tv, radio, web, push og sociale medier', 'Godkendelse med to par øjne', 'Køreplaner til nyhedsudsendelser med tidsberegning'], krog: 'Ordet "danskerne" udløser et venligt spørgsmål om, hvilke.' },
  { id: 'vejrhanen', navn: 'Vejrhanen', type: 'Vejrdata og vejrforlig', dom: 'red', ejer: 'nyheder', sim: true, tilgang: 'Byg', klasse: 'B', deps: ['roerposten', 'portvagten'],
    kort: 'Henter målinger, registrerer det politisk vedtagne vejr og leverer begge dele til fladerne.', funk: ['Målinger og prognoser pr. region', 'Mandatberegner til torsdagens vejrforlig', 'Mindretalsudtalelse fra meteorologerne'], krog: 'Afvigelse mellem vedtaget og faktisk vejr offentliggøres som åbne data.' },
  { id: 'kurven', navn: 'Kurven', type: 'Bestilling og indkøb af programmer', dom: 'plan', ejer: 'indhold', sim: false, tilgang: 'Køb', klasse: 'C', deps: ['roerposten', 'portvagten', 'hjemmel', 'husholdningen'],
    kort: 'Følger programidéer fra pitch til bestilling, produktion eller indkøb.', funk: ['Idéer, vurdering og bestilling', 'Produktionsbudget og milepæle', 'Forhandling med eksterne producenter'], krog: 'Idéer med ordet "nordic" lægges automatisk i en separat bunke.' },
  { id: 'hjemmel', navn: 'Hjemmel', type: 'Rettigheder og kontrakter', dom: 'plan', ejer: 'drift', sim: true, tilgang: 'Saml', klasse: 'B', deps: ['roerposten', 'portvagten', 'husholdningen'],
    kort: 'Ved hvad DPS må sende, hvor, hvornår og hvor mange gange.', funk: ['Kontrakter og visningsvinduer', 'Regelopslag: må dette program på denne flade nu?', 'Vederlag og afregning'], krog: 'Har en særskilt kontrakttype for programmer, der endnu ikke er lavet.' },
  { id: 'tavlen', navn: 'Tavlen', type: 'Kanal- og udgivelsesplan', dom: 'plan', ejer: 'publikum', sim: true, tilgang: 'Køb', klasse: 'A', deps: ['roerposten', 'portvagten', 'hjemmel', 'magasinet'],
    kort: 'Den samlede plan for alle kanaler og for udgivelse on demand.', funk: ['Sendeplaner for tv og radio', 'Udgivelsesplan for on demand med model pr. program', 'Kontrol af rettigheder, teknik, varighed og aldersgrænse', 'Programoversigt til web, apps og aviser'], krog: 'Dogger planlægges efter tidevandstabellen.' },
  { id: 'noegleskabet', navn: 'Nøgleskabet', type: 'Events og ressourcer', dom: 'medie', ejer: 'produktion', sim: true, tilgang: 'Saml', klasse: 'B', deps: ['roerposten', 'portvagten', 'hjemmel'],
    kort: 'Planlægger live events og booker studier, hold, OB-vogne og en kutter.', funk: ['Eventplan med flader, produktion og plan B', 'Kalender for studier, hold og udstyr', 'Konfliktkontrol på tværs af redaktioner'], krog: 'Studie 5 kan ikke bookes i julen. Det er optaget, men ingen har booket det.' },
  { id: 'magasinet', navn: 'Magasinet', type: 'Mediebibliotek og arkiv', dom: 'medie', ejer: 'teknologi', sim: true, tilgang: 'Køb', klasse: 'A', deps: ['roerposten', 'portvagten'],
    kort: 'Alt materiale DPS har produceret, købt eller fundet, med metadata og langtidsbevaring.', funk: ['Søgning i video, lyd, tekst og billeder', 'Originaler, arbejdskopier og bevaring', 'Metadata og oprindelsesmærkning'], krog: 'Hylde 37 rummer 31 bånd, som ingen kender rettighederne til. De må bevares, men ikke sendes.' },
  { id: 'vaerkstedet', navn: 'Værkstedet', type: 'Medieforarbejdning', dom: 'medie', ejer: 'teknologi', sim: true, tilgang: 'Saml', klasse: 'B', deps: ['roerposten', 'portvagten', 'magasinet', 'bisidderen'],
    kort: 'Automatiske arbejdsgange for omkodning, teknisk kontrol og undertekster.', funk: ['Omkodning og pakning', 'Teknisk kontrol af billede og lydniveau', 'Undertekster med menneskelig godkendelse'], krog: 'Skånsk sendes altid til to undertekstere, som skal være enige.' },
  { id: 'pladetasken', navn: 'Pladetasken', type: 'Musikstyring', dom: 'medie', ejer: 'lyd', sim: true, tilgang: 'Køb', klasse: 'B', deps: ['roerposten', 'portvagten', 'magasinet'],
    kort: 'Musikbibliotek, playlister, danskandel og indberetning af spillet musik.', funk: ['Playlister og rotation', 'Løbende måling af danskandel', 'Indberetning til rettighedsselskabet Tonekassen'], krog: 'En melodi, som ingen har lagt ind, spilles hver 24. december kl. 03.12.' },
  { id: 'masten', navn: 'Masten', type: 'Playout og distribution', dom: 'send', ejer: 'produktion', sim: true, tilgang: 'Saml', klasse: 'A', deps: ['roerposten', 'portvagten', 'tavlen', 'magasinet'],
    kort: 'Afvikler alle kanaler og leverer signal til antenne, satellit, kabel og net.', funk: ['Automatisk afvikling efter Tavlens plan', 'Blanding af live og færdige filer, med regler for overtræk', 'Overvågning af billede, lyd og undertekster', 'Reservesignal fra det andet datacenter'], krog: 'Ved udfald vises Pausekartoflen, en levende transmission af en samsøkartoffel.' },
  { id: 'stroemmen', navn: 'Strømmen', type: 'Streamingplatform', dom: 'send', ejer: 'teknologi', sim: true, tilgang: 'Saml', klasse: 'A', deps: ['roerposten', 'magasinet', 'hjemmel', 'noeglen'],
    kort: 'Leverer live og on demand til web, apps og smart-tv og laver on demand af flow.', funk: ['Live-kodning og start forfra', 'Automatisk on demand og klip ud fra mærker i udsendelsen', 'On demand-katalog og kopibeskyttelse, hvor kontrakten kræver det', 'Styring af flere leveringsnetværk'], krog: 'Kvaliteten sænkes ikke i Skåneland, heller ikke i drillerier.' },
  { id: 'sirenen', navn: 'Sirenen', type: 'Beredskabsmeddelelser', dom: 'send', ejer: 'drift', sim: true, tilgang: 'Byg', klasse: 'A', deps: [],
    kort: 'Afbryder sendefladen og varsler befolkningen, når myndighederne beder om det.', funk: ['Meddelelser pr. region eller for hele landet', 'To personer skal frigive', 'Virker uden resten af it-miljøet'], krog: 'Prøves to gange om året. Prøven varsles på forhånd, så ingen ringer og spørger. Det gør de alligevel.' },
  { id: 'forsiden', navn: 'Forsiden', type: 'Udgivelse til web og apps', dom: 'publ', ejer: 'publikum', sim: true, tilgang: 'Saml', klasse: 'A', deps: ['roerposten', 'portvagten', 'magasinet', 'nikket'],
    kort: 'Styrer forsider, artikler, programsider og pushbeskeder på alle digitale flader.', funk: ['Samme indhold til web, Nyt, Se, Lyt og Pjat', 'Redaktionel prioritering af forsiden', 'Push med loft over antal pr. dag'], krog: 'Der må højst være to udråbstegn i døgnet på hele dps.example.' },
  { id: 'opslaget', navn: 'Opslaget', type: 'Udgivelse til sociale medier', dom: 'publ', ejer: 'publikum', sim: true, tilgang: 'Køb', klasse: 'C', deps: ['roerposten', 'portvagten', 'magasinet', 'hjemmel'],
    kort: 'Udgiver korte udgaver af historierne på sociale medier og sender publikum tilbage til DPS.', funk: ['Kalender og udgivelse på tværs af platforme', 'Kontrol af rettigheder til hvert opslag', 'Rettelser og tilbagetrækning fra ét sted'], krog: 'Kommentarsporet om vejrforliget bliver lukket hver torsdag kl. 20.' },
  { id: 'noeglen', navn: 'Nøglen', type: 'Publikumslogin og samtykke', dom: 'publ', ejer: 'publikum', sim: false, tilgang: 'Køb', klasse: 'B', deps: ['roerposten'],
    kort: 'Frivilligt login for borgere, med samtykke og profil på tværs af apps.', funk: ['Login og husstandsprofiler', 'Samtykke og indsigt i egne data', 'Sletning på alle flader'], krog: 'Den hyppigste brugerfejl er borgere, der prøver at logge ind for at klage over login.' },
  { id: 'nikket', navn: 'Nikket', type: 'Anbefalinger', dom: 'publ', ejer: 'publikum', sim: true, tilgang: 'Byg', klasse: 'C', deps: ['roerposten', 'maaleren', 'noeglen'],
    kort: 'Anbefaler programmer efter smag, men også efter public service-formålet.', funk: ['Åben og forklarlig rangering', 'Rugbrødsreglen: hver tredje anbefaling skal være sund', 'Slå personalisering fra med ét klik'], krog: 'Rugbrødsreglen kan ikke slås fra. Den er lov.' },
  { id: 'postkassen', navn: 'Postkassen', type: 'Publikumshenvendelser og klager', dom: 'publ', ejer: 'publikum', sim: true, tilgang: 'Køb', klasse: 'C', deps: ['roerposten', 'portvagten', 'bisidderen'],
    kort: 'Modtager ros, spørgsmål og klager og sender dem til rette redaktion.', funk: ['Fælles indbakke for mail, telefon og formular', 'Svarfrister og eskalering til Lytternes Ombud', 'Emner og tendenser til redaktionerne'], krog: 'Alle borgere har ret til at klage én gang årligt uden begrundelse.' },
  { id: 'maaleren', navn: 'Måleren', type: 'Dataplatform og publikumsindsigt', dom: 'data', ejer: 'teknologi', sim: true, tilgang: 'Saml', klasse: 'C', deps: ['roerposten', 'portvagten'],
    kort: 'Samler hændelser og målinger til analyser, rapporter og kontraktopfølgning.', funk: ['Dataprodukter med navngivne ejere', 'Rækkevidde, tid og tillid', 'Public service-regnskab'], krog: 'Måler også "køkkenlytning", hvor ingen kan huske, hvad de hørte.' },
  { id: 'bisidderen', navn: 'Bisidderen', type: 'AI-assistance', dom: 'data', ejer: 'teknologi', sim: false, tilgang: 'Saml', klasse: 'C', deps: ['portvagten'],
    kort: 'Fælles adgang til AI-modeller for transskription, resumé, oversættelse og søgning.', funk: ['Godkendte modeller bag én grænseflade', 'Log over brug, model og kilde', 'Forslag, aldrig udgivelse'], krog: 'Må gerne foreslå. Må aldrig sidde for bordenden.' },
  { id: 'husholdningen', navn: 'Husholdningen', type: 'Økonomi, HR og løn', dom: 'virk', ejer: 'drift', sim: true, tilgang: 'Køb', klasse: 'B', deps: ['roerposten', 'portvagten'],
    kort: 'Budget, regnskab, fakturaer, ansættelser og løn i ét standardsystem.', funk: ['Budget og forbrug pr. direktorat', 'Fakturagodkendelse', 'Løn, vagter og tillæg'], krog: 'Færgebilletter til Samsø er husets største udgiftspost under 500 kroner.' },
  { id: 'roerposten', navn: 'Rørposten', type: 'Hændelser og integration', dom: 'fund', ejer: 'teknologi', sim: true, tilgang: 'Saml', klasse: 'A', deps: [],
    kort: 'Fælles rygrad, hvor systemer udgiver hændelser og andre abonnerer.', funk: ['Hændelser med ejer og version', 'API-katalog og adgangsaftaler', 'Kø og genafspilning ved nedbrud'], krog: 'Den fysiske rørpost på Samsø er bevaret som reserve og bruges til wienerbrød.' },
  { id: 'portvagten', navn: 'Portvagten', type: 'Identitet og adgang', dom: 'fund', ejer: 'teknologi', sim: false, tilgang: 'Køb', klasse: 'A', deps: [],
    kort: 'Login, roller og adgang for medarbejdere, freelancere, systemer og gæster.', funk: ['Ét login med stærk godkendelse', 'Roller og tidsbegrænset adgang', 'Adgang mellem systemer'], krog: 'Sommerpraktikanter får adgang på dag ét. Det var ikke altid sådan.' },
  { id: 'vagttaarnet', navn: 'Vagttårnet', type: 'Overvågning og servicedesk', dom: 'fund', ejer: 'teknologi', sim: true, tilgang: 'Saml', klasse: 'A', deps: ['portvagten'],
    kort: 'Viser driftstilstand på tværs og samler hændelser, sager og vagtplan.', funk: ['Målinger, logs og spor fra alle systemer', 'Hændelsesstyring og vagtkald', 'Selvbetjening og servicedesk'], krog: 'Den hyppigste årsagskode er "nogen lavede en lille ændring".' },
];

export const haendelser = [
  { type: 'tip.verificeret.v1', fra: 'kilden', til: ['pulten'], om: 'Et tip er kontrolleret og klar til en historie' },
  { type: 'historie.godkendt.v1', fra: 'pulten', til: ['forsiden', 'maaleren'], om: 'To par øjne har godkendt en historie' },
  { type: 'historie.udgivet.v1', fra: 'forsiden', til: ['pulten', 'maaleren', 'postkassen'], om: 'En historie er synlig for publikum' },
  { type: 'push.sendt.v1', fra: 'forsiden', til: ['maaleren', 'postkassen'], om: 'En pushbesked er sendt til DPS Nyt' },
  { type: 'vejr.vedtaget.v1', fra: 'vejrhanen', til: ['forsiden', 'masten', 'postkassen'], om: 'Ugens vejr er vedtaget' },
  { type: 'rettighed.aendret.v1', fra: 'hjemmel', til: ['tavlen', 'husholdningen'], om: 'Et visningsvindue eller antal visninger er ændret' },
  { type: 'medie.klar.v1', fra: 'vaerkstedet', til: ['magasinet', 'tavlen'], om: 'Et program er kontrolleret og tekstet' },
  { type: 'plan.aendret.v1', fra: 'tavlen', til: ['masten', 'forsiden', 'maaleren'], om: 'En kanalplan er ændret' },
  { type: 'udsendelse.startet.v1', fra: 'masten', til: ['hjemmel', 'maaleren', 'pladetasken'], om: 'Et program er gået i luften' },
  { type: 'udsendelse.afbrudt.v1', fra: 'masten', til: ['vagttaarnet', 'postkassen'], om: 'En kanal er skiftet til reservesignal' },
  { type: 'musik.indberettet.v1', fra: 'pladetasken', til: ['husholdningen'], om: 'Spillet musik er indberettet til Tonekassen' },
  { type: 'henvendelse.besvaret.v1', fra: 'postkassen', til: ['maaleren'], om: 'En borger har fået svar' },
  { type: 'faktura.godkendt.v1', fra: 'husholdningen', til: ['maaleren'], om: 'En faktura er frigivet til betaling' },
  { type: 'beredskab.aktiveret.v1', fra: 'sirenen', til: ['masten', 'forsiden', 'vagttaarnet'], om: 'En meddelelse til befolkningen er frigivet' },
  { type: 'beredskab.afblaest.v1', fra: 'sirenen', til: ['masten', 'forsiden', 'vagttaarnet'], om: 'Faren er drevet over' },
  { type: 'kerne.rettet.v1', fra: 'pulten', til: ['forsiden', 'opslaget', 'masten', 'stroemmen'], om: 'En oplysning i en historie er rettet, og udgaverne skal følge med' },
  { type: 'udgave.klar.v1', fra: 'pulten', til: ['forsiden', 'opslaget', 'masten', 'stroemmen'], om: 'En udgave af en historie er klar til en flade' },
  { type: 'opslag.udgivet.v1', fra: 'opslaget', til: ['pulten', 'maaleren', 'postkassen'], om: 'En udgave er lagt på sociale medier' },
  { type: 'udsendelse.sluttet.v1', fra: 'masten', til: ['stroemmen', 'maaleren'], om: 'Et program er slut, og mærkerne for start, slut og indslag er kendt' },
  { type: 'ondemand.udgivet.v1', fra: 'stroemmen', til: ['tavlen', 'forsiden', 'maaleren'], om: 'Et program eller klip kan ses on demand' },
  { type: 'udgivelse.aendret.v1', fra: 'tavlen', til: ['stroemmen', 'forsiden'], om: 'Et program har fået en ny udgivelsesmodel' },
  { type: 'begivenhed.planlagt.v1', fra: 'noegleskabet', til: ['tavlen', 'stroemmen', 'forsiden', 'pulten'], om: 'Et live event er godkendt med flader og ressourcer' },
  { type: 'afvikling.forskudt.v1', fra: 'masten', til: ['tavlen', 'forsiden', 'stroemmen'], om: 'Live trækker ud, og resten af aftenen har fået nye tider' },
  { type: 'drift.aendret.v1', fra: 'vagttaarnet', til: ['maaleren'], om: 'Et system har skiftet driftstilstand' },
];

// kilde: egen | regional | indkøb | ekstern (produceret for DPS)
// rug: public service-værdi 0-5. tekst: undertekster klar. visn: visninger tilbage. scene: motiv i simulatoren
const p = (id, titel, kilde, genre, min, scene, rug, om, x = {}) => ({ id, titel, kilde, genre, min, scene, rug, om, alder: 0, qc: true, tekst: true, visn: null, udloeber: null, flex: false, ...x });
export const programmer = [
  p('kvart', 'Kvart i Syv', 'egen', 'Nyheder', 35, 'studie', 5, 'Dagens vigtigste nyheder. Sendes kl. 18.45, som navnet siger.'),
  p('pokalfinale', 'Pokalfinalen i håndbold', 'egen', 'Sport', 90, 'sport', 2, 'Direkte fra Viborg. Kan ende i forlænget spilletid.', { event: true, tekst: true }),
  p('stormflod', 'Stormflod: direkte', 'regional', 'Nyheder', 40, 'boelge', 5, 'Ekstraudsendelse fra vestkysten.', { event: true, flex: true }),
  p('udfyld', 'Kort pause med trailere', 'egen', 'Præsentation', 5, 'kort', 0, 'Fylder hullet, når live flytter rundt på aftenen.', { event: true, flex: true }),
  p('morgenvagten', 'Morgenvagten', 'egen', 'Nyheder', 180, 'studie', 3, 'Nyheder, gæster og kaffe af svingende kvalitet.', { flex: true }),
  p('nytkort', 'DPS Nyt kort', 'egen', 'Nyheder', 30, 'studie', 4, 'Overblikket på den tid, du har.', { flex: true }),
  p('doegnet', 'Døgnet rundt', 'egen', 'Nyheder', 120, 'studie', 3, 'Løbende nyheder med samme skilt i baggrunden.', { flex: true }),
  p('syvpaastribe', 'Syv på stribe', 'regional', 'Nyheder', 45, 'kort', 5, 'Et indslag fra hver region. Dogger er med, hvis det er lavvande.'),
  p('grundlag', 'Grundlaget', 'egen', 'Debat', 60, 'debat', 5, 'Debat, hvor deltagerne først skal gengive modpartens synspunkt korrekt.'),
  p('vejrforliget', 'Vejrforliget', 'egen', 'Aktualitet', 40, 'vejr', 3, 'Direkte fra torsdagens forhandlinger om næste uges vejr.'),
  p('kartoffeldysten', 'Kartoffeldysten', 'ekstern', 'Underholdning', 60, 'kartoffel', 1, 'Ti amatører, én knold. Finalen afgøres af smør.'),
  p('faerge', 'Hvad koster en færge?', 'egen', 'Underholdning', 45, 'faerge', 2, 'Quiz om offentlige anlægspriser. Overraskende hjerteskærende.'),
  p('hammeren', 'Under hammeren i Hobro', 'ekstern', 'Livsstil', 45, 'stol', 1, 'Dødsboer, lænestole og store følelser.'),
  p('haveskuret', 'Haveskuret', 'egen', 'Livsstil', 60, 'have', 2, 'Et skur bygges færdigt i realtid over fire sæsoner.'),
  p('toldboden', 'Toldboden', 'egen', 'Drama', 60, 'skib', 3, 'Kærlighed, kaffe og smuglergods i Helsingør, 1912.', { alder: 7 }),
  p('slusen', 'Slusen', 'egen', 'Drama', 60, 'nat', 2, 'Krimi fra Thyborøn. Første sæson med en scene i dagslys.', { alder: 15 }),
  p('saltvand', 'Saltvand', 'egen', 'Drama', 55, 'skib', 3, 'Ny serie om en familie på Dogger, der flytter møblerne op to gange i døgnet.', { alder: 11, qc: false, tekst: false }),
  p('thistlewood', 'Inspector Thistlewood', 'indkøb', 'Drama', 60, 'nat', 1, 'Britisk krimi. Morderen er næsten altid præsten.', { alder: 7, visn: 9, udloeber: '2027-06-30' }),
  p('fjeldpolitiet', 'Fjeldpolitiet', 'indkøb', 'Drama', 60, 'fjeld', 1, 'Norsk serie, hvor ingen siger noget før afsnit tre.', { alder: 15, visn: 4, udloeber: '2027-04-15' }),
  p('gartenhaus', 'Das Gartenhaus', 'indkøb', 'Drama', 60, 'have', 2, 'Tysk familiedrama om et skel.', { alder: 7, visn: 0, udloeber: '2027-02-28' }),
  p('fyr', 'The Lighthouse Accountants', 'indkøb', 'Underholdning', 30, 'faerge', 1, 'Skotsk komedie om revision på yderst vanskelige adresser.', { alder: 7, visn: 12, udloeber: '2028-01-31', tekst: false }),
  p('vaadvinter', 'Den våde vinter 1658', 'egen', 'Dokumentar', 60, 'is', 5, 'Hvorfor isen aldrig lagde sig, og hvad det betød for Skåneland.'),
  p('forliget', 'Overenskomsten', 'egen', 'Dokumentar', 60, 'debat', 5, 'Historien om en forhandling, der varede 31 døgn og endte med en kage.'),
  p('mosen', 'Mosen indefra', 'egen', 'Natur', 60, 'mose', 4, 'Naturserie optaget nedefra og op.'),
  p('traktor', 'Hele landet slår græs', 'egen', 'Langsom-tv', 120, 'have', 3, 'Tolv timers græsslåning uden kommentator. Kritikerrost.', { flex: true }),
  p('koncert', 'Koncert fra Domkirken', 'egen', 'Musik', 90, 'orkester', 4, 'DPS Symfonikerne og Koret i Lund Domkirke.', { flex: true }),
  p('hylde37', 'Mysteriet på Hylde 37', 'egen', 'Dokumentar', 60, 'arkiv', 5, 'Jagten på dem, der har rettighederne til 37 bånd uden papirer.'),
  p('bent', 'Nissen Bent på arbejde', 'egen', 'Børn', 30, 'nisse', 4, 'Bent prøver et nyt job i hvert afsnit og bliver venligt fyret.'),
  p('kutter', 'Kutteren Kirsten', 'ekstern', 'Børn', 30, 'skib', 3, 'En lille kutter med store meninger.'),
  p('taelmed', 'Tæl med fårene', 'egen', 'Børn', 30, 'faar', 5, 'Matematik for de mindste. Fårene er meget tålmodige.'),
  p('monsterskole', 'Monsterskolen', 'indkøb', 'Børn', 30, 'mose', 2, 'Canadisk animation med dansk tale og én skånsk trold.', { visn: 40, udloeber: '2027-12-31' }),
  p('pjatsover', 'Pjat sover', 'egen', 'Børn', 600, 'soevn', 5, 'Kanalen er gået i seng. Vis hensyn.', { flex: true }),
  p('kartoffel', 'Natkartoflen', 'egen', 'Langsom-tv', 300, 'kartoffel', 2, 'En samsøkartoffel, direkte, hele natten.', { flex: true }),
  // radio
  p('ordetsmorgen', 'Ordets morgen', 'egen', 'Radio', 180, 'mik', 5, 'Interview, analyse og lange tænkepauser.', { flex: true }),
  p('spoerg', 'Spørg en, der ved det', 'egen', 'Radio', 120, 'mik', 5, 'Eksperter svarer, også når svaret er "det ved vi ikke".', { flex: true }),
  p('fiskeri', 'Farvandsudsigten', 'egen', 'Radio', 15, 'boelge', 4, 'Dogger, Fisker, Skagerrak. Oplæst med uforklarlig ro.', { flex: true }),
  p('stroemmorgen', 'Med strømmen', 'egen', 'Radio', 240, 'mik', 2, 'Musik og aktualitet til morgenmaden.', { flex: true }),
  p('ingenting', 'Eftermiddag med ingenting', 'egen', 'Radio', 180, 'mik', 2, 'Timevis af behagelig samtale. Ingen kan bagefter sige om hvad.', { flex: true }),
  p('pulszonen', 'Pulszonen', 'egen', 'Radio', 180, 'mik', 2, 'Ny dansk musik og meninger under 90 sekunder.', { flex: true }),
  p('klangfarver', 'Klangfarver', 'egen', 'Radio', 180, 'orkester', 4, 'Klassisk musik med historien bag.', { flex: true }),
  p('natradio', 'Natradio', 'egen', 'Radio', 360, 'soevn', 3, 'Selskab til dem, der er vågne.', { flex: true }),
  p('godmorgenher', 'Godmorgen herfra', 'regional', 'Radio', 240, 'mik', 4, 'Lokale nyheder, trafik og fødselsdage.', { flex: true }),
  p('middagher', 'Midt på dagen', 'regional', 'Radio', 240, 'mik', 4, 'Lokale historier i øjenhøjde.', { flex: true }),
  p('hjemturen', 'Hjemturen', 'regional', 'Radio', 180, 'mik', 3, 'Musik og trafik. På Dogger: bådtrafik.', { flex: true }),
  p('faelles', 'Fællessending fra DPS Strøm', 'egen', 'Radio', 720, 'mik', 2, 'Regionerne holder fri og sender DPS Strøm.', { flex: true }),
];

export const sendeplan = {
  et: '06:00 morgenvagten|10:00 traktor|12:00 nytkort|12:30 thistlewood|13:30 kartoffeldysten|14:30 toldboden|15:30 haveskuret|16:30 faerge|17:15 hammeren|18:00 syvpaastribe|18:45 kvart|19:20 vejrforliget|20:00 kartoffeldysten|21:00 slusen|22:00 nytkort|22:30 fjeldpolitiet|23:30 toldboden|24:30 kartoffel',
  nu: '06:00 morgenvagten|10:00 doegnet|12:00 nytkort|13:00 doegnet|17:00 grundlag|18:00 doegnet|18:45 kvart|19:20 doegnet|21:00 grundlag|22:00 nytkort|23:00 doegnet',
  lup: '06:00 traktor|10:00 mosen|11:00 vaadvinter|12:00 koncert|14:00 forliget|15:00 mosen|16:00 hylde37|17:00 vaadvinter|18:00 mosen|19:00 forliget|20:00 vaadvinter|21:00 gartenhaus|22:00 hylde37|23:00 koncert|25:00 kartoffel',
  pjat: '06:00 taelmed|06:30 kutter|07:00 bent|07:30 monsterskole|08:00 taelmed|08:30 kutter|09:00 bent|09:30 monsterskole|10:00 kutter|10:30 taelmed|11:00 bent|11:30 kutter|12:00 monsterskole|12:30 taelmed|13:00 bent|13:30 kutter|14:00 taelmed|14:30 monsterskole|15:00 bent|15:30 kutter|16:00 taelmed|16:30 bent|17:00 monsterskole|17:30 kutter|18:00 bent|18:30 taelmed|19:00 kutter|19:30 bent|20:00 pjatsover',
  ord: '06:00 ordetsmorgen|09:00 spoerg|11:45 fiskeri|12:00 ordetsmorgen|15:00 spoerg|17:45 fiskeri|18:00 ordetsmorgen|21:00 spoerg|23:45 fiskeri|24:00 natradio',
  stroem: '06:00 stroemmorgen|10:00 ingenting|14:00 stroemmorgen|18:00 ingenting|22:00 natradio',
  puls: '06:00 pulszonen|12:00 pulszonen|16:00 pulszonen|22:00 natradio',
  klang: '06:00 klangfarver|11:00 koncert|13:00 klangfarver|19:30 koncert|21:30 klangfarver|24:00 natradio',
  lokal: '06:00 godmorgenher|10:00 middagher|15:00 hjemturen|18:00 faelles',
};

export const partier = [
  { id: 'sol', navn: 'Solskinspartiet', mandater: 48, vil: { sol: 2, let: 1, sky: -1, regn: -2, blaest: -1, sne: -1, taage: -1 } },
  { id: 'regn', navn: 'Landbrugets Regnlaug', mandater: 39, vil: { sol: -1, let: 0, sky: 0, regn: 2, blaest: -1, sne: 0, taage: 0 } },
  { id: 'vind', navn: 'Vindmøllelisten', mandater: 31, vil: { sol: 0, let: 0, sky: 0, regn: 0, blaest: 2, sne: -1, taage: -2 } },
  { id: 'midte', navn: 'Det Overskyede Midte', mandater: 44, vil: { sol: -1, let: 1, sky: 2, regn: 0, blaest: -1, sne: -1, taage: 1 } },
  { id: 'rim', navn: 'Rimfrostpartiet', mandater: 17, vil: { sol: 0, let: -1, sky: -1, regn: -1, blaest: 0, sne: 2, taage: 1 } },
];
export const vejrtyper = { sol: 'Sol', let: 'Let skyet', sky: 'Overskyet', regn: 'Regn', blaest: 'Blæst', sne: 'Sne', taage: 'Tåge' };
export const maaltVejr = { nord: 'blaest', midt: 'regn', syd: 'sky', sjael: 'let', hoved: 'sky', skaane: 'sol', dogger: 'taage' };

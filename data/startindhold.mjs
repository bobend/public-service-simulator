// Startindhold til simulatoren: historier, tip, klager, musik m.m. Alt er opdigtet.
export const historier = [
  {
    id: 'h1',
    titel: 'Færgebilletten stiger for tredje gang i år',
    region: 'midt',
    sektion: 'Samfund',
    status: 'godkendelse',
    forfatter: 'journalist',
    sek: 150,
    manchet:
      'Fra april koster det 12 kroner mere at sejle til Samsø. Rederiet peger på dyrere brændstof og flere sæder.',
    tekst:
      'Rederiet oplyser, at prisen følger en aftale fra 2025. Pendlere på Samsø kalder stigningen urimelig, fordi de ikke har andre veje til arbejde.\n\nTransportministeriet vil se på sagen inden sommer.',
  },
  {
    id: 'h2',
    titel: 'Rigsdagen er tæt på aftale om let skyet',
    region: 'hoved',
    sektion: 'Politik',
    status: 'arbejde',
    forfatter: 'journalist',
    sek: 180,
    manchet:
      'Forhandlingerne om næste uges vejr samler sig om et jævnt skydække. Solskinspartiet kræver garantier.',
    tekst:
      'Kilder tæt på forhandlingerne siger, at en bred aftale er mulig i aften.\n\nMeteorologerne har på forhånd varslet en mindretalsudtalelse.',
  },
  {
    id: 'h3',
    titel: 'Skåneland får en bro, som ingen har bedt om',
    region: 'skaane',
    sektion: 'Samfund',
    status: 'godkendt',
    forfatter: 'journalist',
    sek: 165,
    manchet:
      'Broen er 40 meter lang og fører til en mark. Vejdirektoratet fastholder, at der er tale om rettidig omhu.',
    tekst:
      'Projektet blev besluttet i 2011 sammen med en vej, som siden er sparet væk.\n\nEjeren af marken siger, at udsigten er god.',
  },
  {
    id: 'h4',
    titel: 'Trane skaber kø på hovedvejen ved Hobro',
    region: 'nord',
    sektion: 'Natur',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 90,
    manchet:
      'Fuglen har opholdt sig i venstre spor siden tirsdag og virker ifølge politiet "afklaret".',
    tekst:
      'Politiet har lavet en omkørsel. En biolog vurderer, at tranen flytter sig, når den er klar.',
  },
  {
    id: 'h5',
    titel: 'Sæl holdt møde op i rådhuset på Dogger',
    region: 'dogger',
    sektion: 'Regionalt',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 75,
    manchet:
      'Højvandet kom 20 minutter tidligere end planlagt. Byrådet vedtog budgettet alligevel.',
    tekst: 'Borgmesteren oplyser, at sælen ikke havde stemmeret, men at den blev hørt.',
  },
  {
    id: 'h6',
    titel: 'Regionsråd vil tælle hullerne i vejene igen',
    region: 'syd',
    sektion: 'Regionalt',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 80,
    manchet: 'Den første optælling gav 4.112 huller. Den anden gav 4.112 huller og en brønd.',
    tekst: 'Tallene bruges til at fordele 60 millioner kroner til vedligehold.',
  },
  {
    id: 'h7',
    titel: 'Ostelageret i Mønsted melder om rekordår',
    region: 'midt',
    sektion: 'Erhverv',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 70,
    manchet:
      'Den jævne varme fra et nærliggende datacenter får skylden for en ualmindelig rund smag.',
    tekst: 'Lageret forventer at øge produktionen med otte procent.',
  },
  {
    id: 'h8',
    titel: 'EU vil have ens lyd på alle færgers tågehorn',
    region: 'hoved',
    sektion: 'Udland',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 95,
    manchet:
      'Et nyt direktiv i Bruxelles vækker bekymring hos danske og svenske rederier. Samsøfærgen risikerer at miste sin dybe tone.',
    tekst:
      'Kommissionen peger på sikkerhed i tæt tåge. Rederierne svarer, at kaptajner i Kattegat kender hinanden på tonen.\n\nVejrministeriet afventer en høring, før Danmark melder sin holdning ud.',
  },
  {
    id: 'h9',
    titel: 'Dogger BK klar til Flodligaen trods kort lavvande',
    region: 'dogger',
    sektion: 'Sport',
    status: 'udgivet',
    forfatter: 'journalist',
    sek: 85,
    manchet:
      'Månen giver kun 68 tørre minutter ved bue 9 i weekenden. Anfører Line Skovgaard-Holm lover hurtige slag og lav sandvold.',
    tekst:
      'Dommerformand Svend-Åge Vad har kalibreret målebægeret i Ribe før lørdagens runde i Tidevandskrocket.\n\nFalsterbo Strand melder alle fire trækøller af dansk bøg klar til opgøret.',
  },
];
// form: studie = live i studiet, direkte = live fra stedet, fil = forproduceret
export const koereplan = [
  { navn: 'Velkomst og overblik', sek: 60, fast: true, form: 'studie' },
  { h: 'h2', sek: 420, form: 'direkte' },
  { h: 'h1', sek: 400, form: 'fil' },
  { h: 'h3', sek: 380, form: 'fil' },
  { navn: 'Udland', sek: 330, form: 'fil' },
  { navn: 'Sport', sek: 300, form: 'studie' },
  { h: 'h5', sek: 120, form: 'direkte' },
  { navn: 'Vejr: vedtaget og faktisk', sek: 180, fast: true, form: 'studie' },
  { navn: 'Farvel', sek: 30, fast: true, form: 'studie' },
];
// tjek: [spørgsmål, resultat, i orden]
export const tip = [
  {
    titel: 'Bageri i Næstved har solgt den samme kringle i ti år',
    kanal: 'Telefon',
    kilde: 'Tidligere ansat',
    region: 'sjael',
    manchet:
      'En kringle i vinduet har været udstillet siden 2017 og er solgt 41 gange. Ingen har fået den med hjem.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Ansættelsen er bekræftet af en lønseddel.', 1],
      ['Er der en uafhængig kilde?', 'To kunder fortæller det samme.', 1],
      ['Er den omtalte part hørt?', 'Bageren svarer, at kringlen er "et koncept".', 1],
    ],
  },
  {
    titel: 'Vindmølle på Dogger drejer den forkerte vej',
    kanal: 'Billede',
    kilde: 'Turist',
    region: 'dogger',
    manchet: 'Et billede viser en mølle med vingerne på hovedet.',
    tjek: [
      ['Er billedet ægte?', 'Billedet er spejlvendt. Skiltet i baggrunden læser "REGGOD".', 0],
      ['Er der en uafhængig kilde?', 'Ingen andre har set det.', 0],
      ['Er den omtalte part hørt?', 'Driftslederen kan godt høre, hvad du siger.', 1],
    ],
  },
  {
    titel: 'Kommune har bygget to rådhuse ved en fejl',
    kanal: 'Mail',
    kilde: 'Ansat i kommunen',
    region: 'midt',
    manchet:
      'Et ekstra rådhus blev godkendt, fordi alle troede, at sagen var den gamle. Borgmesteren kalder det "robust".',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Mailadresse og telefonnummer passer.', 1],
      ['Er der dokumentation?', 'To byggetilladelser med forskellige numre.', 1],
      ['Er den omtalte part hørt?', 'Borgmesteren er forelagt sagen og svarer.', 1],
    ],
  },
  {
    titel: 'Dykkere klager over støj fra færgen',
    kanal: 'Telefon',
    kilde: 'Dykkerklub på Dogger',
    region: 'dogger',
    manchet:
      'Færgen spiller musik på dækket, og det kan høres 40 meter nede. Særligt panfløjten vækker modstand.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Kilden er kendt af Redaktion Dogger.', 1],
      ['Er der dokumentation?', 'Lydoptagelsen er lavet under vand og kan ikke bruges.', 0],
      ['Er den omtalte part hørt?', 'Rederiet bekræfter panfløjten.', 1],
    ],
  },
  {
    titel: 'Minister skulle eje hemmelig sol-bank',
    kanal: 'Anonymt',
    kilde: 'Ukendt',
    region: 'hoved',
    manchet: 'En minister beskyldes for at have gemt solskin til egen sommerferie.',
    tjek: [
      [
        'Er kilden den, vedkommende siger?',
        'Kilden vil ikke oplyse navn og skriver kun i versaler.',
        0,
      ],
      ['Er der dokumentation?', 'Vedhæftet er et billede af en lampe.', 0],
      ['Er den omtalte part hørt?', 'Ministeriet afviser og sender feriebilleder med regn.', 1],
    ],
  },
  {
    titel: 'Skole i Malmø finder klasse, der aldrig fik fri',
    kanal: 'Telefon',
    kilde: 'Skoleleder',
    region: 'skaane',
    manchet:
      '3.b har siddet i et glemt lokale siden fredag og nåede langt i brøkregning. Alle er raske og hentet.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Skolelederen er ringet op på skolens hovednummer.', 1],
      ['Er der en uafhængig kilde?', 'Forældre og pedel bekræfter.', 1],
      ['Er den omtalte part hørt?', 'Kommunen beklager.', 1],
    ],
  },
  {
    titel: 'Traktor kører selv til købmanden i Vendsyssel',
    kanal: 'Video',
    kilde: 'Nabo',
    region: 'nord',
    manchet: 'En traktor er tre gange kørt fem kilometer uden fører. Den parkerer pænt.',
    tjek: [
      ['Er videoen ægte?', 'Skygger, sted og vejr passer med tidspunktet.', 1],
      ['Er der en uafhængig kilde?', 'Købmanden har gemt kvitteringen.', 1],
      ['Er den omtalte part hørt?', 'Landmanden mener, at den er vant til turen.', 1],
    ],
  },
  {
    titel: 'Brunsviger erklæret grøntsag i Odense',
    kanal: 'Telegram',
    kilde: 'Nyhedsbureauet Norden',
    region: 'syd',
    manchet: 'Et udvalg har ved en fejl placeret kagen under grønt i skolernes kostplan.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Telegrammet er signeret.', 1],
      ['Er der dokumentation?', 'Referatet er offentligt, side 14.', 1],
      ['Er den omtalte part hørt?', 'Udvalget holder fast til sommerferien.', 1],
    ],
  },
  {
    titel: 'Regionstog kører til tiden i tre uger',
    kanal: 'Mail',
    kilde: 'Lokofører',
    region: 'hoved',
    manchet: 'Ingen kan forklare det. Trafikselskabet har nedsat en gruppe, der skal finde fejlen.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Vagtplanen stemmer.', 1],
      ['Er der dokumentation?', 'Åbne trafikdata viser det samme.', 1],
      ['Er den omtalte part hørt?', 'Selskabet beklager og undersøger sagen.', 1],
    ],
  },
  {
    titel: 'Nordsø-kabel løber tværs gennem krocketbanke ved Dogger',
    kanal: 'Telegram',
    kilde: 'Korrespondent i London',
    region: 'dogger',
    manchet:
      'Et nyt kort fra Nordsøkommissionen viser, at et strømkabel ligger lige under bue 4 på Nordre Banke.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Bekræftet af DPS Udland i London.', 1],
      ['Er der dokumentation?', 'Kortbilag 7B fra Nordsøkommissionen er offentligt.', 1],
      [
        'Er den omtalte part hørt?',
        'Dansk Tidevandskrocket Union lover ikke at grave dybere end 8 cm.',
        1,
      ],
    ],
  },
  {
    titel: 'Rimfrostpartiet vil slukke varmen under finanslovsdebatten',
    kanal: 'Mail',
    kilde: 'Politisk redaktion',
    region: 'hoved',
    manchet:
      'Formand Gorm Koldby har stillet forslag om højst 11 grader i salen, så forhandlingerne bliver kortere.',
    tjek: [
      ['Er kilden den, vedkommende siger?', 'Forslaget ligger i Rigsdagens dagsorden.', 1],
      ['Er der en uafhængig kilde?', 'Rigsdagens formand bekræfter modtagelsen.', 1],
      ['Er den omtalte part hørt?', 'Solskinspartiet kalder forslaget "iskoldt".', 1],
    ],
  },
];
export const klager = [
  {
    emne: 'Kvart i Syv begynder ikke kvart i syv',
    fra: 'Seer, Brønderslev',
    type: 'Klage',
    modt: -900,
    tekst:
      'Programmet begynder kl. 18.45. Det er kvart i syv, men om aftenen siger man 18.45. Beslut jer.',
    til: 'publikum',
  },
  {
    emne: 'Tak for tranen',
    fra: 'Lytter, Hobro',
    type: 'Ros',
    modt: -300,
    tekst: 'Jeg holdt i kø i to timer og følte mig godt orienteret.',
    til: 'nyheder',
  },
  {
    emne: 'Årlig klage uden begrundelse',
    fra: 'Borger, Køge',
    type: 'Klage',
    modt: -1500,
    tekst: 'Jeg benytter mig hermed af min ret.',
    til: 'ledelse',
  },
  {
    emne: 'Hvorfor tekster I skånsk?',
    fra: 'Seer, Lund',
    type: 'Spørgsmål',
    modt: -200,
    tekst: 'Vi forstår godt os selv. Kan sjællandsk få tekster i stedet?',
    til: 'publikum',
  },
];
export const klagepulje = [
  {
    emne: 'Lænestolen i Hobro var min',
    fra: 'Seer, Randers',
    type: 'Klage',
    tekst: 'Den blev solgt i Under hammeren. Jeg sad i den.',
    til: 'indhold',
  },
  {
    emne: 'Fårene tæller for hurtigt',
    fra: 'Forælder, Vejle',
    type: 'Klage',
    tekst: 'Mit barn nåede kun til syv.',
    til: 'indhold',
  },
  {
    emne: 'God pause i radioen',
    fra: 'Lytter, Viborg',
    type: 'Ros',
    tekst: 'Fire minutters stilhed på Radio Hede. Det var det bedste i hele ugen.',
    til: 'regioner',
  },
  {
    emne: 'Der er lyst i Slusen',
    fra: 'Seer, Lemvig',
    type: 'Klage',
    tekst: 'Jeg kunne se skuespillernes ansigter. Det plejer man ikke at kunne i krimier.',
    til: 'indhold',
  },
  {
    emne: 'Må man bruge et bånd fra Hylde 37?',
    fra: 'Studerende, Aarhus',
    type: 'Spørgsmål',
    tekst: 'Jeg skriver speciale og har kun brug for ét bånd.',
    til: 'teknologi',
  },
];
export const musik = [
  ['Regn i lommen', 'Karla Brandt', 1],
  ['Cykelsti Blues', 'De Uforsikrede', 1],
  ['Lavvande', 'Doggerpigerne', 1],
  ['Midnight Ferry', 'The Cardigan Affair', 0],
  ['Rundkørsel for to', 'Birk & Benedikte', 1],
  ['Golden Gravel', 'Miles Harrow', 0],
  ['Sidste bus fra Skive', 'Nordlys', 1],
  ['Plastic Horizon', 'Vela Nova', 0],
  ['Skånsk sommer', 'Ebba Ystad', 1],
  ['Paper Lantern', 'Oak & Ember', 0],
  ['Smørklat', 'Kong Vinter', 1],
  ['Static Heart', 'Juno Parade', 0],
  ['Hvor blev du af, Leif', 'Danseorkestret Dynen', 1],
  ['Neon Tide', 'Coastline 9', 0],
].map(([titel, kunstner, dansk], i) => ({ id: 'm' + i, titel, kunstner, dansk: !!dansk }));
export const playlister = {
  stroem: ['m3', 'm0', 'm5', 'm7', 'm1', 'm9', 'm11', 'm4'],
  puls: ['m13', 'm2', 'm7', 'm10', 'm3', 'm8', 'm11', 'm6'],
};
export const fakturaer = [
  {
    fra: 'Samsø Kartoffelavl',
    tekst: 'Pausekartofler, første kvartal',
    beloeb: 4200,
    direktorat: 'produktion',
  },
  {
    fra: 'Nordsøens OB-service',
    tekst: 'Leje af kutter, 3 dage',
    beloeb: 186000,
    direktorat: 'produktion',
  },
  {
    fra: 'Mønsted Oste',
    tekst: 'Kompensation for havarti med varmeskade',
    beloeb: 12750,
    direktorat: 'teknologi',
  },
  {
    fra: 'Lysmanden ApS',
    tekst: 'Dagslys til dramaserie, én scene',
    beloeb: 74000,
    direktorat: 'indhold',
  },
];
export const arkiv = [
  [
    'Første tv-vejrudsigt',
    'Video',
    '1953-10-02',
    'Let skyet. Udsendelsen varer 40 sekunder, heraf 25 med en vært, der leder efter en pegepind.',
  ],
  [
    'Åbningen af hovedsædet på Samsø',
    'Video',
    '1959-05-01',
    'Statsministeren klipper en snor, som viser sig at være fortøjningen.',
  ],
  ['Den første Pausekartoffel', 'Billede', '1959-05-01', 'Sorten er Bintje. Fotografen er ukendt.'],
  [
    'Vejrloven vedtages',
    'Lyd',
    '1974-08-22',
    'Reportage fra Rigsdagen. Det regner på taget under hele indslaget.',
  ],
  ['Fundet af Hylde 37', 'Video', '1987-02-13', 'Arkivaren siger "det var mærkeligt" otte gange.'],
  [
    'Stormfloden på Dogger',
    'Lyd',
    '1998-11-30',
    'Direkte radio gennem natten. Studiet blev rømmet kl. 03.12.',
  ],
  [
    'Dogger bliver region',
    'Video',
    '2007-01-01',
    'Borgmesteren taler til kl. 11.20, hvor vandet kommer.',
  ],
  [
    'Tegningen på 14 meter',
    'Billede',
    '2024-03-07',
    "Det samlede kort over DPS' gamle it. Fotograferet fra en stige.",
  ],
].map(([titel, type, dato, om], i) => ({ id: 'a' + i, titel, type, dato, om }));

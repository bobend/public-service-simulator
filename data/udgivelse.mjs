// Deling, udgivelse, live og arkitekturvalg. Alt er opdigtet, og minutter er antagelser, der må udfordres.

// En udgave er historien formet til én flade. Den peger altid på den fælles kerne.
// min: arbejdsminutter med fælles kerne. ekstra: minutter oveni, når redaktionen selv skal kopiere og researche.
// auto: teksten hentes fra kernen og opdateres af sig selv ved en rettelse. brug: materialetyper, udgaven kan bruge.
export const udgavetyper = [
  {
    id: 'web',
    navn: 'Artikel',
    flade: 'web',
    hvor: 'dps.example og DPS Nyt',
    ejer: 'Centralredaktionen',
    system: 'forsiden',
    min: 25,
    ekstra: 20,
    auto: true,
    brug: ['foto', 'video'],
    form: 'Tekst med billede eller video',
  },
  {
    id: 'push',
    navn: 'Push',
    flade: 'web',
    hvor: 'DPS Nyt',
    ejer: 'Centralredaktionen',
    system: 'forsiden',
    min: 3,
    ekstra: 4,
    auto: true,
    brug: [],
    form: 'Højst 110 tegn',
  },
  {
    id: 'tv',
    navn: 'Tv-indslag',
    flade: 'tv',
    hvor: 'Kvart i Syv og DPS Se',
    ejer: 'Kvart i Syv',
    system: 'masten',
    min: 70,
    ekstra: 25,
    auto: false,
    brug: ['video'],
    form: 'Klippet indslag, 1.30 til 3 minutter',
  },
  {
    id: 'radio',
    navn: 'Radioindslag',
    flade: 'radio',
    hvor: 'DPS Ord, regionerne og DPS Lyt',
    ejer: 'Radioredaktionerne',
    system: 'masten',
    min: 30,
    ekstra: 20,
    auto: false,
    brug: ['lyd', 'video'],
    form: 'Speak og lydklip, 1 til 4 minutter',
  },
  {
    id: 'kort',
    navn: 'Kort lodret video',
    flade: 'some',
    hvor: 'Sociale medier og DPS Nyt',
    ejer: 'Digital redaktion',
    system: 'opslaget',
    min: 20,
    ekstra: 20,
    auto: false,
    brug: ['video'],
    form: 'Højst 60 sekunder, tekst på billedet',
  },
  {
    id: 'billeder',
    navn: 'Billedserie',
    flade: 'some',
    hvor: 'Sociale medier',
    ejer: 'Digital redaktion',
    system: 'opslaget',
    min: 10,
    ekstra: 15,
    auto: true,
    brug: ['foto'],
    form: 'Tre til fem kort med én oplysning på hvert',
  },
  {
    id: 'boern',
    navn: 'Børneudgave',
    flade: 'web',
    hvor: 'Halvstor og Kvart over Seks',
    ejer: 'Børneredaktionen',
    system: 'forsiden',
    min: 25,
    ekstra: 20,
    auto: false,
    brug: ['foto', 'video'],
    form: 'Hvad sker der, hvorfor, og hvad betyder det for dig?',
  },
];

// Kerner til udvalgte historier. {id} i teksterne erstattes af oplysningen i kernen.
// ret: flader, materialet må bruges på.
const alt = ['tv', 'radio', 'web', 'some'];
export const kerner = {
  h1: {
    vinkel: 'Pendlere på Samsø betaler for, at færgen er deres eneste vej til arbejde.',
    fakta: [
      ['pris', 'Stigning pr. billet', '12 kr.'],
      ['fra', 'Gælder fra', '1. april'],
      ['pendlere', 'Berørte pendlere', '640'],
    ],
    materiale: [
      {
        id: 'a',
        type: 'video',
        navn: 'Interview med pendler på dækket',
        ejer: 'DPS Midtjylland',
        ret: alt,
      },
      {
        id: 'b',
        type: 'video',
        navn: 'Luftbilleder af færgen',
        ejer: 'Rederiet',
        ret: ['tv', 'web'],
      },
      { id: 'c', type: 'lyd', navn: 'Rederiets direktør i telefon', ejer: 'DPS Ord', ret: alt },
      { id: 'd', type: 'foto', navn: 'Kø ved billetlugen', ejer: 'Bureaufoto', ret: ['tv', 'web'] },
      { id: 'e', type: 'foto', navn: 'Færgen i havn', ejer: 'DPS', ret: alt },
    ],
    tekst: {
      web: '{pendlere} pendlere får dyrere rejse. Fra {fra} stiger færgebilletten til Samsø med {pris} Rederiet peger på brændstof og flere sæder.',
      push: 'Færgen til Samsø bliver {pris} dyrere fra {fra}',
      tv: 'SPEAK: {pendlere} mennesker tager færgen på arbejde. Fra {fra} koster det {pris} mere hver gang. KLIP: Pendler på dækket.',
      radio:
        'VÆRT: Har du prøvet at cykle til Aarhus fra Samsø? Det har {pendlere} pendlere heller ikke. Billetten stiger med {pris}',
      kort: 'TEKST PÅ BILLEDET: +{pris} pr. tur. {pendlere} pendlere. Nul alternativer.',
      billeder:
        'KORT 1: Færgen stiger {pris} KORT 2: Det gælder fra {fra}. KORT 3: {pendlere} pendlere er berørt.',
      boern:
        'HVAD: Det bliver {pris} dyrere at sejle til Samsø. Det begynder {fra}. HVORFOR: Færgen bruger brændstof, og det er blevet dyrere. {pendlere} voksne sejler på arbejde og skal betale mere. DIG: Når noget bliver dyrere, må man vælge. Spørg en voksen, hvad de vælger fra.',
    },
    rettelse: ['pris', '9 kr.'],
  },
  h3: {
    vinkel: 'En bro uden vej viser, hvad der sker, når to budgetter ikke taler sammen.',
    fakta: [
      ['laengde', 'Broens længde', '40 meter'],
      ['pris', 'Pris', '31 mio. kr.'],
      ['aar', 'Besluttet i', '2011'],
    ],
    materiale: [
      {
        id: 'a',
        type: 'video',
        navn: 'Værten går over broen og tilbage',
        ejer: 'DPS Skåneland',
        ret: alt,
      },
      { id: 'b', type: 'lyd', navn: 'Ejeren af marken', ejer: 'DPS Skåneland', ret: alt },
      {
        id: 'c',
        type: 'foto',
        navn: 'Broen fra luften',
        ejer: 'Vejdirektoratet',
        ret: ['tv', 'web'],
      },
      { id: 'd', type: 'foto', navn: 'Skiltet "Udkørsel følger"', ejer: 'DPS', ret: alt },
    ],
    tekst: {
      web: 'Broen er {laengde} lang, har kostet {pris} og fører til en mark. Den blev besluttet i {aar} sammen med en vej, som siden er sparet væk.',
      push: 'Ny bro til {pris} fører til en mark',
      tv: 'SPEAK: Der er {laengde} til den anden side. Der er en mark. Projektet har kostet {pris}',
      radio:
        'REPORTAGE: Skridt på asfalt. Fuglesang. "Er vi der nu?" Broen blev besluttet i {aar}.',
      kort: 'TEKST PÅ BILLEDET: Vi gik over broen, ingen har bedt om. Den kostede {pris}',
      billeder: 'KORT 1: {laengde} bro. KORT 2: {pris} KORT 3: 0 veje.',
      boern:
        'HVAD: I Skåneland er der bygget en bro på {laengde}. Den ender på en mark. HVORFOR: Broen og vejen blev bestemt i {aar}. Siden blev der sparet, og vejen blev aldrig bygget. Broen kostede {pris} DIG: Prøv at tegne, hvad du synes, broen skulle føre til.',
    },
    rettelse: ['pris', '34 mio. kr.'],
  },
};

// Udgivelsesmodeller: hvordan hænger flow og on demand sammen for et program?
export const modeller = [
  {
    id: 'digital',
    navn: 'Digital først',
    kort: 'On demand før tv',
    om: 'Ligger i DPS Se syv dage før premieren på tv.',
    foer: 7,
    efter: 180,
  },
  {
    id: 'samtidig',
    navn: 'Samtidig',
    kort: 'On demand, når tv begynder',
    om: 'Kan ses on demand fra det øjeblik, udsendelsen begynder.',
    foer: 0,
    efter: 90,
  },
  {
    id: 'flow',
    navn: 'Afledt af flow',
    kort: 'Laves af udsendelsen',
    om: 'Udsendelsen optages, klippes efter mærkerne og lægges ud få minutter efter.',
    foer: 0,
    efter: 30,
  },
  {
    id: 'altid',
    navn: 'Altid tilgængelig',
    kort: 'Fast i kataloget',
    om: 'Ligger i kataloget uafhængigt af tv-planen.',
    foer: 60,
    efter: 365,
  },
  {
    id: 'kunflow',
    navn: 'Kun flow',
    kort: 'Ingen on demand',
    om: 'Vises kun på kanalen. Bruges, når rettighederne ikke dækker streaming.',
    foer: 0,
    efter: 0,
  },
];
export const programmodel = {
  kvart: 'flow',
  kvartoverseks: 'flow',
  morgenvagten: 'flow',
  nytkort: 'flow',
  doegnet: 'kunflow',
  syvpaastribe: 'flow',
  grundlag: 'flow',
  vejrforliget: 'flow',
  kartoffeldysten: 'samtidig',
  faerge: 'samtidig',
  hammeren: 'samtidig',
  haveskuret: 'altid',
  toldboden: 'altid',
  slusen: 'digital',
  saltvand: 'digital',
  thistlewood: 'samtidig',
  fjeldpolitiet: 'kunflow',
  gartenhaus: 'samtidig',
  fyr: 'digital',
  vaadvinter: 'altid',
  forliget: 'altid',
  mosen: 'altid',
  hylde37: 'digital',
  koncert: 'flow',
  traktor: 'altid',
  kartoffel: 'kunflow',
  udfyld: 'kunflow',
  pokalfinale: 'kunflow',
  stormflod: 'flow',
};

// Hvordan er et program produceret? Alt andet er en færdig fil.
export const live = [
  'kvart',
  'kvartoverseks',
  'morgenvagten',
  'nytkort',
  'doegnet',
  'syvpaastribe',
  'vejrforliget',
  'grundlag',
  'pokalfinale',
  'stormflod',
  'koncert',
];
export const ankre = ['kvart', 'syvpaastribe', 'slusen', 'nytkort', 'saltvand'];

export const ressourcer = [
  {
    id: 'ob1',
    navn: 'OB 1, stor vogn',
    type: 'billede',
    kan: '12 kameraer, 24 personer',
    pris: 210000,
  },
  {
    id: 'ob2',
    navn: 'OB 2, mellem',
    type: 'billede',
    kan: '6 kameraer, 12 personer',
    pris: 120000,
  },
  {
    id: 'kutter',
    navn: 'OB-kutteren',
    type: 'billede',
    kan: '4 kameraer, tåler salt',
    pris: 145000,
  },
  {
    id: 'rygsaek',
    navn: 'Rygsækhold',
    type: 'billede',
    kan: '1 kamera over mobilnet, klar på 20 minutter',
    pris: 9000,
  },
  { id: 'fiber', navn: 'Fast fiberlinje', type: 'signal', kan: 'Kendte spillesteder', pris: 6000 },
  { id: 'satellit', navn: 'Satellitvogn', type: 'signal', kan: 'Virker overalt', pris: 38000 },
  {
    id: 'mobil',
    navn: 'Samlet mobilnet',
    type: 'signal',
    kan: 'Billigt, sårbart ved mange tilskuere',
    pris: 2500,
  },
  {
    id: 'galleri',
    navn: 'Kontrolrum 2, Ballen',
    type: 'kontrol',
    kan: 'Fjernproduktion fra Samsø',
    pris: 24000,
  },
  {
    id: 'paastedet',
    navn: 'Kontrolrum i vognen',
    type: 'kontrol',
    kan: 'Kræver OB 1 eller OB 2',
    pris: 0,
  },
];
export const bookinger = [
  { res: 'ob1', dag: 0, til: 'Kartoffeldysten, optagelse' },
  { res: 'galleri', dag: 2, til: 'Prøve på valgaften' },
  { res: 'ob2', dag: 5, til: 'Service og nye dæk' },
];

// dag: dage fra i dag. start: minutter på døgnet. ret: hvad aftalen med arrangøren tillader
export const begivenheder = [
  {
    id: 'pokal',
    navn: 'Pokalfinalen i håndbold',
    sted: 'Viborg',
    region: 'midt',
    dag: 0,
    start: 1200,
    len: 90,
    prog: 'pokalfinale',
    traek: 25,
    type: 'Planlagt event',
    om: 'Kan ende i forlænget spilletid og straffekast.',
    standard: { tv: 'nu', radio: 'ord', stream: true, blog: true, some: true, efter: 'klip' },
    ret: { helt: false, klip: 'Højdepunkter på højst 3 minutter i 24 timer', some: true },
  },
  {
    id: 'storm',
    navn: 'Stormflod på vestkysten',
    sted: 'Thyborøn',
    region: 'nord',
    dag: 0,
    start: 1160,
    len: 40,
    prog: 'stormflod',
    traek: 60,
    type: 'Uvarslet',
    om: 'Myndighederne venter højvande i aften. Alt skal være klar inden for en time.',
    standard: { tv: 'nu', radio: 'l-nord', stream: true, blog: true, some: true, efter: 'helt' },
    ret: { helt: true, klip: 'Ingen begrænsning', some: true },
  },
  {
    id: 'lund',
    navn: 'Koncert i Lund Domkirke',
    sted: 'Lund',
    region: 'skaane',
    dag: 2,
    start: 1170,
    len: 120,
    prog: 'koncert',
    traek: 10,
    type: 'Planlagt event',
    om: 'DPS Symfonikerne og Koret. Ekstranummer er sandsynligt.',
    standard: { tv: 'lup', radio: 'klang', stream: true, blog: false, some: false, efter: 'helt' },
    ret: { helt: true, klip: 'Hele koncerten i 30 dage', some: false },
  },
  {
    id: 'valg',
    navn: 'Regionsvalg',
    sted: 'Alle regioner',
    region: 'hoved',
    dag: 5,
    start: 1200,
    len: 240,
    prog: 'doegnet',
    traek: 90,
    type: 'Planlagt event',
    om: 'Syv regionale studier, ét resultat, som altid mangler Dogger.',
    standard: { tv: 'et', radio: 'ord', stream: true, blog: true, some: true, efter: 'klip' },
    ret: { helt: true, klip: 'Ingen begrænsning', some: true },
  },
];

// Overtræk: hvad sker der med resten af aftenen, når live ikke slutter til tiden?
export const strategier = [
  {
    id: 'skub',
    navn: 'Skub alt',
    om: 'Alt efter liveudsendelsen begynder senere. Intet går tabt, men aftenen skrider.',
  },
  {
    id: 'anker',
    navn: 'Hold ankerpunkter',
    om: 'Faste programmer begynder til tiden. Det, der ligger imellem, forkortes eller udgår.',
  },
  {
    id: 'flyt',
    navn: 'Flyt live til DPS Nu',
    om: 'Kanalen følger planen. Liveudsendelsen fortsætter på DPS Nu og i DPS Se.',
  },
];

// Arkitekturvalg, som motoren faktisk opfører sig efter.
export const arkitekturvalg = [
  {
    id: 'indhold',
    navn: 'Indholdsmodel',
    spoergsmaal: 'Hvordan deler redaktionerne en historie?',
    maal: 'kerne',
    muligheder: [
      {
        id: 'kerne',
        navn: 'Fælles kerne',
        om: 'Alle udgaver peger på samme fakta. En rettelse når alle.',
      },
      {
        id: 'kopi',
        navn: 'Kopi til hver flade',
        om: 'Hver redaktion kopierer og arbejder videre selv. Ingen ved, hvem der har den gamle oplysning.',
      },
    ],
  },
  {
    id: 'integration',
    navn: 'Integration',
    spoergsmaal: 'Hvordan får systemer besked?',
    maal: 'haendelser',
    muligheder: [
      {
        id: 'haendelser',
        navn: 'Hændelser med kø',
        om: 'Besked med det samme. Venter i kø, hvis modtageren er nede.',
      },
      {
        id: 'direkte',
        navn: 'Direkte kald',
        om: 'Besked med det samme. Går tabt, hvis modtageren er nede.',
      },
      {
        id: 'batch',
        navn: 'Filer hver halve time',
        om: 'Alle ændringer samles og sendes hel og halv.',
      },
    ],
  },
  {
    id: 'ondemand',
    navn: 'On demand',
    spoergsmaal: 'Hvordan bliver en udsendelse til on demand?',
    maal: 'afledt',
    muligheder: [
      {
        id: 'afledt',
        navn: 'Automatisk fra flow',
        om: 'Mærker i udsendelsen styrer start, slut og klip. Klar efter 10 minutter.',
      },
      {
        id: 'manuel',
        navn: 'Manuel eksport',
        om: 'En redigerende klipper filen bagefter. Klar efter fire timer, og kun som helt program.',
      },
    ],
  },
  {
    id: 'plan',
    navn: 'Planlægning',
    spoergsmaal: 'Er der én plan eller to?',
    maal: 'faelles',
    muligheder: [
      {
        id: 'faelles',
        navn: 'Fælles plan',
        om: 'Ændringer i flow slår igennem i guide og on demand.',
      },
      {
        id: 'adskilt',
        navn: 'Særskilt digital plan',
        om: 'Guide og on demand vedligeholdes for sig. Sene ændringer opdages af seerne.',
      },
    ],
  },
];

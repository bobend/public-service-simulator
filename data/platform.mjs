// Tilgængelighed, sendekæde, CDN, transkodning, LoRa-net, nødsendeplaner og medieanalyse.
// Alt er opdigtet. Tal er antagelser, der må udfordres, medmindre dokumentationen nævner en kilde.

// --- Tilgængelighed ------------------------------------------------------------------------
// maal: DPS' eget mål for andel af sendetiden kl. 17-24 på tv
export const tjenester = [
  {
    id: 'tekst',
    navn: 'Undertekster',
    kort: 'T',
    om: 'Dansk tekst til døve, hørehæmmede og alle, der ser med i et tog.',
    maal: 100,
    frist: 60,
  },
  {
    id: 'syn',
    navn: 'Synstolkning',
    kort: 'S',
    om: 'En stemme beskriver det, der kun kan ses. Vælges som ekstra lydspor.',
    maal: 35,
    frist: 240,
  },
  {
    id: 'tegn',
    navn: 'Tegnsprog',
    kort: 'TS',
    om: 'Tolk på dansk tegnsprog som valgfrit billede eller på en særskilt udgave.',
    maal: 25,
    frist: 120,
  },
  {
    id: 'opl',
    navn: 'Oplæste undertekster',
    kort: 'O',
    om: 'Undertekster til fremmed tale læses op af en syntetisk stemme.',
    maal: 100,
    frist: 10,
  },
];
// Klar fra begyndelsen. Undertekster styres af programmet selv, og oplæsning er kun relevant ved tale på et andet sprog.
export const harSyn = ['toldboden', 'mosen', 'vaadvinter'];
export const harTegn = ['kvartoverseks', 'syvpaastribe', 'forliget'];
export const fremmedTale = ['thistlewood', 'fjeldpolitiet', 'gartenhaus', 'fyr', 'syvpaastribe'];
// Uddrag til afspilleren. sagt: det, man hører. tekst: underteksten. syn: synstolkning, der ligger i pausen før replikken.
export const uddrag = {
  thistlewood: {
    sprog: 'engelsk',
    linjer: [
      {
        syn: 'Regn på en kirkegård. Inspektøren løfter en våd salmebog.',
        sagt: 'The vicar was seen at the ferry.',
        tekst: 'Præsten blev set ved færgen.',
      },
      {
        syn: 'Betjenten kigger på sit ur. Det er gået i stå.',
        sagt: 'He is always seen at the ferry.',
        tekst: 'Han bliver altid set ved færgen.',
      },
      {
        syn: 'I baggrunden lister en præst væk.',
        sagt: 'Then we have a pattern.',
        tekst: 'Så har vi et mønster.',
      },
    ],
  },
  toldboden: {
    sprog: 'dansk',
    linjer: [
      {
        syn: 'Helsingør, 1912. En kvinde skjuler en kaffesæk under sit skørt.',
        sagt: 'Har De noget at fortolde?',
        tekst: '- Har De noget at fortolde?',
      },
      {
        syn: 'Hun smiler. En bønne triller hen over gulvet.',
        sagt: 'Kun min utålmodighed.',
        tekst: '- Kun min utålmodighed.',
      },
      {
        syn: 'Tolderen sætter foden på bønnen.',
        sagt: 'Den er toldfri.',
        tekst: '- Den er toldfri.',
      },
    ],
  },
  kvart: {
    sprog: 'dansk',
    linjer: [
      {
        syn: '',
        sagt: 'Godaften. Færgebilletten til Samsø stiger igen.',
        tekst: 'Godaften. Færgebilletten til Samsø stiger igen.',
      },
      {
        syn: 'Grafik: 12 kroner fra 1. april.',
        sagt: 'Det kan mærkes hos de pendlere, der sejler hver dag.',
        tekst: 'Det kan mærkes hos de pendlere, der sejler hver dag.',
      },
      {
        syn: '',
        sagt: 'Og i Rigsdagen forhandles der om skyerne.',
        tekst: 'Og i Rigsdagen forhandles der om skyerne.',
      },
    ],
  },
};
// forsinkelse i sekunder fra tale til tekst, fejl i procent af ordene. Antagelser.
export const livetekst = [
  {
    id: 'manus',
    navn: 'Manuskript fra Pulten',
    forsink: 0.5,
    fejl: 0.5,
    om: 'Teksten til oplæsning findes i forvejen. Virker kun, når værten følger manus.',
  },
  {
    id: 'gentale',
    navn: 'Gentaler med talegenkendelse',
    forsink: 5,
    fejl: 2,
    om: 'En undertekster gentager det sagte tydeligt og retter undervejs.',
  },
  {
    id: 'auto',
    navn: 'Automatisk med redaktør',
    forsink: 3,
    fejl: 6,
    om: 'Bisidderen skriver, og en redaktør retter det vigtigste.',
  },
  {
    id: 'kun',
    navn: 'Kun automatisk',
    forsink: 2,
    fejl: 9,
    om: 'Nødløsning, når ingen er på vagt. Skal mærkes på skærmen.',
  },
];

// --- Sendekæden ------------------------------------------------------------------------------
export const kaede = [
  {
    id: 'studie',
    navn: 'Studie og OB',
    a: 'Ballen',
    b: 'Aarhus',
    ms: 40,
    om: 'Kameraer, lyd og signaler udefra.',
  },
  {
    id: 'kontrol',
    navn: 'Kontrolrum',
    a: 'Kontrolrum 1',
    b: 'Kontrolrum 2',
    ms: 120,
    om: 'Billedet klippes, og grafikken lægges på.',
  },
  {
    id: 'cont',
    navn: 'Continuity',
    a: 'DC Kalk',
    b: 'DC Klint',
    ms: 200,
    om: 'Kanalens samlepunkt: programmer, trailere, speak, logo og tilgængelighed.',
  },
  {
    id: 'kod',
    navn: 'Kodning',
    a: 'DC Kalk',
    b: 'DC Klint',
    ms: 0,
    om: 'Signalet komprimeres til antenne, radio og net.',
  },
  {
    id: 'net',
    navn: 'Transport',
    a: 'Fiber nord',
    b: 'Fiber syd',
    ms: 60,
    om: 'To adskilte veje til sendere og til streaming.',
  },
];
export const leveringer = [
  {
    id: 'antenne',
    navn: 'Antenne-tv',
    led: [
      ['Kodning', 1500],
      ['Samling og sender', 700],
      ['Modtager', 900],
    ],
  },
  {
    id: 'dab',
    navn: 'DAB+',
    led: [
      ['Kodning', 500],
      ['Samling og sender', 1200],
      ['Modtager', 700],
    ],
  },
  {
    id: 'lav',
    navn: 'DPS Se, lav forsinkelse',
    led: [
      ['Kodning', 1000],
      ['Pakning i korte stykker', 600],
      ['CDN', 300],
      ['Buffer hos seeren', 2700],
    ],
  },
  {
    id: 'std',
    navn: 'DPS Se, almindelig',
    led: [
      ['Kodning', 1500],
      ['Pakning', 4000],
      ['CDN', 500],
      ['Buffer hos seeren', 16000],
    ],
  },
];
export const pauseelementer = [
  { navn: 'Trailer: Saltvand', sek: 30 },
  { navn: 'Trailer: Vejrforliget', sek: 20 },
  { navn: 'Trailer: Mosen indefra', sek: 45 },
  { navn: 'Hør mere i DPS Lyt', sek: 15 },
  { navn: 'Trailer: Syv på stribe', sek: 25 },
  { navn: 'Trailer: Natkartoflen', sek: 60 },
  { navn: 'Kortfilm: En færge vender', sek: 90 },
];

// --- Medie-CDN ----------------------------------------------------------------------------------
// tbit: antaget kapacitet i Danmark
export const cdn = [
  { id: 'a', navn: 'Net A', tbit: 4, om: 'International leverandør' },
  { id: 'b', navn: 'Net B', tbit: 3.5, om: 'Nordisk leverandør' },
  { id: 'c', navn: 'Net C', tbit: 1.5, om: 'Reserve med lille kontrakt' },
  { id: 'd', navn: 'Nærlageret', tbit: 2, om: "DPS' egne servere hos bredbåndsselskaberne" },
];
export const situationer = [
  ['nat', 'Nat med Natkartoflen', 38000],
  ['aften', 'Normal aften', 180000],
  ['kvart', 'Kvart i Syv på en stor nyhedsdag', 620000],
  ['ferie', 'Vejrforlig i en ferieuge', 1400000],
];

// --- Transkodning --------------------------------------------------------------------------------
// arbejde: nodeminutter pr. minut indhold for hele stigen. mbit: snit pr. seer. andel: seere, hvis udstyr kan bruge formatet
export const codecs = [
  {
    id: 'h264',
    navn: 'H.264',
    arbejde: 1,
    mbit: 5,
    lager: 16,
    andel: 1,
    om: 'Kan afspilles af næsten alt. Er altid med.',
  },
  {
    id: 'hevc',
    navn: 'HEVC',
    arbejde: 3,
    mbit: 3.4,
    lager: 10,
    andel: 0.6,
    om: 'Nyere tv og telefoner.',
  },
  {
    id: 'av1',
    navn: 'AV1',
    arbejde: 8,
    mbit: 2.7,
    lager: 8,
    andel: 0.3,
    om: 'Mindst data, mest regnearbejde.',
  },
];
export const stige = [
  ['2160p', 14],
  ['1080p', 6],
  ['720p', 3.2],
  ['540p', 1.8],
  ['360p', 0.8],
  ['234p', 0.3],
];
export const transjobs = [
  { id: 'arkiv', navn: "Arkivbånd fra 1980'erne", min: 3000, prio: 4, frist: 10080 },
  { id: 'saltvand', navn: 'Saltvand, afsnit 1', min: 55, prio: 3, frist: 720 },
  { id: 'rushes', navn: 'Arbejdskopier fra Dogger', min: 240, prio: 2, frist: 120 },
  { id: 'kvart', navn: 'Kvart i Syv, hele udsendelsen', min: 35, prio: 1, frist: 15 },
  { id: 'klip', navn: 'Nyhedsklip om færgen', min: 3, prio: 0, frist: 5 },
];

// --- Bavnen: LoRa-net til beredskab ------------------------------------------------------------------
// gw: planlagte basestationer. mod: modtagere i drift ved fuld udbygning. x, y: placering på skitsen
export const bavn = [
  { region: 'nord', gw: 52, mod: 2100, x: 118, y: 40, trin: 2 },
  { region: 'midt', gw: 84, mod: 3900, x: 96, y: 108, trin: 2 },
  { region: 'syd', gw: 78, mod: 3500, x: 106, y: 178, trin: 2 },
  { region: 'sjael', gw: 56, mod: 2600, x: 206, y: 188, trin: 2 },
  { region: 'hoved', gw: 40, mod: 4100, x: 238, y: 128, trin: 2 },
  { region: 'skaane', gw: 118, mod: 4700, x: 316, y: 140, trin: 3 },
  { region: 'dogger', gw: 6, mod: 310, x: 22, y: 112, trin: 1 },
];
export const modtagere = [
  {
    navn: 'Bavneboks i hjemmet',
    om: 'Lys, lyd, vibration og stor tekst. Til borgere, der ikke får varsler på telefonen.',
    klasse: 'B, batteri',
  },
  {
    navn: 'Tavle på offentligt sted',
    om: 'Havne, plejehjem, skoler og færgelejer.',
    klasse: 'C, strøm og reservebatteri',
  },
  {
    navn: 'Sirenestyring',
    om: 'Kun som reservevej. Den ordinære styring er myndighedernes.',
    klasse: 'C, strøm og reservebatteri',
  },
  {
    navn: 'Redaktionsmodtager',
    om: 'Syv redaktioner og Sendeafviklingen kan se, at beskeden er sendt.',
    klasse: 'C, strøm og reservebatteri',
  },
];
// max: største nyttelast i byte for EU868 ved båndbredde 125 kHz
export const spredning = [
  { sf: 12, max: 51 },
  { sf: 11, max: 51 },
  { sf: 10, max: 51 },
  { sf: 9, max: 115 },
  { sf: 8, max: 222 },
  { sf: 7, max: 222 },
];
export const beskedfelter = [
  ['Version og type', 1],
  ['Beskedens nummer', 2],
  ['Hændelseskode', 1],
  ['Alvor og handling', 1],
  ['Regioner', 1],
  ['Område, midtpunkt og radius', 7],
  ['Tidspunkt', 4],
  ['Gyldig i minutter', 2],
  ['Løbenummer mod gentagelse', 4],
  ['Reserveret', 1],
];

// --- Nødsendeplaner ------------------------------------------------------------------------------------
// samler: alle kanaler viser samme nødudsendelse. trin: [minut, hvem, hvad]
const time = [
  ['Hel', 'Nyt om hændelsen med tegnsprog og undertekster'],
  ['10 over', 'Myndighederne: Det skal du gøre'],
  ['20 over', 'Regionerne på skift'],
  ['Halv', 'Gentagelse, læst langsomt og på let dansk'],
  ['40 over', 'Spørgsmål fra lyttere og seere'],
  ['10 i', 'Resumé på engelsk og skånsk'],
];
export const noedplaner = [
  {
    id: 'n1',
    navn: 'Studierne på Samsø kan ikke bruges',
    udloeser: 'Brand, røg eller evakuering i Ballen',
    sender: 'Aarhus overtager nyheder. Radio sendes fra Malmø.',
    samler: false,
    maal: 10,
    trin: [
      [0, 'Vagthavende', 'Skift DPS Ét til fil eller Pausekartoffel'],
      [2, 'Vagthavende', 'Ring til Aarhus og bekræft kontrolrum 2'],
      [5, 'Teknik', 'Flyt køreplan og grafik til kontrolrum 2'],
      [10, 'Redaktionschef', 'Vært i Aarhus går i luften'],
    ],
    time: null,
  },
  {
    id: 'n2',
    navn: 'Et datacenter er væk',
    udloeser: 'DC Kalk eller DC Klint svarer ikke',
    sender: 'Det andet datacenter afvikler alle 15 kanaler',
    samler: false,
    maal: 1,
    trin: [
      [0, 'Automatik', 'Masten skifter til det andet datacenter'],
      [1, 'Vagthavende', 'Kontrollér billede, lyd, undertekster og logo på alle kanaler'],
      [10, 'Teknik', 'Stop alle ændringer i det datacenter, der er tilbage'],
      [30, 'Beredskab', 'Vurdér nødplan N4, hvis det andet også er truet'],
    ],
    time: null,
  },
  {
    id: 'n3',
    navn: 'Internet og cloud er væk',
    udloeser: 'Web, apps og streaming kan ikke nås',
    sender: 'Antenne-tv, DAB+ og FM fortsætter fra egne datacentre',
    samler: false,
    maal: 5,
    trin: [
      [0, 'Vagthavende', 'Fortæl på skærmen, at web og apps er nede'],
      [3, 'Redaktionschef', 'Flyt alle vigtige oplysninger til radio og tv'],
      [5, 'Teknik', 'Slå den lette nødforside til, så den er klar, når nettet vender tilbage'],
      [30, 'Publikumskontakt', 'Bemand telefonerne'],
    ],
    time: null,
  },
  {
    id: 'n4',
    navn: 'Landsdækkende strømudfald',
    udloeser: 'Strømmen er væk i flere regioner i mere end 15 minutter',
    sender: 'Én fælles nødkanal på tv og radio. Radio har førsteret til strøm.',
    samler: true,
    maal: 15,
    trin: [
      [0, 'Vagthavende', 'Saml alle kanaler i én nødudsendelse'],
      [5, 'Teknik', 'Sluk alt andet end sendekæde, ét studie og Bavnen'],
      [10, 'Beredskab', 'Aftal opdateringer med myndighederne'],
      [15, 'Redaktionschef', 'Begynd den faste nødtime'],
    ],
    time,
  },
  {
    id: 'n5',
    navn: 'Cyberangreb på sendezonen',
    udloeser: 'Uvedkommende har eller kan have adgang til Masten',
    sender: 'Isoleret nødstudie med eget udstyr og aftalte lydfiler',
    samler: true,
    maal: 20,
    trin: [
      [0, 'Vagthavende', 'Afbryd forbindelsen mellem Masten og resten af huset'],
      [5, 'Cybersikkerhed', 'Bekræft, at nødstudiet aldrig har været på nettet'],
      [10, 'To godkendere', 'Lås op for nødstudiet sammen'],
      [20, 'Redaktionschef', 'Send fra nødstudiet, og fortæl åbent hvorfor'],
    ],
    time,
  },
  {
    id: 'n6',
    navn: 'Dogger under vand uden for tiden',
    udloeser: 'Vandet når studiet, mens Radio Dogger sender',
    sender: 'Radio Hede sender for Dogger. Bavnen og OB-kutteren er reserve.',
    samler: false,
    maal: 3,
    trin: [
      [0, 'Automatik', 'Vandføleren skifter til Radio Hede'],
      [3, 'Vagthavende', 'Læs farvandsudsigt og evakueringsråd op'],
      [10, 'OB-kutteren', 'Melder position og modtager lytteropkald'],
      [240, 'Teknik', 'Sæt bundproppen i'],
    ],
    time: null,
  },
];

// --- Medieanalyse --------------------------------------------------------------------------------------
export const analyselag = [
  ['tale', 'Tale og talere'],
  ['billede', 'Hvad ses'],
  ['lyd', 'Lyde og musik'],
  ['skilt', 'Tekst i billedet'],
];
// linje: [fra, til, tekst, sikkerhed i procent, rettelse, taler]
export const klip = [
  {
    id: 'faergen',
    titel: 'Interview med pendler på dækket',
    art: 'Råmateriale',
    kilde: 'DPS Midtjylland',
    sek: 96,
    historie: 'h1',
    scene: 'faerge',
    status: 'ok',
    lag: {
      tale: [
        [
          4,
          14,
          'Jeg har sejlet hver dag i elleve år. Kaffen er blevet bedre, men billetten er blevet dyrere.',
          97,
          '',
          'Pendler',
        ],
        [18, 24, 'Hvad betyder tolv kroner mere for dig?', 98, '', 'Reporter'],
        [
          25,
          38,
          'Det er to hundrede kroner om måneden. Det svarer til en sulten.',
          61,
          'Det er to hundrede kroner om måneden. Det svarer til en sulten hund.',
          'Pendler',
        ],
        [44, 58, 'Alternativet er at svømme, og det tager for længe.', 94, '', 'Pendler'],
      ],
      billede: [
        [0, 16, 'Kvinde i gul regnjakke ved rælingen', 92],
        [16, 40, 'Halvnært billede, hav i baggrunden', 95],
        [40, 60, 'Måge lander på mikrofonen', 88],
        [60, 96, 'Totalbillede af færge ved Ballen havn', 90],
      ],
      lyd: [
        [0, 96, 'Motorstøj', 93],
        [41, 44, 'Mågeskrig', 96],
        [70, 78, 'Panfløjte fra højttaler', 72],
      ],
      skilt: [
        [60, 80, 'BALLEN HAVN', 97],
        [62, 70, 'M/F SENDEFLADEN', 89],
      ],
    },
  },
  {
    id: 'saltvand',
    titel: 'Saltvand, afsnit 1, scene 4',
    art: 'Færdigt program',
    kilde: 'DPS Drama',
    sek: 80,
    historie: null,
    prog: 'saltvand',
    scene: 'skib',
    status: 'ok',
    lag: {
      tale: [
        [6, 9, 'Flyt sofaen, det er flod!', 95, '', 'Mor'],
        [22, 26, 'Hun er våd i dag, havet.', 48, 'Hun er vred i dag, havet.', 'Fisker'],
        [51, 54, 'Der er en sæl i køkkenet.', 93, '', 'Barn'],
      ],
      billede: [
        [0, 6, 'Vand løber ind under en dør', 91],
        [9, 21, 'Familien bærer en sofa op ad en trappe', 94],
        [27, 50, 'Fisker ser ud ad et vindue. Ingen replikker', 87],
        [54, 80, 'En sæl kigger ind i et åbent køleskab', 96],
      ],
      lyd: [
        [0, 80, 'Bølger og vind', 95],
        [27, 49, 'Underlægningsmusik, strygere', 91],
      ],
      skilt: [[54, 60, 'HUSK MÆLK', 84]],
    },
  },
  {
    id: 'storm98',
    titel: 'Stormfloden på Dogger, 1998',
    art: 'Arkiv',
    kilde: 'Radio Dogger',
    sek: 120,
    historie: null,
    scene: 'boelge',
    status: 'ok',
    lag: {
      tale: [
        [5, 20, 'Klokken er tolv minutter over tre, og vi forlader studiet nu.', 82, '', 'Vært'],
        [31, 44, 'Vi sender fra kutteren, så længe batteriet holder.', 79, '', 'Vært'],
        [80, 96, 'Alle fra Nordgade er talt og er i sikkerhed.', 86, '', 'Beredskabsleder'],
      ],
      billede: [],
      lyd: [
        [0, 30, 'Kraftig vind', 97],
        [44, 70, 'Skibsmotor', 90],
        [98, 120, 'Stilhed på linjen', 99],
      ],
      skilt: [],
    },
  },
  {
    id: 'anonym',
    titel: 'Samtale med anonym kilde',
    art: 'Råmateriale',
    kilde: 'Undersøgende redaktion',
    sek: 1840,
    historie: null,
    scene: 'nat',
    status: 'spaerret',
    grund:
      'Kildebeskyttelse. Materialet ligger i kildezonen, som Bisidderen ikke har adgang til. Redaktionen kan transskribere på en maskine uden netforbindelse.',
  },
  {
    id: 'hylde12',
    titel: 'Bånd 12 fra Hylde 37',
    art: 'Arkiv',
    kilde: 'Ukendt',
    sek: 2400,
    historie: null,
    scene: 'arkiv',
    status: 'spaerret',
    grund:
      'Rettighederne er ukendte. Materialet må bevares, men ikke analyseres, før de er afklaret.',
  },
];
export const processer = [
  {
    id: 'tekster',
    navn: 'Undertekster til færdigt program',
    ind: 'Færdigt program',
    trin: ['Tale til tekst', 'Hvem taler?', 'Opdeling i læsbare linjer', 'Lydeffekter'],
    menneske: 'Undertekster retter og godkender',
    ud: 'Tolken',
    sted: 'Eget datacenter',
    tid: 'Minutter',
  },
  {
    id: 'live',
    navn: 'Undertekster til live',
    ind: 'Livesignal',
    trin: ['Tale til tekst med ordbog fra Pulten', 'Tegnsætning'],
    menneske: 'Redaktør retter undervejs',
    ud: 'Masten',
    sted: 'Eget datacenter',
    tid: 'Sekunder',
  },
  {
    id: 'raa',
    navn: 'Find rundt i råmateriale',
    ind: 'Optagelser fra marken',
    trin: ['Tale til tekst', 'Sceneskift', 'Hvad ses', 'Lyde', 'Tekst i billedet'],
    menneske: 'Journalist kontrollerer citater mod lyden',
    ud: 'Pulten og Magasinet',
    sted: 'Eget datacenter',
    tid: 'Minutter',
  },
  {
    id: 'synstolk',
    navn: 'Udkast til synstolkning',
    ind: 'Billedlåst program',
    trin: ['Find pauser i talen', 'Beskriv handling', 'Forkort til pausen'],
    menneske: 'Synstolk skriver om og indtaler',
    ud: 'Tolken',
    sted: 'Eget datacenter',
    tid: 'Timer',
  },
  {
    id: 'kapitler',
    navn: 'Kapitler, klip og forslag til some',
    ind: 'Færdig udsendelse',
    trin: ['Emneskift', 'Tale til tekst', 'Forslag til udsnit i lodret format'],
    menneske: 'Digital redaktion vælger',
    ud: 'Strømmen og Opslaget',
    sted: 'Cloud i EU',
    tid: 'Minutter',
  },
  {
    id: 'arkiv',
    navn: 'Berig arkivet',
    ind: 'Ældre bånd med kendte rettigheder',
    trin: ['Tale til tekst', 'Hvad ses', 'Musik', 'Sammenlign med andre optagelser'],
    menneske: 'Arkivar godkender emneord i stikprøver',
    ud: 'Magasinet',
    sted: 'Eget datacenter, om natten',
    tid: 'Uger',
  },
  {
    id: 'verif',
    navn: 'Kontrol af indsendt materiale',
    ind: 'Video og billeder fra publikum',
    trin: [
      'Oprindelsesmærke',
      'Sted ud fra skilte og landskab',
      'Tegn på redigering',
      'Søg efter tidligere brug',
    ],
    menneske: 'Verificering og data afgør altid',
    ud: 'Kilden',
    sted: 'Eget datacenter',
    tid: 'Minutter',
  },
];

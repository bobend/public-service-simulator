// Logo, kanalmærker, farver og on air-elementer. Bruges af simulatoren, designmanualen og filerne i design/logo.
// Alle former er bygget af halvcirkler. Ret en form her, og den ændres alle steder.
export const logo = {
  bredde: 236,
  hoejde: 120,
  dele: [
    ['d', 'M0 0H18A60 60 0 0 1 18 120H0Z'],
    ['p', 'M86 0H114A38 38 0 0 1 114 76V120H86Z'],
    ['s1', 'M236 0V56H190A28 28 0 0 1 190 0Z'],
    ['s2', 'M160 64H206A28 28 0 0 1 206 120H160Z'],
  ],
};
const cirkel = (x, y, r) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const pille = (x, y, b, h) =>
  `M${x} ${y + b / 2}a${b / 2} ${b / 2} 0 0 1 ${b} 0v${h - b}a${b / 2} ${b / 2} 0 0 1 ${-b} 0Z`;
// 120 x 120
export const maerker = {
  et: {
    navn: 'DPS Ét',
    form: 'M31 0A60 60 0 0 1 31 120Z',
    ide: 'Én halvcirkel. Hovedkanalen skal ikke forklare sig.',
  },
  nu: {
    navn: 'DPS Nu',
    form: 'M8 8A52 52 0 0 1 8 112ZM62 8A52 52 0 0 1 62 112Z',
    ide: 'To halvcirkler på vej fremad.',
  },
  lup: {
    navn: 'DPS Lup',
    form: 'M56 4A56 56 0 0 0 56 116ZM64 4A56 56 0 0 1 64 116Z',
    ide: 'En hel cirkel, set som to sider af samme sag.',
  },
  pjat: {
    navn: 'DPS Pjat',
    form: cirkel(34, 32, 15) + cirkel(86, 32, 15) + 'M8 58H112A52 52 0 0 1 8 58Z',
    ide: 'Halvcirklen vender flad side op og bliver til et grin.',
  },
  halvstor: {
    navn: 'Halvstor',
    form: 'M4 56A56 56 0 0 1 116 56ZM4 64H28A32 32 0 0 0 92 64H116A56 56 0 0 1 4 64Z',
    ide: 'Halvt fyldt og på vej.',
  },
  ord: {
    navn: 'DPS Ord',
    form: 'M60 4A56 56 0 0 1 60 116H4V60A56 56 0 0 1 60 4Z',
    ide: 'En taleboble med ét skarpt hjørne.',
  },
  stroem: {
    navn: 'DPS Strøm',
    form: 'M2 57A29 29 0 0 1 60 57ZM60 63A29 29 0 0 0 118 63Z',
    ide: 'To halvcirkler, der bølger.',
  },
  puls: {
    navn: 'DPS Puls',
    form: pille(8, 42, 28, 36) + pille(46, 6, 28, 108) + pille(84, 26, 28, 68),
    ide: 'Tre slag. Det midterste er højest.',
  },
  klang: {
    navn: 'DPS Klang',
    form: 'M4 92A56 56 0 0 1 116 92H92A32 32 0 0 0 28 92ZM40 92A20 20 0 0 1 80 92Z',
    ide: 'Lyd, der breder sig fra en scene.',
  },
  lokal: {
    navn: 'DPS Lokal',
    form: 'M4 66A56 56 0 0 1 116 66ZM4 74H116V102H4Z',
    ide: 'Sol over en horisont. På Dogger er det vand.',
  },
};
// brug: hvad farven er til. Første farve er baggrund, anden er tekst på den.
export const farver = [
  { navn: 'Rødgrød', hex: '#8e1230', paa: '#fff6e8', brug: 'Logo, DPS Ét og hovedflader' },
  { navn: 'Fløde', hex: '#fff6e8', paa: '#8e1230', brug: 'Logo på mørkt, skilte og overgange' },
  { navn: 'Solbær', hex: '#2a0d14', paa: '#fff6e8', brug: 'Tekst og skilte over billeder' },
  {
    navn: 'Varselsgul',
    hex: '#ffd23f',
    paa: '#1d1013',
    brug: 'Små markeringer. En hel gul flade er kun til beredskab',
  },
];
export const typografi = [
  {
    navn: 'Familjen Grotesk',
    brug: 'Overskrifter, titler og tal på skærmen',
    regel: 'Fed. Mindst 44 punkt på tv i 1080 linjer.',
  },
  {
    navn: 'Instrument Sans',
    brug: 'Brødtekst, navneskilte og undertekster',
    regel: 'Mindst 32 punkt på tv i 1080 linjer.',
  },
];
export const elementer = [
  {
    id: 'kending',
    navn: 'Kanalkending',
    tid: '5 til 10 sekunder',
    om: 'De fire dele af logoet falder på plads. Derefter vises kanalens mærke.',
    regel: 'Sendes altid lige før et program, aldrig midt i det.',
  },
  {
    id: 'overgang',
    navn: 'Overgang',
    tid: 'Halvandet sekund',
    om: 'Fløde hældes hen over billedet og åbner til det næste.',
    regel: 'Bruges mellem programmer. Mellem indslag bruges et almindeligt klip.',
  },
  {
    id: 'navneskilt',
    navn: 'Navneskilt',
    tid: '4 sekunder',
    om: 'Navn og titel på en person. Halvcirklen bagest har kanalens farve.',
    regel: 'Højst to linjer. Vises første gang, en person taler.',
  },
  {
    id: 'naeste',
    navn: 'Om lidt',
    tid: '8 sekunder',
    om: 'De næste tre programmer og de tilgængelighedstjenester, de har.',
    regel: 'Tiderne hentes fra Tavlen. Ingen skriver dem i hånden.',
  },
  {
    id: 'tekst',
    navn: 'Undertekster',
    tid: 'Følger talen',
    om: 'Teksten har sit eget felt nederst, som ingen anden grafik må bruge.',
    regel: 'Navneskiltet flytter op, når undertekster er slået til.',
  },
  {
    id: 'varsel',
    navn: 'Varsling',
    tid: 'Til faren er drevet over',
    om: 'Hele billedet bliver gult. Der er ingen animation og ingen kanalfarve.',
    regel: 'Må aldrig bruges i sketches, trailere eller drama.',
  },
];
export const regler = [
  [
    'Hold afstand',
    'Rundt om logoet er der mindst en halv P-stamme fri plads, altså 14 af logoets 120 enheder.',
  ],
  ['Hold størrelsen', 'Logoet er mindst 16 pixel højt på web og 48 linjer højt på tv.'],
  [
    'Hold ro',
    'Bevægelse varer højst to sekunder og stopper helt. Er bevægelse slået fra på enheden, vises slutbilledet med det samme.',
  ],
  [
    'Hold kontrasten',
    'Tekst skal have en kontrast på mindst 4,5 til 1 mod sin baggrund. Over billeder står den altid på et skilt.',
  ],
  ['Hold inden for rammen', 'Tekst og logo ligger mindst 5 procent fra billedets kant.'],
  [
    'Hold øje med tolken',
    'Nederste højre fjerdedel er reserveret, når tegnsprogstolken er på skærmen.',
  ],
];

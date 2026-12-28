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

// Bevægelse. Hver del af et mærke har sin egen vej ind og ender altid i hvile.
//   o: omdrejningspunkt. vent og tid: millisekunder. k: [procent, transform]. Slutbilledet skrives ikke.
//   klip: [x, y, bredde, højde], hvis delen kun må ses i et udsnit.
// tools/bevaegelse.mjs laver CSS til simulatoren og animerede SVG-filer af det samme.
const ind = (o, vent, tid, ...k) => ({ o, vent, tid, k });

logo.bevaegelse = [
  ind([0, 60], 0, 600, [0, 'scaleX(0)'], [65, 'scaleX(1.06)']),
  ind(
    [86, 120],
    180,
    650,
    [0, 'translateY(-150px)'],
    [60, 'translateY(0) scaleY(.93)'],
    [80, 'scaleY(1.02)']
  ),
  ind([190, 28], 420, 600, [0, 'translateX(110px)'], [70, 'translateX(-5px)']),
  ind([206, 92], 540, 600, [0, 'translateX(-110px)'], [70, 'translateX(5px)']),
];

// 120 x 120
const maerke = (navn, ide, bevaeger, dele) => ({
  navn,
  ide,
  bevaeger,
  dele: dele.map(([d, bev]) => ({ d, ...bev })),
  form: dele.map(x => x[0]).join(''),
});
export const maerker = {
  et: maerke(
    'DPS Ét',
    'Én halvcirkel. Hovedkanalen skal ikke forklare sig.',
    'Folder sig ud fra sin lige kant, som et tæppe, der går op.',
    [
      [
        'M31 0A60 60 0 0 1 31 120Z',
        ind([31, 60], 0, 900, [0, 'scaleX(0)'], [55, 'scaleX(1.12)'], [78, 'scaleX(.97)']),
      ],
    ]
  ),
  nu: maerke(
    'DPS Nu',
    'To halvcirkler på vej fremad.',
    'Kører ind fra venstre og bremser hårdt, den ene efter den anden.',
    [
      [
        'M8 8A52 52 0 0 1 8 112Z',
        ind(
          [8, 112],
          160,
          620,
          [0, 'translateX(-130px)'],
          [62, 'translateX(7px) skewX(-7deg)'],
          [84, 'translateX(-1px) skewX(2deg)']
        ),
      ],
      [
        'M62 8A52 52 0 0 1 62 112Z',
        ind(
          [62, 112],
          0,
          620,
          [0, 'translateX(-190px)'],
          [62, 'translateX(7px) skewX(-7deg)'],
          [84, 'translateX(-1px) skewX(2deg)']
        ),
      ],
    ]
  ),
  lup: maerke(
    'DPS Lup',
    'En hel cirkel, set som to sider af samme sag.',
    'De to sider går hver sin halve omgang og mødes på midten.',
    [
      [
        'M56 4A56 56 0 0 0 56 116Z',
        ind(
          [60, 60],
          0,
          1300,
          [0, 'rotate(-180deg) scale(.2)'],
          [70, 'rotate(6deg)'],
          [88, 'rotate(-1deg)']
        ),
      ],
      [
        'M64 4A56 56 0 0 1 64 116Z',
        ind(
          [60, 60],
          0,
          1300,
          [0, 'rotate(-180deg) scale(.2)'],
          [55, 'rotate(-20deg)'],
          [82, 'rotate(3deg)']
        ),
      ],
    ]
  ),
  pjat: maerke(
    'DPS Pjat',
    'Halvcirklen vender flad side op og bliver til et grin.',
    'Øjnene popper op, munden falder på plads og griner, og så blinkes der.',
    [
      [
        cirkel(34, 32, 15),
        ind(
          [34, 32],
          0,
          1700,
          [0, 'scale(0)'],
          [16, 'scale(1.25)'],
          [24, 'scale(1)'],
          [76, 'scale(1)'],
          [83, 'scaleY(.08)'],
          [90, 'scaleY(1.08)']
        ),
      ],
      [cirkel(86, 32, 15), ind([86, 32], 140, 450, [0, 'scale(0)'], [60, 'scale(1.25)'])],
      [
        'M8 58H112A52 52 0 0 1 8 58Z',
        ind(
          [60, 58],
          300,
          1000,
          [0, 'translateY(-20px) scale(0)'],
          [35, 'scale(1.06)'],
          [50, 'rotate(-7deg)'],
          [66, 'rotate(6deg)'],
          [82, 'rotate(-3deg)']
        ),
      ],
    ]
  ),
  halvstor: maerke(
    'Halvstor',
    'Halvt fyldt og på vej.',
    'Skålen står klar, og den øverste halvdel vokser op af den.',
    [
      [
        'M4 56A56 56 0 0 1 116 56Z',
        ind(
          [60, 56],
          420,
          950,
          [0, 'scale(0)'],
          [35, 'scale(.52)'],
          [48, 'scale(.52)'],
          [80, 'scale(1.06)']
        ),
      ],
      [
        'M4 64H28A32 32 0 0 0 92 64H116A56 56 0 0 1 4 64Z',
        ind(
          [60, 64],
          0,
          600,
          [0, 'rotate(-90deg) scale(.3)'],
          [65, 'rotate(9deg)'],
          [85, 'rotate(-3deg)']
        ),
      ],
    ]
  ),
  ord: maerke(
    'DPS Ord',
    'En taleboble med ét skarpt hjørne.',
    'Vokser ud af det skarpe hjørne og siger to stavelser.',
    [
      [
        'M60 4A56 56 0 0 1 60 116H4V60A56 56 0 0 1 60 4Z',
        ind(
          [4, 116],
          0,
          1300,
          [0, 'scale(0)'],
          [32, 'scale(1.05)'],
          [44, 'scale(1)'],
          [54, 'scale(.95,1.03)'],
          [64, 'scale(1)'],
          [76, 'scale(.97,1.02)']
        ),
      ],
    ]
  ),
  stroem: maerke(
    'DPS Strøm',
    'To halvcirkler, der bølger.',
    'Gynger i modtakt og falder langsomt til ro.',
    [
      [
        'M2 57A29 29 0 0 1 60 57Z',
        ind(
          [31, 57],
          0,
          1900,
          [0, 'translate(-70px,30px)'],
          [28, 'translateY(-14px)'],
          [50, 'translateY(9px)'],
          [70, 'translateY(-5px)'],
          [86, 'translateY(2px)']
        ),
      ],
      [
        'M60 63A29 29 0 0 0 118 63Z',
        ind(
          [89, 63],
          0,
          1900,
          [0, 'translate(70px,-30px)'],
          [28, 'translateY(14px)'],
          [50, 'translateY(-9px)'],
          [70, 'translateY(5px)'],
          [86, 'translateY(-2px)']
        ),
      ],
    ]
  ),
  puls: maerke(
    'DPS Puls',
    'Tre slag. Det midterste er højest.',
    'Tre slag i takt og så et ekstra.',
    [
      [
        pille(8, 42, 28, 36),
        ind(
          [22, 60],
          0,
          1300,
          [0, 'scale(0)'],
          [16, 'scale(1.1,1.7)'],
          [32, 'scale(1)'],
          [58, 'scale(1)'],
          [70, 'scale(1,1.5)']
        ),
      ],
      [
        pille(46, 6, 28, 108),
        ind(
          [60, 60],
          130,
          1300,
          [0, 'scale(0)'],
          [16, 'scale(1.1,1.12)'],
          [32, 'scale(1)'],
          [58, 'scale(1)'],
          [70, 'scale(1,.55)']
        ),
      ],
      [
        pille(84, 26, 28, 68),
        ind(
          [98, 60],
          260,
          1300,
          [0, 'scale(0)'],
          [16, 'scale(1.1,1.35)'],
          [32, 'scale(1)'],
          [58, 'scale(1)'],
          [70, 'scale(1,1.3)']
        ),
      ],
    ]
  ),
  klang: maerke(
    'DPS Klang',
    'Lyd, der breder sig fra en scene.',
    'Ét anslag på scenen, og buen breder sig derfra.',
    [
      [
        'M4 92A56 56 0 0 1 116 92H92A32 32 0 0 0 28 92Z',
        ind(
          [60, 92],
          260,
          1300,
          [0, 'scale(.3)'],
          [50, 'scale(1.09)'],
          [72, 'scale(.97)'],
          [88, 'scale(1.01)']
        ),
      ],
      [
        'M40 92A20 20 0 0 1 80 92Z',
        ind([60, 92], 0, 700, [0, 'scale(0)'], [40, 'scale(1.3,1.45)'], [70, 'scale(1.05,.9)']),
      ],
    ]
  ),
  lokal: maerke(
    'DPS Lokal',
    'Sol over en horisont. På Dogger er det vand.',
    'Horisonten trækkes op, og solen står op bag den.',
    [
      [
        'M4 66A56 56 0 0 1 116 66Z',
        {
          ...ind([60, 66], 350, 1200, [0, 'translateY(66px)'], [75, 'translateY(-3px)']),
          klip: [0, -10, 120, 76],
        },
      ],
      ['M4 74H116V102H4Z', ind([60, 88], 0, 500, [0, 'scaleX(0)'], [75, 'scaleX(1.03)'])],
    ]
  ),
};

// Applogoer. Fuld flade i 120 x 120, som telefonen selv runder af. Alt vigtigt ligger inden for 16-104.
const FLOEDE = '#fff6e8',
  ROED = '#8e1230',
  BAER = '#2a0d14';
const app = (navn, bund, ide, bevaeger, dele) => ({
  navn,
  bund,
  ide,
  bevaeger,
  dele: dele.map(([fyld, d, bev]) => ({ fyld, d, ...bev })),
});
export const apps = {
  nyt: app(
    'DPS Nyt',
    ROED,
    'Et n for nyt og én ny ting, der venter på dig.',
    'Stammen skyder op, buen svinger over, og til sidst kommer det gule punkt.',
    [
      [
        FLOEDE,
        'M22 100V32H48V100Z',
        ind([35, 100], 0, 600, [0, 'scaleY(0)'], [65, 'scaleY(1.08)'], [84, 'scaleY(.98)']),
      ],
      [
        FLOEDE,
        'M47 32H58A38 38 0 0 1 96 70V100H70V72A11 11 0 0 0 48 72H47Z',
        ind(
          [48, 32],
          330,
          750,
          [0, 'rotate(-60deg) scale(0)'],
          [60, 'rotate(5deg) scale(1.04)'],
          [82, 'rotate(-1deg)']
        ),
      ],
      [
        '#ffd23f',
        cirkel(93, 27, 11),
        ind([93, 27], 950, 550, [0, 'scale(0)'], [45, 'scale(1.4)'], [75, 'scale(.92)']),
      ],
    ]
  ),
  se: app(
    'DPS Se',
    BAER,
    'Et øje, hvor pupillen er en afspilknap.',
    'Øjet åbner sig, pupillen finder dig, og der blinkes én gang.',
    [
      [
        FLOEDE,
        'M16 60A50 50 0 0 1 104 60A50 50 0 0 1 16 60Z',
        ind(
          [60, 60],
          0,
          1700,
          [0, 'scaleY(0)'],
          [22, 'scaleY(1.1)'],
          [32, 'scaleY(1)'],
          [74, 'scaleY(1)'],
          [81, 'scaleY(.06)'],
          [90, 'scaleY(1.05)']
        ),
      ],
      [
        ROED,
        'M52 40A20 20 0 0 1 52 80Z',
        ind(
          [60, 60],
          0,
          1700,
          [0, 'scale(0)'],
          [18, 'scale(0)'],
          [32, 'translateX(-17px)'],
          [46, 'translateX(-17px)'],
          [60, 'translateX(2px)'],
          [74, 'none'],
          [81, 'scaleY(.06)'],
          [90, 'scaleY(1.05)']
        ),
      ],
    ]
  ),
  lyt: app(
    'DPS Lyt',
    '#0c6f7c',
    'Hovedtelefoner af halvcirkler med lyd imellem.',
    'Bøjlen lægges ned, ørerne klapper ind, og lyden slår tre gange.',
    [
      [
        FLOEDE,
        'M16 80V68A44 44 0 0 1 104 68V80H91V68A31 31 0 0 0 29 68V80Z',
        ind(
          [60, 68],
          0,
          700,
          [0, 'translateY(-90px)'],
          [60, 'translateY(4px)'],
          [82, 'translateY(-1px)']
        ),
      ],
      [
        FLOEDE,
        'M38 58V102A22 22 0 0 1 38 58Z',
        ind(
          [16, 80],
          350,
          600,
          [0, 'translateX(-45px)'],
          [60, 'translateX(4px)'],
          [82, 'translateX(-1px)']
        ),
      ],
      [
        FLOEDE,
        'M82 58A22 22 0 0 1 82 102Z',
        ind(
          [104, 80],
          350,
          600,
          [0, 'translateX(45px)'],
          [60, 'translateX(-4px)'],
          [82, 'translateX(1px)']
        ),
      ],
      [
        FLOEDE,
        pille(45, 72, 7, 16),
        ind(
          [48.5, 80],
          750,
          1000,
          [0, 'scale(0)'],
          [30, 'scale(1,1.9)'],
          [60, 'scale(1,.7)'],
          [80, 'scale(1,1.3)']
        ),
      ],
      [
        FLOEDE,
        pille(56.5, 64, 7, 32),
        ind(
          [60, 80],
          850,
          1000,
          [0, 'scale(0)'],
          [30, 'scale(1,1.3)'],
          [60, 'scale(1,.5)'],
          [80, 'scale(1,1.15)']
        ),
      ],
      [
        FLOEDE,
        pille(68, 72, 7, 16),
        ind(
          [71.5, 80],
          950,
          1000,
          [0, 'scale(0)'],
          [30, 'scale(1,1.9)'],
          [60, 'scale(1,.7)'],
          [80, 'scale(1,1.3)']
        ),
      ],
    ]
  ),
  pjat: app(
    'DPS Pjat',
    '#c2560c',
    'Grinet fra kanalen kigger op af vandet ved øen Pjat.',
    'Figuren dykker op, kigger til begge sider og griner.',
    [
      ...[
        [FLOEDE, cirkel(40, 42, 16)],
        [FLOEDE, cirkel(80, 42, 16)],
        [FLOEDE, 'M22 66H98A38 38 0 0 1 22 66Z'],
      ].map(x => [
        ...x,
        ind(
          [60, 100],
          0,
          900,
          [0, 'translateY(95px)'],
          [55, 'translateY(-7px)'],
          [78, 'translateY(2px)']
        ),
      ]),
      ...[43, 83].map(x => [
        BAER,
        cirkel(x, 44, 7),
        ind(
          [x, 44],
          0,
          1800,
          [0, 'translateY(95px)'],
          [27, 'translateY(-7px)'],
          [40, 'translateX(-9px)'],
          [56, 'translateX(-9px)'],
          [70, 'translateX(4px)'],
          [84, 'translateX(4px)']
        ),
      ]),
      [
        '#a9dcec',
        // Bredere end fladen, så vandet kan fylde hele skærmen, når appen åbner
        'M-120 330V98' + 'a15 15 0 0 1 30 0'.repeat(12) + 'V330Z',
        ind(
          [60, 98],
          0,
          1800,
          [0, 'translateX(-26px)'],
          [30, 'translate(16px,-3px)'],
          [60, 'translate(-8px,2px)'],
          [82, 'translateX(3px)']
        ),
      ],
    ]
  ),
  web: app(
    'dps.example',
    FLOEDE,
    'Logoets D og et punktum. Det er hele adressen.',
    'D folder sig ud, og punktummet triller på plads.',
    [
      [
        ROED,
        'M28 20H40A40 40 0 0 1 40 100H28Z',
        ind([28, 60], 0, 750, [0, 'scaleX(0)'], [60, 'scaleX(1.08)'], [82, 'scaleX(.98)']),
      ],
      [
        ROED,
        cirkel(92, 90, 10),
        ind(
          [92, 90],
          450,
          800,
          [0, 'translateX(50px)'],
          [60, 'translateX(-4px)'],
          [82, 'translateX(1px)']
        ),
      ],
    ]
  ),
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
    om: 'Mærket samler sig på kanalens egen måde, stort bagved og lille foran. Så følger navnet og logoet.',
    ud: 'Farven trækker sig tilbage og åbner til programmet.',
    regel: 'Sendes altid lige før et program, aldrig midt i det.',
  },
  {
    id: 'overgang',
    navn: 'Overgang',
    tid: 'Halvandet sekund',
    om: 'Kanalens farve og fløde hældes hen over billedet og åbner til det næste.',
    regel: 'Bruges mellem programmer. Mellem indslag bruges et almindeligt klip.',
  },
  {
    id: 'navneskilt',
    navn: 'Navneskilt',
    tid: '4 sekunder',
    om: 'Navn og titel på en person. Halvcirklen bagest har kanalens farve og kommer først.',
    ud: 'Skiltet lukker sig ind i halvcirklen.',
    regel: 'Højst to linjer. Vises første gang, en person taler.',
  },
  {
    id: 'naeste',
    navn: 'Om lidt',
    tid: '8 sekunder',
    om: 'De næste tre programmer og de tilgængelighedstjenester, de har.',
    ud: 'Tavlen ruller ud til højre.',
    regel: 'Tiderne hentes fra Tavlen. Ingen skriver dem i hånden.',
  },
  {
    id: 'live',
    navn: 'Direkte',
    tid: 'Så længe der sendes direkte',
    om: 'Sted og tid øverst til venstre. Halvcirklen slår to gange og står derefter stille.',
    ud: 'Skiltet lukker sig ind mod kanten.',
    regel:
      'Kun når billedet er direkte. Optagelser fra tidligere i dag får et klokkeslæt i stedet.',
  },
  {
    id: 'trailer',
    navn: 'Trailerslut',
    tid: '4 sekunder',
    om: 'Titel, dag og tid på en stor halvcirkel. Billedet fortsætter ved siden af.',
    ud: 'Halvcirklen glider ud til venstre.',
    regel: 'Dagen skrives, som man siger den. "I morgen" er bedre end en dato.',
  },
  {
    id: 'rulletekst',
    navn: 'Rulletekster',
    tid: 'Mindst 12 sekunder',
    om: 'Billedet gør plads til navnene og det næste program.',
    ud: 'Billedet fylder skærmen igen.',
    regel: 'Navnene står stille, så de kan læses. Ingen må klippes væk for at nå en trailer.',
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
    'Bevægelse varer højst to sekunder og stopper helt. Applogoer bevæger sig kun, når appen åbner. Er bevægelse slået fra på enheden, vises slutbilledet med det samme.',
  ],
  [
    'Hold kontrasten',
    'Tekst skal have en kontrast på mindst 4,5 til 1 mod sin baggrund. Over billeder står den altid på et skilt.',
  ],
  [
    'Hold applogoet helt',
    'Telefonen runder selv hjørnerne af. Alt vigtigt ligger mindst 16 af 120 enheder fra kanten.',
  ],
  ['Hold inden for rammen', 'Tekst og logo ligger mindst 5 procent fra billedets kant.'],
  [
    'Hold øje med tolken',
    'Nederste højre fjerdedel er reserveret, når tegnsprogstolken er på skærmen.',
  ],
];

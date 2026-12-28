// Motoren: tilstand, simuleret tid, hændelser på Rørposten og regler på tværs af systemer.
const D = window.DPS;
const DAG = 1440,
  START_SENDEDAG = 360,
  SLUT = 1800,
  NOEGLE = 'dps-simulator-v5',
  U = D.u,
  PF = D.pf,
  DE = D.de,
  BO = D.bo;
const byId = l => Object.fromEntries(l.map(x => [x.id, x]));
const SYS = byId(D.systemer),
  KAN = byId(D.kanaler),
  REG = byId(D.regioner),
  PROG = byId(D.programmer),
  ROL = byId(D.roller),
  DIR = byId(D.direktorater),
  DOM = byId(D.domaener),
  DAG_BY_ID = byId(D.ugedage),
  DAG_BY_NR = Object.fromEntries(D.ugedage.map(d => [d.nr, d])),
  TYPE = Object.fromEntries(D.haendelser.map(h => [h.type, h]));
const kopi = x => JSON.parse(JSON.stringify(x));
const laesPlan = s =>
  s.split('|').map(l => {
    const [t, id] = l.split(' '),
      [h, m] = t.split(':').map(Number);
    return { s: h * 60 + m, id };
  });

// --- Tid ---------------------------------------------------------------------
const BASIS = (() => {
  const [d, t] = D.dps.simStart.split('T'),
    [y, m, dd] = d.split('-').map(Number),
    [h, mi] = t.split(':').map(Number);
  return new Date(y, m - 1, dd, h, mi);
})();
const dato = (t = S.t) =>
  new Date(
    BASIS.getFullYear(),
    BASIS.getMonth(),
    BASIS.getDate(),
    BASIS.getHours(),
    BASIS.getMinutes() + t
  );
const to = n => String(n).padStart(2, '0');
const klok = m => to(Math.floor(m / 60) % 24) + '.' + to(m % 60);
const tidspunkt = t => {
  const d = dato(t);
  return to(d.getHours()) + '.' + to(d.getMinutes());
};
const isoDag = (t = S.t) => {
  const d = dato(t);
  return d.getFullYear() + '-' + to(d.getMonth() + 1) + '-' + to(d.getDate());
};
const sendeminut = (t = S.t) => {
  const d = dato(t),
    m = d.getHours() * 60 + d.getMinutes();
  return m < START_SENDEDAG ? m + DAG : m;
};
const sendedag = (t = S.t) => {
  const d = dato(t);
  if (d.getHours() * 60 + d.getMinutes() < START_SENDEDAG) d.setDate(d.getDate() - 1);
  return DAG_BY_NR[d.getDay()].id;
};
const dagOm = (n = 0, t = S.t) => sendedag(t + n * DAG);
const kortDato = iso => {
  const [y, m, d] = iso.split('-');
  return `${+d}.${+m}.${y}`;
};
// Tidevand på Dogger: lavvande fire timer ad gangen, cirka hver 12. time og 25. minut
const lavvande = (t = S.t) => (((t + 60) % 745) + 745) % 745 < 240;

let S;
function nyTilstand() {
  const ugePlan = {};
  for (const dg of D.ugedage) {
    ugePlan[dg.id] = {};
    for (const k of D.kanaler)
      ugePlan[dg.id][k.id] = laesPlan(D.ugeplan[dg.id][k.type === 'lokal' ? 'lokal' : k.id]);
  }
  const mastUge = kopi(ugePlan),
    webUge = kopi(ugePlan),
    idag = sendedag(0);
  return {
    v: 5,
    t: 0,
    fart: 1,
    rolle: 'journalist',
    nr: 0,
    log: [],
    koe: {},
    nede: {},
    gjort: {},
    ui: {},
    taeller: {},
    tip: D.start.tip
      .slice(0, 5)
      .map((x, i) => ({ ...x, id: 't' + i, status: 'ny', set: {}, modt: -20 * i - 5 })),
    tipNaeste: 5,
    historier: kopi(D.start.historier),
    koereplan: kopi(D.start.koereplan),
    koerelaast: false,
    forside: [],
    push: [],
    ugePlan,
    mastUge,
    webUge,
    planer: ugePlan[idag],
    mastPlan: mastUge[idag],
    webPlan: webUge[idag],
    prog: {},
    reserve: {},
    reserveAuto: {},
    tavleBesked: [],
    klager: D.start.klager.map((x, i) => ({ ...x, id: 'k' + i, status: 'ny' })),
    klageNaeste: 0,
    vejr: { pakke: Object.fromEntries(D.regioner.map(r => [r.id, 'regn'])), vedtaget: null },
    forsideVejr: null,
    beredskab: null,
    forsideBanner: null,
    niveau: 1,
    sager: [],
    fakturaer: D.start.fakturaer.map((x, i) => ({ ...x, id: 'f' + i, status: 'ny' })),
    jobs: {
      saltvand: { trin: 0, pct: 0, lyd: -18.4, valg: {} },
      fyr: { trin: 2, pct: 100, lyd: -23, valg: {} },
    },
    valg: Object.fromEntries(U.arkitekturvalg.map(a => [a.id, a.maal])),
    forsoeg: [],
    tabt: 0,
    deling: {},
    model: {},
    od: [],
    traek: {},
    strategi: {},
    afvig: {},
    livestreams: [],
    blogs: [],
    events: Object.fromEntries(
      U.begivenheder.map(b => [b.id, { ...b.standard, res: {}, strategi: '', status: 'udkast' }])
    ),
    tilg: {},
    seer: { tekst: true, syn: false, tegn: false, opl: false, tydelig: false, str: 'm', bag: true },
    kaede: { fejl: {}, kryds: true },
    noed: null,
    cdn: {
      seere: 180000,
      profil: 'std',
      skaerm: true,
      styring: 'server',
      fejl: {},
      c: false,
      d: true,
    },
    trans: { noder: 60, hevc: true, av1: false, titel: true, koe: 'prio' },
    bavn: { sf: 10, sign: 'fuld', gentag: 3, trin: 3, fejl: {} },
    analyse: {},
    citater: {},
    playlister: kopi(D.start.playlister),
    indberettet: null,
    spillet: 0,
    nikket: { drama: 5, underholdning: 8, viden: 2, musik: 4, livsstil: 6, til: true },
    scenarie: null,
  };
}
function hent() {
  try {
    const g = JSON.parse(localStorage.getItem(NOEGLE));
    if (g && g.v === 5) {
      const dg = sendedag(g.t);
      g.ugePlan[dg] = g.planer;
      g.mastUge[dg] = g.mastPlan;
      g.webUge[dg] = g.webPlan;
      return g;
    }
  } catch {
    /* ingen gemt tilstand */
  }
  return null;
}
let gemTimer;
function gem() {
  clearTimeout(gemTimer);
  gemTimer = setTimeout(() => {
    try {
      localStorage.setItem(NOEGLE, JSON.stringify(S));
    } catch {
      /* privat vindue */
    }
  }, 300);
}
const valgt = id => S.valg[id];
// Motoren arbejder altid på S. Laboratoriet låner S til et forsøg og giver den tilbage.
function frisk() {
  const g = S;
  S = nyTilstand();
  S.forside = S.historier.filter(h => h.status === 'udgivet').map(h => h.id);
  S.historier.forEach(h => {
    if (h.status === 'udgivet') h.udgivet = -90 - 40 * +h.id.slice(1);
  });
  if (S.historier.find(h => h.id === 'h3')) S.klarTilForside = ['h3'];
  const ny = S;
  S = g;
  return ny;
}
function nulstil() {
  try {
    localStorage.removeItem(NOEGLE);
  } catch {
    /* ok */
  }
  S = frisk();
  gem();
}

// --- Rørposten -----------------------------------------------------------------
const MODTAGERE = {};
const paa = (type, system, fn) => {
  MODTAGERE[type + '>' + system] = fn;
};
const EGENLINJE = ['masten', 'forsiden', 'bavnen']; // Sirenen når dem uden om Rørposten
function udsend(type, data, tekst) {
  const def = TYPE[type];
  const h = {
    nr: ++S.nr,
    type,
    fra: def.fra,
    t: S.t,
    data,
    tekst,
    rolle: S.rolle,
    status: 'leveret',
  };
  S.log.unshift(h);
  S.log.length = Math.min(S.log.length, 250);
  S.gjort[type] = h.nr;
  if (type.startsWith('beredskab.')) EGENLINJE.forEach(til => lever(h, til));
  if (valgt('integration') === 'batch' && !type.startsWith('drift.')) {
    h.status = 'venter på fil';
    (S.koe.batch ??= []).push(h);
    return;
  }
  if (S.nede.roerposten !== undefined && valgt('integration') !== 'direkte') {
    h.status = 'i kø';
    (S.koe.roerposten ??= []).push(h);
    return;
  }
  fordel(h);
}
function fordel(h) {
  h.status = 'leveret';
  for (const til of TYPE[h.type].til)
    if (!(EGENLINJE.includes(til) && h.type.startsWith('beredskab.'))) lever(h, til);
}
function lever(h, til) {
  if (
    S.nede[til] !== undefined &&
    valgt('integration') === 'direkte' &&
    !h.type.startsWith('beredskab.')
  ) {
    S.tabt++;
    h.status = 'tabt';
    return;
  }
  if (S.nede[til] !== undefined) {
    (S.koe[til] ??= []).push(h);
    h.status = 'delvist i kø';
    return;
  }
  S.taeller[til] = (S.taeller[til] || 0) + 1;
  MODTAGERE[h.type + '>' + til]?.(h.data, h);
}
function saetDrift(id, nede) {
  if (nede) S.nede[id] = S.t;
  else delete S.nede[id];
  S.gjort[(nede ? 'nede:' : 'oppe:') + id] = ++S.nr;
  if (!nede) {
    const koe = S.koe[id] || [];
    delete S.koe[id];
    for (const h0 of koe) {
      const h = S.log.find(x => x.nr === h0.nr) || h0;
      if (id === 'roerposten') fordel(h);
      else {
        h.status = 'leveret';
        lever(h, id);
      }
    }
    S.sager
      .filter(x => x.system === id && !x.lukket)
      .forEach(x => {
        x.lukket = S.t;
        x.aarsag ||= 'Genoprettet';
      });
  } else sag(`${SYS[id].navn} svarer ikke`, id);
  udsend(
    'drift.aendret.v1',
    { system: id, tilstand: nede ? 'nede' : 'i drift' },
    `${SYS[id].navn} er ${nede ? 'nede' : 'i drift igen'}`
  );
}
const drift = id =>
  S.nede[id] !== undefined
    ? 'nede'
    : SYS[id].deps.some(d => S.nede[d] !== undefined)
      ? 'berørt'
      : 'i drift';
function sag(titel, system) {
  S.sager.unshift({ id: 's' + ++S.nr, titel, system, t: S.t });
  S.sager.length = Math.min(S.sager.length, 60);
}
const markér = k => {
  S.gjort[k] = ++S.nr;
};

// --- Regler --------------------------------------------------------------------
const program = id => ({ ...PROG[id], ...S.prog[id] });
const saetProg = (id, x) => {
  S.prog[id] = { ...S.prog[id], ...x };
};
const slutTid = (plan, i) => (plan[i + 1] ? plan[i + 1].s : SLUT);
function tjek(id, s, len, kanal) {
  const p = program(id),
    ud = [],
    f = t => ud.push({ fejl: true, t }),
    a = t => ud.push({ fejl: false, t });
  if (p.udloeber && p.udloeber < isoDag()) f(`Rettigheden udløb ${kortDato(p.udloeber)}`);
  if (p.visn !== null && p.visn <= 0) f('Ingen visninger tilbage');
  if (!p.qc) f('Teknisk kontrol mangler');
  if (!p.tekst) a('Undertekster mangler');
  if (kanal === 'pjat' && p.alder > 0) f(`Aldersgrænse ${p.alder} på børnekanal`);
  else if (p.alder >= 15 && s < 1260) f(`Aldersgrænse ${p.alder} før kl. 21`);
  else if (p.alder >= 11 && s < 1140) a(`Aldersgrænse ${p.alder} før kl. 19`);
  if (!p.flex && len < p.min) f(`Programmet er ${p.min - len} min. for langt`);
  if (!p.flex && len > p.min + 10) a(`${len - p.min} min. uden program`);
  return ud;
}
const konflikter = (dag = sendedag()) =>
  D.kanaler
    .filter(k => k.type !== 'lokal')
    .flatMap(k =>
      S.ugePlan[dag][k.id].map((x, i) => ({
        dag,
        kanal: k.id,
        i,
        ...x,
        tjek: tjek(x.id, x.s, slutTid(S.ugePlan[dag][k.id], i) - x.s, k.id),
      }))
    )
    .filter(x => x.tjek.length);
function paaSkaerm(kanal, t = S.t) {
  const plan = S.mastUge[sendedag(t)][kanal],
    m = sendeminut(t);
  let i = plan.length - 1;
  while (i > 0 && plan[i].s > m) i--;
  const x = plan[i],
    k = KAN[kanal],
    slut = slutTid(plan, i);
  const ud = {
    p: program(x.id),
    s: x.s,
    slut,
    naeste: plan[i + 1] ? program(plan[i + 1].id) : null,
    tilstand: 'normal',
  };
  if (S.beredskab?.aktiv && (k.type !== 'lokal' || S.beredskab.regioner.includes(k.region)))
    ud.tilstand = 'varsling';
  else if (S.nede.masten !== undefined || !kaedeOk()) ud.tilstand = 'reserve';
  else if (S.noed && NOED[S.noed.id].samler) ud.tilstand = 'noed';
  else if (S.reserve[kanal]) ud.tilstand = 'reserve';
  else if (S.reserveAuto[kanal] === x.s) ud.tilstand = 'reserve';
  else if (k.region === 'dogger' && !lavvande(t)) ud.tilstand = 'hoejvande';
  return ud;
}
function seere(kanal, t = S.t) {
  const k = KAN[kanal],
    m = sendeminut(t),
    h = m / 60;
  const tv =
      0.08 + 0.95 * Math.exp(-((h - 20.2) ** 2) / 7) + 0.12 * Math.exp(-((h - 7.5) ** 2) / 2),
    ra = 0.12 + 0.8 * Math.exp(-((h - 8) ** 2) / 5) + 0.45 * Math.exp(-((h - 16.3) ** 2) / 5);
  const st =
    { et: 900, nu: 210, lup: 120, pjat: 90, ord: 190, stroem: 420, puls: 110, klang: 70 }[kanal] ??
    REG[k.region].indb / 14000;
  const x = paaSkaerm(kanal, t),
    hit =
      {
        kvart: 1.5,
        vejrforliget: 1.6,
        kartoffeldysten: 1.3,
        slusen: 1.25,
        tidevandskrocket: 1.35,
        soendagssport: 1.3,
        haandbold: 1.35,
        verdenrundt: 1.15,
        pjatsover: 0.05,
        kartoffel: 0.6,
      }[x.p.id] ?? 1;
  const boern = kanal === 'pjat' ? (h < 20 ? 1.4 : 0.05) : 1;
  const uro = 1 + 0.05 * Math.sin(t * 0.7 + kanal.length * 3);
  return Math.round(
    st *
      (k.type === 'tv' ? tv : ra) *
      hit *
      boern *
      uro *
      (x.tilstand === 'hoejvande'
        ? 0
        : x.tilstand === 'reserve'
          ? 0.7
          : x.tilstand === 'varsling'
            ? 1.6
            : 1)
  );
}
const partistoette = pakke =>
  D.partier.map(p => {
    const v = Object.values(pakke).reduce((a, x) => a + p.vil[x], 0);
    return { ...p, v, ja: v > 0 };
  });
const vejrafvigelse = pakke =>
  Object.entries(pakke).filter(([r, v]) => D.maaltVejr[r] !== v).length;
const forfatter = h => ROL[h.forfatter];

// --- Modtagere: hvad systemerne gør, når en hændelse når frem ------------------------
const nyKlage = x => {
  S.klager.unshift({
    id: 'k' + ++S.nr,
    status: 'ny',
    modt: S.t,
    type: 'Klage',
    til: 'publikum',
    ...x,
  });
  S.klager.length = Math.min(S.klager.length, 40);
};
paa('tip.verificeret.v1', 'pulten', d => {
  if (S.historier.some(h => h.tip === d.tip)) return;
  S.historier.unshift({
    id: 'h' + ++S.nr,
    tip: d.tip,
    titel: d.titel,
    region: d.region,
    sektion: 'Samfund',
    status: 'ide',
    forfatter: 'journalist',
    sek: 90,
    manchet: d.manchet,
    tekst: '',
  });
});
paa('historie.godkendt.v1', 'forsiden', d => {
  S.klarTilForside ??= [];
  if (!S.klarTilForside.includes(d.historie) && !S.forside.includes(d.historie))
    S.klarTilForside.unshift(d.historie);
});
paa('historie.udgivet.v1', 'pulten', d => {
  const h = S.historier.find(x => x.id === d.historie);
  if (h) h.status = 'udgivet';
});
paa('historie.udgivet.v1', 'postkassen', d => {
  const h = S.historier.find(x => x.id === d.historie);
  if (h)
    nyKlage({
      emne: `Om "${h.titel}"`,
      fra: 'Læser, ' + REG[h.region].by,
      type: S.nr % 3 ? 'Klage' : 'Ros',
      tekst:
        S.nr % 3
          ? 'Jeg har kun læst overskriften, men den gjorde mig ked af det.'
          : 'Endelig nogen, der tager det alvorligt.',
      til: 'nyheder',
    });
});
paa('push.sendt.v1', 'postkassen', d =>
  nyKlage({
    emne: 'Min telefon sagde ding',
    fra: 'Bruger af DPS Nyt',
    tekst: `Jeg sad til koncert, da I sendte "${d.titel}". Det var i den stille del.`,
    til: 'publikum',
  })
);
paa('vejr.vedtaget.v1', 'forsiden', d => {
  S.forsideVejr = d.pakke;
});
paa('vejr.vedtaget.v1', 'postkassen', d => {
  if (d.afvigelse > 2)
    nyKlage({
      emne: 'Det regner på vejrforliget',
      fra: 'Borger uden paraply',
      tekst: `Jeg klædte mig efter det vedtagne vejr. Det afviger fra virkeligheden i ${d.afvigelse} af 7 regioner.`,
      til: 'nyheder',
    });
});
paa('rettighed.aendret.v1', 'tavlen', d =>
  S.tavleBesked.unshift({ t: S.t, tekst: `Hjemmel: ny aftale for ${PROG[d.program].titel}` })
);
paa('rettighed.aendret.v1', 'husholdningen', d =>
  S.fakturaer.unshift({
    id: 'f' + ++S.nr,
    fra: 'Rettighedshaver',
    tekst: `${PROG[d.program].titel}: ${d.aendring}`,
    beloeb: d.pris,
    direktorat: 'indhold',
    status: 'ny',
  })
);
paa('medie.klar.v1', 'magasinet', d => saetProg(d.program, { qc: true, tekst: true }));
paa('medie.klar.v1', 'tavlen', d =>
  S.tavleBesked.unshift({
    t: S.t,
    tekst: `Værkstedet: ${PROG[d.program].titel} er klar til planlægning`,
  })
);
paa('plan.aendret.v1', 'masten', d => {
  const dg = d.dag || sendedag();
  S.mastUge[dg][d.kanal] = kopi(d.plan);
  if (dg === sendedag()) {
    S.mastPlan[d.kanal] = S.mastUge[dg][d.kanal];
    delete S.reserveAuto[d.kanal];
    delete S.afvig[d.kanal];
  }
});
paa('udsendelse.startet.v1', 'hjemmel', d => {
  const p = program(d.program);
  if (p.visn > 0) saetProg(d.program, { visn: p.visn - 1 });
});
paa('udsendelse.afbrudt.v1', 'vagttaarnet', d => sag(`${KAN[d.kanal].navn}: ${d.grund}`, 'masten'));
paa('udsendelse.afbrudt.v1', 'postkassen', d =>
  nyKlage({
    emne: 'Mere kartoffel, tak',
    fra: 'Seer, Ballen',
    type: 'Ros',
    tekst: `Pausekartoflen på ${KAN[d.kanal].navn} var aftenens bedste indslag. Lyset var smukt.`,
    til: 'produktion',
  })
);
paa('musik.indberettet.v1', 'husholdningen', d =>
  S.fakturaer.unshift({
    id: 'f' + ++S.nr,
    fra: 'Tonekassen',
    tekst: `Vederlag for ${d.antal} afspilninger`,
    beloeb: d.antal * 340,
    direktorat: 'lyd',
    status: 'ny',
  })
);
paa('beredskab.aktiveret.v1', 'masten', d => {
  S.beredskab && (S.beredskab.aktiv = true);
});
paa('beredskab.afblaest.v1', 'masten', () => {
  S.beredskab = null;
});
paa('beredskab.aktiveret.v1', 'forsiden', d => {
  S.forsideBanner = d;
});
paa('beredskab.afblaest.v1', 'forsiden', () => {
  S.forsideBanner = null;
});
paa('beredskab.aktiveret.v1', 'vagttaarnet', d =>
  sag('Beredskabsmeddelelse: ' + d.titel, 'sirenen')
);
paa('beredskab.afblaest.v1', 'vagttaarnet', () =>
  S.sager
    .filter(x => x.system === 'sirenen' && !x.lukket)
    .forEach(x => {
      x.lukket = S.t;
      x.aarsag = 'Afblæst';
    })
);

// --- Én historie, mange udgaver ----------------------------------------------------------
const UTYPE = byId(U.udgavetyper),
  MODEL = byId(U.modeller),
  EVENT = byId(U.begivenheder),
  RES = byId(U.ressourcer);
const historie = id => S.historier.find(h => h.id === id);
function kerne(h) {
  if (U.kerner[h.id]) return U.kerner[h.id];
  const r = REG[h.region];
  return {
    vinkel: h.manchet,
    fakta: [
      ['sted', 'Sted', r.navn],
      ['kilder', 'Kilder', 'to'],
    ],
    materiale: [
      {
        id: 'a',
        type: 'video',
        navn: 'Optagelse fra ' + r.by,
        ejer: 'DPS ' + r.navn,
        ret: ['tv', 'radio', 'web', 'some'],
      },
      {
        id: 'b',
        type: 'foto',
        navn: 'Bureaufoto fra stedet',
        ejer: 'Bureaufoto',
        ret: ['tv', 'web'],
      },
      {
        id: 'c',
        type: 'foto',
        navn: 'Eget foto',
        ejer: 'DPS',
        ret: ['tv', 'radio', 'web', 'some'],
      },
    ],
    tekst: {
      web: h.manchet,
      push: h.titel,
      tv: 'SPEAK: ' + h.manchet,
      radio: 'VÆRT: Vi skal til {sted}. ' + h.manchet,
      kort: 'TEKST PÅ BILLEDET: ' + h.titel,
      billeder: 'KORT 1: ' + h.titel + '. KORT 2: {sted}. KORT 3: Bekræftet af {kilder} kilder.',
      boern:
        'HVAD: ' +
        h.manchet +
        ' HVORFOR: Det sker i {sted}, og {kilder} kilder har fortalt om det. DIG: Er der noget, du ikke forstår, så spørg redaktionen.',
    },
    rettelse: ['kilder', 'tre'],
  };
}
const deling = hid =>
  (S.deling[hid] ??= {
    v: 1,
    fakta: Object.fromEntries(kerne(historie(hid)).fakta.map(([k, , v]) => [k, v])),
    udg: {},
    rettelser: [],
  });
const udfyld = (t, f) => t.replace(/\{(\w+)\}/g, (_, k) => f[k] ?? '');
const udgTekst = (hid, type) => {
  const d = deling(hid),
    u = d.udg[type];
  return udfyld(kerne(historie(hid)).tekst[type], u ? u.fakta : d.fakta);
};
const foraeldet = (hid, type) => {
  const d = deling(hid),
    t = kerne(historie(hid)).tekst[type];
  return !!d.udg[type] && udfyld(t, d.udg[type].fakta) !== udfyld(t, d.fakta);
};
const materialer = (hid, type) =>
  kerne(historie(hid)).materiale.filter(m => UTYPE[type].brug.includes(m.type));
const harRet = (m, type) => m.ret.includes(UTYPE[type].flade);
const udgMin = type => UTYPE[type].min + (valgt('indhold') === 'kopi' ? UTYPE[type].ekstra : 0);
function lavUdgave(hid, type, mat) {
  const d = deling(hid),
    m = materialer(hid, type);
  d.udg[type] = {
    v: d.v,
    fakta: { ...d.fakta },
    mat: mat || m[0]?.id || null,
    status: 'klar',
    min: (d.udg[type]?.min || 0) + udgMin(type),
    t: S.t,
  };
  udsend(
    'udgave.klar.v1',
    { historie: hid, udgave: type, kerneversion: d.v },
    `${UTYPE[type].navn} er klar: ${historie(hid).titel}`
  );
}
function udgivUdgave(hid, type) {
  const d = deling(hid),
    u = d.udg[type],
    h = historie(hid),
    m = materialer(hid, type).find(x => x.id === u.mat);
  if (!['godkendt', 'udgivet'].includes(h.status)) return 'Kernen er ikke godkendt endnu.';
  if (m && !harRet(m, type))
    return `"${m.navn}" må ikke bruges på denne flade. Vælg andet materiale.`;
  if (type === 'tv') {
    u.status = 'planlagt';
    if (!S.koereplan.some(x => x.h === hid))
      S.koereplan.splice(-2, 0, { h: hid, sek: h.sek, form: 'fil' });
    return '';
  }
  u.status = 'udgivet';
  u.udgivet = S.t;
  if (type === 'web' && !S.forside.includes(hid)) {
    S.klarTilForside = (S.klarTilForside || []).filter(x => x !== hid);
    S.forside.unshift(hid);
    h.udgivet = S.t;
    udsend('historie.udgivet.v1', { historie: hid }, `Udgivet: ${h.titel}`);
  }
  if (type === 'push') {
    S.push.unshift({ id: hid, titel: udgTekst(hid, 'push'), t: S.t });
    udsend('push.sendt.v1', { historie: hid, titel: h.titel }, `Push: ${h.titel}`);
  }
  if (type === 'kort' || type === 'billeder')
    udsend(
      'opslag.udgivet.v1',
      { historie: hid, udgave: type },
      `Opslag: ${h.titel} (${UTYPE[type].navn.toLowerCase()})`
    );
  return '';
}
function retKerne(hid, felt, vaerdi) {
  const d = deling(hid);
  if (d.fakta[felt] === vaerdi) return;
  d.rettelser.unshift({ t: S.t, felt, fra: d.fakta[felt], til: vaerdi });
  d.fakta[felt] = vaerdi;
  d.v++;
  if (valgt('indhold') === 'kerne')
    udsend(
      'kerne.rettet.v1',
      { historie: hid, version: d.v, felt },
      `Rettet: ${kerne(historie(hid)).fakta.find(x => x[0] === felt)[1]} i "${historie(hid).titel}"`
    );
  else if (d.udg.web) Object.assign(d.udg.web, { fakta: { ...d.fakta }, v: d.v, rettet: S.t }); // kun den, der opdagede fejlen, retter sin egen kopi
}
// Tekster fra kernen opdaterer sig selv. Klip og lyd må trækkes tilbage, til en ny udgave er lavet.
const foelgKerne = system => d => {
  const x = S.deling[d.historie];
  if (!x) return;
  for (const [type, u] of Object.entries(x.udg))
    if (UTYPE[type].system === system && foraeldet(d.historie, type)) {
      if (UTYPE[type].auto) Object.assign(u, { fakta: { ...x.fakta }, v: x.v, rettet: S.t });
      else if (u.status !== 'klar') u.status = 'trukket';
    }
};
for (const s of ['forsiden', 'opslaget', 'masten']) paa('kerne.rettet.v1', s, foelgKerne(s));
paa('opslag.udgivet.v1', 'postkassen', d => {
  const h = historie(d.historie);
  nyKlage({
    emne: `Kommentar til "${h.titel}"`,
    fra: 'Følger på sociale medier',
    type: 'Spørgsmål',
    tekst: 'Findes den også som noget, man kan læse?',
    til: 'publikum',
  });
});

// Børnenyheder: udgaver fra kernen først, derefter de faste. Et udsnit pr. historie.
const boerneudgave = hid => {
  const m = udgTekst(hid, 'boern').match(/HVAD:\s*(.*?)\s*HVORFOR:\s*(.*?)\s*DIG:\s*(.*)/s),
    h = historie(hid);
  return {
    historie: hid,
    titel: h.titel,
    hvad: m ? m[1] : h.manchet,
    hvorfor: m ? m[2] : '',
    dig: m ? m[3] : '',
    kerne: true,
  };
};
const boernenyt = () => [
  ...Object.keys(S.deling)
    .filter(h => S.deling[h].udg.boern?.status === 'udgivet')
    .map(boerneudgave),
  ...BO.nyt.filter(n => S.deling[n.historie]?.udg.boern?.status !== 'udgivet'),
];

// --- Flow og on demand -------------------------------------------------------------------------
const x0 = (plan, i) => plan[i].s;
const FLADERET = {
  thistlewood: ['tv', 'stream'],
  fjeldpolitiet: ['tv'],
  gartenhaus: ['tv', 'stream'],
  fyr: ['tv', 'stream'],
  monsterskole: ['tv', 'stream', 'app-pjat'],
  pokalfinale: ['tv'],
};
const modelFor = id => S.model[id] || U.programmodel[id] || 'altid';
const erLive = id => U.live.includes(id);
const streamret = id => {
  const p = program(id);
  return (
    (!FLADERET[id] || FLADERET[id].includes('stream')) && !(p.udloeber && p.udloeber < isoDag())
  );
};
function modelfejl(id, m) {
  if (m !== 'kunflow' && !streamret(id))
    return FLADERET[id]?.includes('stream')
      ? 'Kontrakten er udløbet.'
      : 'Kontrakten dækker ikke streaming.';
  if (erLive(id) && ['digital', 'altid'].includes(m))
    return 'Et liveprogram findes ikke som fil før udsendelsen.';
  return '';
}
// Kan programmet ses on demand lige nu, og hvorfor?
function tilgaengelig(id) {
  const m = modelFor(id),
    p = program(id),
    flow = S.od.find(o => o.prog === id && o.status === 'klar' && o.web);
  if (modelfejl(id, m)) return { nu: false, tekst: modelfejl(id, m) };
  if (flow) return { nu: true, tekst: `Fra udsendelsen kl. ${klok(flow.start)}`, flow };
  if (m === 'kunflow') return { nu: false, tekst: 'Kan kun ses på kanalen' };
  if (!p.qc) return { nu: false, tekst: 'Ikke klar endnu' };
  if (m === 'altid') return { nu: true, tekst: 'Kan altid ses' };
  if (m === 'digital') return { nu: true, tekst: 'Se den før tv' };
  const i = D.kanaler
      .filter(k => k.type === 'tv')
      .flatMap(k => S.webPlan[k.id].filter(x => x.id === id))
      .map(x => x.s)
      .sort((a, b) => a - b),
    f = i.find(s => s <= sendeminut());
  if (m === 'samtidig' && f !== undefined) return { nu: true, tekst: `Vist på tv kl. ${klok(f)}` };
  return {
    nu: false,
    tekst: i.length ? `Kommer kl. ${klok(i.find(s => s > sendeminut()) ?? i[0])}` : 'Ikke planlagt',
  };
}
paa('udsendelse.sluttet.v1', 'stroemmen', d => {
  const m = modelFor(d.program);
  if (m !== 'flow' || modelfejl(d.program, m)) return;
  const auto = valgt('ondemand') === 'afledt';
  S.od.unshift({
    id: 'o' + ++S.nr,
    prog: d.program,
    titel: PROG[d.program].titel,
    kanal: d.kanal,
    start: d.start,
    slut: d.slut,
    t: S.t,
    klar: S.t + (auto ? 10 : 240),
    status: 'behandles',
    klip: auto ? d.indslag : [],
    lyd: true,
  });
  S.od.length = Math.min(S.od.length, 40);
});
paa('ondemand.udgivet.v1', 'forsiden', d => {
  const o = S.od.find(x => x.id === d.id);
  if (!o) return;
  o.web = S.t;
  for (const k of o.klip) {
    const u = k.historie && S.deling[k.historie]?.udg.tv;
    if (u?.status === 'planlagt') {
      u.status = 'udgivet';
      u.udgivet = S.t;
    }
  }
});
paa('ondemand.udgivet.v1', 'tavlen', d =>
  S.tavleBesked.unshift({ t: S.t, tekst: `Strømmen: ${PROG[d.program].titel} er lagt on demand` })
);

// --- Live, overtræk og events -------------------------------------------------------------------
paa('plan.aendret.v1', 'forsiden', d => {
  if (valgt('plan') !== 'faelles') return;
  const dg = d.dag || sendedag();
  S.webUge[dg][d.kanal] = kopi(d.plan);
  if (dg === sendedag()) S.webPlan[d.kanal] = S.webUge[dg][d.kanal];
});
paa('afvikling.forskudt.v1', 'forsiden', d => {
  if (valgt('plan') === 'faelles') {
    S.webPlan[d.kanal] = kopi(d.plan);
    S.webUge[sendedag()][d.kanal] = S.webPlan[d.kanal];
  }
});
paa('afvikling.forskudt.v1', 'tavlen', d =>
  S.tavleBesked.unshift({
    t: S.t,
    tekst: `Masten: ${KAN[d.kanal].navn} har fået nye tider efter ${PROG[d.program].titel}`,
  })
);
const strategiFor = k => S.strategi[k] || 'anker';
// Beregner resten af aftenen, når live trækker ud. Ændrer ikke noget.
function beregnAften(kanal, strategi = strategiFor(kanal), traek = S.traek[kanal] || {}) {
  const plan = S.planer[kanal],
    ud = [];
  let t = 0;
  plan.forEach((x, i) => {
    const len = slutTid(plan, i) - x.s,
      ekstra = strategi === 'flyt' ? 0 : traek[x.s] || 0,
      p = PROG[x.id];
    let ny = Math.max(x.s, t),
      nl = len + ekstra,
      st = ny === x.s ? 'plan' : 'forskudt';
    // Et ankerpunkt, som live allerede har overhalet, må vige for det næste. Live viger aldrig.
    if (
      strategi === 'anker' &&
      !ekstra &&
      !(U.ankre.includes(x.id) && (ny === x.s || erLive(x.id)))
    ) {
      const a = plan.slice(i + 1).find(y => U.ankre.includes(y.id)),
        plads = a ? a.s - ny : Infinity;
      if (nl > plads) {
        if (p.flex && plads >= 15) {
          nl = plads;
          st = 'forkortet';
        } else {
          ud.push({ ...x, len, ny, nl: 0, st: 'udgår' });
          return;
        }
      }
    }
    if (i === plan.length - 1) nl = SLUT - ny;
    if (nl <= 0) {
      ud.push({ ...x, len, ny, nl: 0, st: 'udgår' });
      return;
    }
    ud.push({
      ...x,
      len,
      ny,
      nl,
      st: ekstra ? 'overtræk' : traek[x.s] ? 'flyttet' : st,
      ekstra: traek[x.s] || 0,
    });
    t = ny + nl;
  });
  return ud;
}
function planAf(r) {
  const ud = [];
  let t = START_SENDEDAG;
  for (const x of r.filter(y => y.nl > 0)) {
    if (x.ny > t) ud.push({ s: t, id: 'udfyld' });
    ud.push({ s: x.ny, id: x.id });
    t = x.ny + x.nl;
  }
  return ud;
}
function indsaet(plan, s, len, id) {
  const ud = [],
    e = s + len;
  plan.forEach((x, i) => {
    const b = slutTid(plan, i);
    if (b <= s || x.s >= e) return ud.push(x);
    if (x.s < s) ud.push(x);
    if (b > e) ud.push({ s: e, id: b - e >= 15 ? x.id : 'udfyld' });
  });
  ud.push({ s, id });
  return ud.sort((a, b) => a.s - b.s);
}
function anvendAften(kanal) {
  const r = beregnAften(kanal),
    o = r.find(x => x.ekstra),
    st = strategiFor(kanal),
    nyPlan = planAf(r);
  const send = (k, plan) => {
    S.mastPlan[k] = plan;
    S.mastUge[sendedag()][k] = plan;
    S.afvig[k] = st;
    udsend(
      'afvikling.forskudt.v1',
      {
        kanal: k,
        plan: kopi(plan),
        program: o ? o.id : 'udfyld',
        minutter: o ? o.ekstra : 0,
        regel: st,
      },
      `${KAN[k].navn}: ${o ? PROG[o.id].titel + ' trækker ud ' + o.ekstra + ' min.' : 'tilbage til planen'}`
    );
  };
  send(kanal, nyPlan);
  if (st === 'flyt' && o && kanal !== 'nu')
    send('nu', indsaet(S.planer.nu, o.s + o.len, o.ekstra, o.id));
}
// Tv-tider i guiden, som ikke passer med det, Masten sender resten af døgnet
const guidefejl = () =>
  D.kanaler
    .filter(k => k.type === 'tv')
    .reduce(
      (n, k) =>
        n +
        S.mastPlan[k.id].filter(
          x =>
            x.s > sendeminut() &&
            x.id !== 'udfyld' &&
            !S.webPlan[k.id].some(y => y.s === x.s && y.id === x.id)
        ).length,
      0
    );

const optaget = (res, dag, undtagen) =>
  U.bookinger.find(b => b.res === res && b.dag === dag)?.til ||
  U.begivenheder.find(
    b =>
      b.id !== undtagen &&
      b.dag === dag &&
      S.events[b.id].status === 'godkendt' &&
      Object.values(S.events[b.id].res).includes(res)
  )?.navn;
function eventtjek(b) {
  const e = S.events[b.id],
    ud = [],
    n = { billede: 'billedproduktion', signal: 'signalvej', kontrol: 'kontrolrum' },
    akut = b.type === 'Uvarslet';
  for (const k of akut ? ['billede', 'signal'] : ['billede', 'signal', 'kontrol']) {
    if (!e.res[k]) ud.push(['Produktion', `Vælg ${n[k]}`]);
    else {
      const o = optaget(e.res[k], b.dag, b.id);
      if (o) ud.push(['Produktion', `${RES[e.res[k]].navn} er optaget: ${o}`]);
    }
  }
  if (e.res.kontrol === 'paastedet' && !['ob1', 'ob2'].includes(e.res.billede))
    ud.push(['Produktion', 'Kontrolrum i vognen kræver OB 1 eller OB 2']);
  if (!e.tv && !e.radio && !e.stream) ud.push(['Flader', 'Vælg mindst én direkte flade']);
  if (e.efter === 'helt' && !b.ret.helt)
    ud.push(['Rettigheder', 'Hele eventet må ikke vises bagefter']);
  if (e.some && !b.ret.some) ud.push(['Rettigheder', 'Aftalen dækker ikke sociale medier']);
  if (!e.strategi) ud.push(['Plan B', 'Vælg, hvad der sker, hvis det trækker ud']);
  return ud;
}
const eventpris = b =>
  Object.values(S.events[b.id].res).reduce((a, r) => a + (RES[r]?.pris || 0), 0);
const eventstart = b =>
  b.type === 'Uvarslet' && b.dag === 0 ? Math.max(b.start, sendeminut() + 10) : b.start;
paa('begivenhed.planlagt.v1', 'tavlen', d => {
  const b = EVENT[d.event],
    e = S.events[b.id],
    dg = dagOm(b.dag, 0);
  if (dg !== sendedag()) {
    S.tavleBesked.unshift({
      t: S.t,
      tekst: `Nøgleskabet: ${b.navn} er lagt i planen for ${DAG_BY_ID[dg].navn.toLowerCase()}`,
    });
  }
  for (const k of [e.tv, e.radio].filter(Boolean)) {
    S.ugePlan[dg][k] = indsaet(S.ugePlan[dg][k], d.start, b.len, b.prog);
    if (dg === sendedag()) {
      S.planer[k] = S.ugePlan[dg][k];
      if (e.tv === k) S.strategi[k] = e.strategi;
    }
    udsend(
      'plan.aendret.v1',
      { dag: dg, kanal: k, plan: kopi(S.ugePlan[dg][k]) },
      `${KAN[k].navn} (${DAG_BY_ID[dg].kort.toLowerCase()}) kl. ${klok(d.start)}: ${PROG[b.prog].titel}`
    );
  }
});
paa('begivenhed.planlagt.v1', 'stroemmen', d => {
  const b = EVENT[d.event],
    e = S.events[b.id];
  if (e.stream)
    S.livestreams.push({ event: b.id, start: d.start, slut: d.start + b.len, dag: b.dag });
});
paa('begivenhed.planlagt.v1', 'forsiden', d => {
  if (S.events[d.event].blog)
    S.blogs.push({ event: d.event, start: d.start, dag: EVENT[d.event].dag });
});
paa('begivenhed.planlagt.v1', 'pulten', d => {
  const b = EVENT[d.event];
  S.historier.unshift({
    id: 'h' + ++S.nr,
    titel: b.navn,
    region: b.region,
    sektion: PROG[b.prog].genre === 'Sport' ? 'Sport' : 'Samfund',
    status: 'ide',
    forfatter: 'journalist',
    sek: 120,
    manchet: b.om,
    tekst: '',
  });
});
const livenu = () =>
  S.livestreams.filter(
    l =>
      dagOm(l.dag, 0) === sendedag() &&
      sendeminut() >= l.start &&
      sendeminut() < l.slut + (S.traek[S.events[l.event].tv]?.[l.start] || 0)
  );

// --- Tilgængelighed, sendekæde og nødplaner -----------------------------------------------------
const NOED = byId(PF.noedplaner),
  TJ = byId(PF.tjenester);
// Med krydsforbindelser kan hvert led hente signal fra begge ben. Uden skal ét ben være helt.
const kaedeOk = () => {
  const f = S.kaede.fejl,
    l = PF.kaede.map(k => [!f[k.id + 'a'], !f[k.id + 'b']]);
  return S.kaede.kryds ? l.every(x => x[0] || x[1]) : l.every(x => x[0]) || l.every(x => x[1]);
};
// klar | bestilt | mangler | ikke (tjenesten giver ikke mening for programmet)
function tjeneste(id, t) {
  const p = program(id),
    x = S.tilg[id]?.[t];
  if (t === 'opl' && !PF.fremmedTale.includes(id)) return 'ikke';
  if (['doegnet', 'udfyld', 'kartoffel', 'pjatsover', 'traktor'].includes(id) && t === 'syn')
    return 'ikke';
  if (x) return x.status;
  return (
    t === 'tekst'
      ? p.tekst
      : t === 'syn'
        ? PF.harSyn.includes(id)
        : t === 'tegn'
          ? PF.harTegn.includes(id)
          : p.tekst
  )
    ? 'klar'
    : 'mangler';
}
function daekning(t, kanaler = ['et', 'nu', 'lup']) {
  let a = 0,
    b = 0;
  for (const k of kanaler)
    S.planer[k].forEach((x, i, l) => {
      const s = Math.max(1020, x.s),
        e = Math.min(1440, slutTid(l, i)),
        st = tjeneste(x.id, t);
      if (e > s && st !== 'ikke') {
        b += e - s;
        if (st === 'klar') a += e - s;
      }
    });
  return b ? (a / b) * 100 : 0;
}
paa('tilgaengelighed.klar.v1', 'tavlen', d =>
  S.tavleBesked.unshift({
    t: S.t,
    tekst: `Tolken: ${TJ[d.tjeneste].navn.toLowerCase()} til ${PROG[d.program].titel} er klar`,
  })
);
paa('noedplan.aktiveret.v1', 'tavlen', d =>
  S.tavleBesked.unshift({ t: S.t, tekst: `Masten: nødplan ${d.plan.toUpperCase()} er i brug` })
);
paa('noedplan.aktiveret.v1', 'vagttaarnet', d =>
  sag(`Nødplan ${d.plan.toUpperCase()}: ${NOED[d.plan].navn}`, 'masten')
);
paa('noedplan.afsluttet.v1', 'vagttaarnet', () =>
  S.sager
    .filter(x => /^Nødplan/.test(x.titel) && !x.lukket)
    .forEach(x => {
      x.lukket = S.t;
      x.aarsag = 'Plan afsluttet';
    })
);
paa('analyse.klar.v1', 'pulten', d => {
  if (d.historie) {
    const l = (S.citater[d.historie] ??= []);
    if (!l.includes(d.tekst)) l.push(d.tekst);
  }
});
paa('analyse.klar.v1', 'tolken', d => {
  if (d.til === 'tolken') (S.tilg[d.program] ??= {}).udkast = true;
});

// --- Laboratoriet: samme aften, forskellige valg ---------------------------------------------------
function koerAften(valg) {
  const gemt = S;
  S = frisk();
  S.valg = { ...valg };
  const m = {},
    til = t => {
      while (S.t < t) minut();
    },
    H = 'h3';
  try {
    for (const u of U.udgavetyper) {
      lavUdgave(H, u.id, materialer(H, u.id).find(x => harRet(x, u.id))?.id);
      udgivUdgave(H, u.id);
    }
    m.arbejde = Object.values(S.deling[H].udg).reduce((a, u) => a + u.min, 0);
    til(5);
    saetDrift('forsiden', true);
    til(8);
    retKerne(H, ...U.kerner[H].rettelse);
    til(12);
    S.planer.lup.find(x => x.id === 'gartenhaus').id = 'mosen';
    udsend('plan.aendret.v1', { kanal: 'lup', plan: kopi(S.planer.lup) }, 'Ændring på DPS Lup');
    til(25);
    saetDrift('forsiden', false);
    til(68);
    m.forkerte = Object.entries(S.deling[H].udg).filter(
      ([k, u]) => u.status === 'udgivet' && foraeldet(H, k)
    ).length;
    til(100);
    S.traek.et = { 1160: 15 };
    S.strategi.et = 'skub';
    anvendAften('et');
    til(105);
    m.guide = guidefejl();
    til(365);
    const o = S.od.find(x => x.prog === 'kvart' && x.kanal === 'et');
    m.ondemand = o?.web ? o.web - 85 : null;
    m.klip = o?.web ? o.klip.length : 0;
    m.tabt = S.tabt;
  } finally {
    S = gemt;
  }
  return m;
}

// --- Ét simuleret minut ------------------------------------------------------------
function minut() {
  S.t++;
  const m = sendeminut();
  if (m === START_SENDEDAG) {
    const dg = sendedag();
    S.planer = S.ugePlan[dg];
    S.mastPlan = S.mastUge[dg];
    S.webPlan = S.webUge[dg];
    S.traek = {};
    S.afvig = {};
    S.reserveAuto = {};
  }
  if (S.nede.masten === undefined)
    for (const k of D.kanaler) {
      const plan = S.mastPlan[k.id],
        i = plan.findIndex(x => x.s === m);
      if (i < 0) continue;
      if (i > 0 && k.type !== 'lokal' && S.reserveAuto[k.id] === undefined && !S.reserve[k.id]) {
        const f = plan[i - 1];
        udsend(
          'udsendelse.sluttet.v1',
          {
            kanal: k.id,
            program: f.id,
            start: f.s,
            slut: x0(plan, i),
            indslag:
              f.id === 'kvart'
                ? S.koereplan
                    .filter(y => !y.fast)
                    .map(y => ({
                      historie: y.h,
                      titel: y.h ? S.historier.find(h => h.id === y.h)?.titel : y.navn,
                      sek: y.sek,
                    }))
                : f.id === 'kvartoverseks'
                  ? boernenyt()
                      .slice(0, 3)
                      .map(n => ({ historie: '', titel: n.titel, sek: 110 }))
                  : [],
          },
          `${PROG[f.id].titel} er slut på ${k.navn}`
        );
      }
      delete S.reserveAuto[k.id];
      if (k.type === 'lokal') continue;
      const x = plan[i],
        p = program(x.id),
        stop = tjek(x.id, x.s, slutTid(plan, i) - x.s, k.id).find(y =>
          /Rettighed|visninger|kontrol/.test(y.t)
        );
      if (stop) {
        S.reserveAuto[k.id] = x.s;
        udsend(
          'udsendelse.afbrudt.v1',
          { kanal: k.id, program: x.id, grund: stop.t },
          `${k.navn} viser Pausekartoflen. ${stop.t}`
        );
      } else
        udsend(
          'udsendelse.startet.v1',
          { kanal: k.id, program: x.id },
          `${p.titel} er gået i luften på ${k.navn}`
        );
    }
  if (
    S.t % 17 === 0 &&
    S.tip.filter(x => x.status === 'ny').length < 6 &&
    S.nede.kilden === undefined
  ) {
    const x = D.start.tip[S.tipNaeste++ % D.start.tip.length];
    S.tip.unshift({ ...kopi(x), id: 't' + ++S.nr, status: 'ny', set: {}, modt: S.t });
    S.tip.length = Math.min(S.tip.length, 20);
  }
  if (S.t % 26 === 0 && S.nede.postkassen === undefined)
    nyKlage(kopi(D.start.klagepulje[S.klageNaeste++ % D.start.klagepulje.length]));
  for (const [id, x] of Object.entries(S.tilg))
    for (const [t, y] of Object.entries(x))
      if (y.status === 'bestilt' && S.t >= y.klar) {
        y.status = 'klar';
        if (t === 'tekst') saetProg(id, { tekst: true });
        udsend(
          'tilgaengelighed.klar.v1',
          { program: id, tjeneste: t },
          `${TJ[t].navn} til ${PROG[id].titel} er klar`
        );
      }
  if (S.t % 4 === 0) S.spillet += 2;
  for (const j of Object.values(S.jobs))
    if (j.koerer) {
      j.pct = Math.min(100, j.pct + 12);
      if (j.pct === 100) {
        j.koerer = false;
        j.trin = j.naeste;
      }
    }
  if (valgt('integration') === 'batch' && sendeminut() % 30 === 0 && S.koe.batch) {
    const k = S.koe.batch;
    delete S.koe.batch;
    k.forEach(h0 => fordel(S.log.find(x => x.nr === h0.nr) || h0));
  }
  if (S.nede.stroemmen === undefined)
    for (const o of S.od)
      if (o.status === 'behandles' && S.t >= o.klar) {
        o.status = 'klar';
        udsend(
          'ondemand.udgivet.v1',
          { id: o.id, program: o.prog },
          `${o.titel} kan ses on demand`
        );
      }
}

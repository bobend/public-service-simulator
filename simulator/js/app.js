// Skal, startside, dokumenter, ruter og scenarier.
const SCENARIER = [
  {
    id: 'deling',
    titel: 'Én historie, fire flader',
    om: 'Lav udgaver til web, tv, radio og sociale medier. Ret en fejl, og se, hvem der følger med.',
    ui: { pulten: 'deling', delt: 'h1' },
    trin: [
      ['historie.godkendt.v1', 'Skift til redaktionschef, og godkend kernen', 'pulten'],
      ['udgave', 'Lav alle udgaver, og læg mærke til rettighederne', 'pulten'],
      ['udgivet:web', 'Udgiv artiklen', 'pulten'],
      ['udgivet:some', 'Udgiv en udgave til sociale medier', 'pulten'],
      ['kerne.rettet.v1', 'Ret prisen i kernen', 'pulten'],
    ],
  },
  {
    id: 'ondemand',
    titel: 'Fra flow til on demand',
    om: 'Kvart i Syv bliver til et helt program, klip og lyd, få minutter efter udsendelsen.',
    ui: { tavle: 'udgiv', uprog: 'grundlag' },
    trin: [
      [
        'udgivelse.aendret.v1',
        'Skift til kanalplanlægger, og giv et program en ny model',
        'tavlen',
      ],
      [
        'udsendelse.sluttet.v1',
        'Sæt farten på 10×, og vent på, at et program slutter',
        'stroemmen',
      ],
      ['ondemand.udgivet.v1', 'Se programmet blive lagt on demand', 'stroemmen'],
    ],
  },
  {
    id: 'event',
    titel: 'Planlæg pokalfinalen',
    om: 'Vælg flader, vogne og plan B til et live event i aften.',
    ui: { nskab: 'events', event: 'pokal' },
    trin: [
      [
        'begivenhed.planlagt.v1',
        'Udfyld eventplanen, og godkend den som kanalplanlægger',
        'noegleskabet',
      ],
      ['traek', 'Lad finalen trække ud', 'masten'],
      ['afvikling.forskudt.v1', 'Vælg en regel, og send nye tider som vagthavende', 'masten'],
    ],
  },
  {
    id: 'tilg',
    titel: 'Alle skal kunne være med',
    om: 'Bestil synstolkning og tegnsprog, og prøv derefter afspilleren som seer.',
    ui: { tolk: 'daek', tolkkan: 'et' },
    trin: [
      ['tilgbestilt', 'Skift til tilgængelighedsredaktør, og bestil en tjeneste', 'tolken'],
      ['seer:opl', 'Slå oplæste undertekster til under "Prøv som seer"', 'tolken'],
    ],
  },
  {
    id: 'raa',
    titel: 'Fra råbånd til citat',
    om: 'Søg i tale og billeder, ret det, maskinen hørte forkert, og send citatet til Pulten.',
    ui: { bis: 'raa', bklip: 'faergen', bq: '' },
    trin: [
      ['analyseret', 'Find det usikre sted i udskriften, og ret det', 'bisidderen'],
      ['analyse.klar.v1', 'Send et citat til Pulten', 'bisidderen'],
    ],
  },
  {
    id: 'sort',
    titel: 'Sort skærm',
    om: 'Bryd sendekæden, tag en nødsendeplan i brug, og få kanalerne i luften igen.',
    ui: { mast: 'kaede', npl: 'n4' },
    trin: [
      ['kaedebrud', 'Skift til vagthavende, og afbryd begge ben i samme led', 'masten'],
      ['kaedehel', 'Genopret kæden', 'masten'],
      ['noedplan.aktiveret.v1', 'Tag en nødsendeplan i brug', 'masten'],
      ['noedplan.afsluttet.v1', 'Følg trinene, og vend tilbage til normal', 'masten'],
    ],
  },
  {
    id: 'bavn',
    titel: 'Når alt andet er væk',
    om: 'Prøv LoRa-nettet uden fiber, mobilnet og strøm, og se, hvor mange der stadig nås.',
    ui: { bavnf: 'net' },
    trin: [
      ['bavnproeve', 'Skift til vagthavende, og send en prøve', 'bavnen'],
      ['bavnfejl', 'Slå en fejl til, og send en prøve til', 'bavnen'],
    ],
  },
  {
    id: 'boern',
    titel: 'Samme nyhed til børn',
    om: 'Lav en børneudgave af en historie, og se den på Halvstor en halv time før de voksnes nyheder.',
    ui: { pulten: 'deling', delt: 'h3', enhed: 'web', side: 'halvstor' },
    trin: [
      ['udgave', 'Lav en børneudgave i Pulten', 'pulten'],
      ['udgivet:boern', 'Skift til redaktionschef, og udgiv børneudgaven', 'pulten'],
      ['halvstor', 'Åbn historien på Halvstor', 'flader'],
    ],
  },
  {
    id: 'air',
    titel: 'Giv DPS et ansigt',
    om: 'Se logo, kanalmærker og on air-grafik i bevægelse, og hils på figurerne på øen Pjat.',
    ui: { dman: 'air', enhed: 'web', side: 'pjat', pjfig: '' },
    trin: [
      ['air:navneskilt', 'Afspil et navneskilt under "On air"', 'design'],
      ['pjat', 'Hils på en figur på øen Pjat', 'flader'],
    ],
  },
  {
    id: 'lab',
    titel: 'Prøv en anden arkitektur',
    om: 'Skift ét arkitekturvalg, og mål, hvad det gør ved aftenen.',
    trin: [
      ['valgt', 'Vælg noget andet end målarkitekturen', 'laboratorium'],
      ['koert', 'Kør aftenen igennem', 'laboratorium'],
    ],
  },
  {
    id: 'tip',
    titel: 'Fra tip til forside',
    om: 'Følg en historie gennem kildekontrol, skrivning, godkendelse og udgivelse.',
    trin: [
      ['tip.verificeret.v1', 'Kontrollér et tip, og opret et udkast', 'kilden'],
      ['tilGodk', 'Skriv brødtekst, og send til godkendelse', 'pulten'],
      ['historie.godkendt.v1', 'Skift rolle til redaktionschef, og godkend', 'pulten'],
      ['historie.udgivet.v1', 'Udgiv historien på web og apps', 'forsiden'],
    ],
  },
  {
    id: 'udloebet',
    titel: 'Den udløbne serie',
    om: 'Das Gartenhaus er på planen i aften, men kontrakten er udløbet.',
    trin: [
      ['rettighed.aendret.v1', 'Forlæng kontrakten på Das Gartenhaus', 'hjemmel'],
      ['koebt', 'Køb nye visninger til programmet', 'hjemmel'],
      ['faktura.godkendt.v1', 'Godkend fakturaen', 'husholdningen'],
    ],
  },
  {
    id: 'saltvand',
    titel: 'Ny serie til skærmen',
    om: 'Saltvand er lige leveret. Den skal kontrolleres, tekstes og planlægges.',
    trin: [
      ['medie.klar.v1', 'Kontrollér lyd og undertekster på Saltvand', 'vaerkstedet'],
      ['plan:saltvand', 'Skift rolle til kanalplanlægger, og læg Saltvand på en kanal', 'tavlen'],
    ],
  },
  {
    id: 'nedbrud',
    titel: 'En dag uden Rørposten',
    om: 'Tag rygraden ned, arbejd videre, og se køen blive afviklet.',
    trin: [
      ['nede:roerposten', 'Tag Rørposten ned', 'vagttaarnet'],
      [
        'plan.aendret.v1',
        'Skift et program som kanalplanlægger. Masten kører den gamle plan',
        'tavlen',
      ],
      ['oppe:roerposten', 'Genopret Rørposten, og se køen forsvinde', 'vagttaarnet'],
    ],
  },
  {
    id: 'varsel',
    titel: 'Varsling til hele landet',
    om: 'To personer skal samarbejde om at afbryde alle kanaler.',
    trin: [
      ['varsel', 'Skift til vagthavende, og opret en meddelelse', 'sirenen'],
      ['beredskab.aktiveret.v1', 'Skift til redaktionschef, og frigiv den', 'sirenen'],
      [
        'beredskab.afblaest.v1',
        'Se Masten, og afblæs derefter varslingen som vagthavende',
        'sirenen',
      ],
    ],
  },
  {
    id: 'vejr',
    titel: 'Torsdag i Rigsdagen',
    om: 'Find 90 mandater til næste uges vejr.',
    trin: [
      ['vejr.vedtaget.v1', 'Sammensæt et vejr med flertal, og registrér forliget', 'vejrhanen'],
      [
        'henvendelse.besvaret.v1',
        'Skift til publikumskontakt, og besvar en henvendelse',
        'postkassen',
      ],
    ],
  },
];
const scenTrin = () => {
  const s = SCENARIER.find(x => x.id === S.scenarie?.id);
  if (!s) return null;
  let n = 0;
  while (n < s.trin.length && S.gjort[s.trin[n][0]] > S.scenarie.fra) n++;
  return { s, n };
};
GOER.scenarie = d => {
  S.scenarie = { id: d.id, fra: S.nr };
  const s = SCENARIER.find(x => x.id === d.id);
  Object.assign(S.ui, s.ui);
  if (s.id === 'udloebet') S.ui.kontrakt = 'gartenhaus';
  location.hash = s.trin[0][2];
};
GOER.slutScenarie = () => {
  S.scenarie = null;
};

const rute = () => {
  const h = location.hash.slice(1);
  return SYS[h] ||
    DOK[h] ||
    [
      'systemkort',
      'flader',
      'wiki',
      'arkitektur',
      'organisation',
      'laboratorium',
      'design',
    ].includes(h)
    ? h
    : 'overblik';
};
const nede = id =>
  S.nede[id] !== undefined &&
  (besked(`${SYS[id].navn} er nede. Genopret systemet i Vagttårnet.`, 'fejl'), true);
// sendezone: Masten, Sirenen og Bavnen har deres eget login, så beredskabet virker uden Portvagten
function maa(roller, hvad, sendezone = false) {
  if (!sendezone && nede('portvagten')) return false;
  if (roller.includes(S.rolle)) return true;
  besked(`${ROL[S.rolle].titel.split(',')[0]} har ikke adgang til at ${hvad}.`, 'fejl', roller[0]);
  return false;
}
let beskedTimer;
function besked(t, slags = '', skift) {
  const el = document.getElementById('besked');
  el.className = 'besked vis ' + slags;
  el.innerHTML = `<span>${esc(t)}</span>${skift ? knap('rolle', 'Skift til ' + esc(ROL[skift].navn), { id: skift }, 'lille') : ''}`;
  clearTimeout(beskedTimer);
  beskedTimer = setTimeout(() => el.classList.remove('vis'), skift ? 9000 : 5000);
}
GOER.rolle = d => {
  S.rolle = d.id;
  document.getElementById('besked').classList.remove('vis');
};
GOER.fane = d => {
  S.ui[d.navn] = d.v;
};
GOER.aaben = d => {
  S.ui[d.k] = d.v;
};
FELT.ui = (d, v) => {
  S.ui[d.k] = v;
};
GOER.fart = d => {
  S.fart = +d.v;
};
GOER.menu = () => document.body.classList.toggle('menu');
GOER.nulstil = () => {
  if (S.ui.sikker) {
    nulstil();
    location.hash = 'overblik';
    besked('Simulatoren er begyndt forfra.');
  } else {
    S.ui.sikker = true;
    setTimeout(() => {
      S.ui.sikker = false;
      tegnMenu();
    }, 4000);
  }
};

VIEW.overblik = () => {
  const kf = konflikter().filter(x => x.tjek.some(t => t.fejl)),
    g = S.historier.filter(h => h.status === 'godkendelse').length,
    k = S.klager.filter(x => x.status === 'ny').length,
    f = S.fakturaer.filter(x => x.status === 'ny').length,
    n = Object.keys(S.nede).length,
    u = (S.klarTilForside || []).length;
  const opg = [
    [kf.length, 'program kan ikke sendes', 'programmer kan ikke sendes', 'tavlen'],
    [g, 'historie venter på godkendelse', 'historier venter på godkendelse', 'pulten'],
    [u, 'historie er klar til udgivelse', 'historier er klar til udgivelse', 'forsiden'],
    [
      S.tip.filter(x => x.status === 'ny').length,
      'tip skal kontrolleres',
      'tip skal kontrolleres',
      'kilden',
    ],
    [k, 'borger venter på svar', 'borgere venter på svar', 'postkassen'],
    [f, 'faktura venter', 'fakturaer venter', 'husholdningen'],
    [n, 'system er nede', 'systemer er nede', 'vagttaarnet'],
  ].filter(x => x[0]);
  return `<div class="hjem"><div class="intro"><h1>På sendefladen lige nu</h1><p>Dansk Public Service er en opdigtet broadcaster i et Danmark, hvor vejret vedtages om torsdagen. Brug den til at prøve arkitekturidéer: Vælg et forløb, eller skift arkitekturen i Laboratoriet.</p></div>${vaeg()}</div>
  <div class="to bred"><section><h2>Prøv et forløb</h2><div class="forloeb">${SCENARIER.map(s => `<button type="button" data-do="scenarie" data-id="${s.id}"><b>${esc(s.titel)}</b><span>${esc(s.om)}</span></button>`).join('')}</div></section>
  <section><h2>Det venter på nogen</h2><ul class="opgaver">${opg.map(o => `<li><a href="#${o[3]}"><strong>${o[0]}</strong><span>${o[0] === 1 ? o[1] : o[2]}</span></a></li>`).join('')}</ul><h2>Sidste nyt fra Rørposten</h2><ul class="log">${
    S.log
      .slice(0, 6)
      .map(h => `<li><time>${tidspunkt(h.t)}</time>${esc(h.tekst)}</li>`)
      .join('') || '<li>Ingen hændelser endnu.</li>'
  }</ul></section></div>`;
};
VIEW.wiki = () => dokSide('wiki/README.md');
VIEW.arkitektur = () => dokSide('arkitektur/README.md');
function dokSide(f) {
  const m = f.split('/')[0],
    l = Object.keys(D.docs)
      .filter(x => x.startsWith(m + '/'))
      .sort(
        (a, b) =>
          (a.includes('README') ? -1 : b.includes('README') ? 1 : 0) ||
          a.split('/').length - b.split('/').length ||
          dokTitel(a).localeCompare(dokTitel(b), 'da')
      );
  return `<div class="dok"><nav aria-label="Sider">${l.map(x => `<a href="#${dokId(x)}"${x === f ? ' aria-current="page"' : ''}>${esc(dokTitel(x))}</a>`).join('')}</nav><article class="md">${md(D.docs[f], f)}</article></div>`;
}

const SIDEHOVED = {
  design: ['Designmanual', 'Logo, kanalmærker, farver og det, seerne møder mellem programmerne.'],
  systemkort: [
    'Systemkort',
    `De ${D.systemer.length} systemer i otte domæner. De fleste taler sammen gennem Rørposten.`,
  ],
  flader: ['Web og apps', 'Sådan møder borgerne DPS lige nu.'],
  organisation: ['Organisation', 'Hvem gør hvad, hvor store er de, og hvem ejer systemerne?'],
  laboratorium: [
    'Laboratoriet',
    'Skift arkitekturvalg, og se, hvad de gør ved en almindelig torsdag.',
  ],
};
const fokusSpor = (boks, akt) => {
  if (!akt || !boks.contains(akt)) return null;
  if (akt.id)
    return {
      id: akt.id,
      sel: 'selectionStart' in akt ? [akt.selectionStart, akt.selectionEnd] : null,
    };
  let q = akt.tagName.toLowerCase();
  if (akt.dataset.do)
    q = [...akt.attributes]
      .filter(a => a.name.startsWith('data-'))
      .map(a => `[${a.name}="${CSS.escape(a.value)}"]`)
      .join('');
  else if (akt.tagName === 'A' && akt.getAttribute('href'))
    q = `a[href="${CSS.escape(akt.getAttribute('href'))}"]`;
  const alle = [...boks.querySelectorAll(q)],
    idx = alle.indexOf(akt);
  return idx >= 0 ? { q, idx } : null;
};
const genskabFokus = (boks, spor) => {
  if (!spor) return;
  const e = spor.id ? document.getElementById(spor.id) : boks.querySelectorAll(spor.q)[spor.idx];
  e?.focus({ preventScroll: true });
  if (spor.sel && spor.sel[0] !== null)
    try {
      e.setSelectionRange(...spor.sel);
    } catch {
      /* ikke et tekstfelt */
    }
};
let sidst = '',
  sidstHtml = '',
  sidstFane = '',
  sidstMenu = '',
  sidstUr = '',
  sidstScen = '',
  sidstLab = '';
function tegnMenu() {
  const r = rute(),
    a = (id, n, x = '') =>
      `<a href="#${id}"${r === id || (id === 'wiki' && r.startsWith('d-wiki')) || (id === 'arkitektur' && r.startsWith('d-arkitektur')) ? ' aria-current="page"' : ''}>${esc(n)}${x}</a>`;
  const mh = `<div>${a('overblik', 'Overblik')}${a('wiki', 'Wiki')}${a('arkitektur', 'Arkitektur')}${a('organisation', 'Organisation')}${a('systemkort', 'Systemkort')}${a('laboratorium', 'Laboratoriet', afviger().length ? '<i class="prik gul" title="Afviger fra målarkitekturen"></i>' : '')}${a('flader', 'Web og apps')}${a('design', 'Designmanual')}</div>${D.domaener
    .map(
      d =>
        `<div><h2>${esc(d.navn)}</h2>${D.systemer
          .filter(s => s.dom === d.id)
          .map(s =>
            a(
              s.id,
              s.navn,
              S.nede[s.id] !== undefined
                ? '<i class="prik" title="Nede"></i>'
                : s.sim
                  ? ''
                  : '<small>beskrevet</small>'
            )
          )
          .join('')}</div>`
    )
    .join(
      ''
    )}<div>${knap('nulstil', S.ui.sikker ? 'Klik igen for at nulstille' : 'Begynd forfra', {}, 'stille')}</div>`;
  if (mh !== sidstMenu) {
    const n = document.getElementById('menu'),
      fp = fokusSpor(n, document.activeElement);
    n.innerHTML = mh;
    sidstMenu = mh;
    genskabFokus(n, fp);
  }
}
function tegnTop() {
  const d = dato(),
    uh = `<b>${tidspunkt(S.t)}</b><span>${['Søndag', 'Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag'][d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}</span>`;
  if (uh !== sidstUr) {
    document.getElementById('ur').innerHTML = uh;
    sidstUr = uh;
  }
  document.querySelectorAll('#fart button').forEach(b => {
    const p = String(+b.dataset.v === S.fart);
    if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p);
  });
  const r = document.getElementById('rolle');
  if (document.activeElement !== r || r.value !== S.rolle) r.value = S.rolle;
  const st = scenTrin(),
    el = document.getElementById('scen'),
    maal = st && st.n < st.s.trin.length ? st.s.trin[st.n][2] : '';
  const sh = st
    ? `<b>${esc(st.s.titel)}</b>${st.n === st.s.trin.length ? '<span>Forløbet er gennemført. Se sporene i Rørposten.</span><a class="knap lille" href="#roerposten">Åbn Rørposten</a>' : `<span>Trin ${st.n + 1} af ${st.s.trin.length}: ${esc(st.s.trin[st.n][1])}</span>${rute() !== maal ? `<a class="knap lille" href="#${maal}">Gå til ${esc(SYS[maal]?.navn || SIDEHOVED[maal]?.[0] || 'Overblik')}</a>` : ''}`}${knap('slutScenarie', 'Afslut', {}, 'lille stille')}`
    : '';
  if (sh !== sidstScen) {
    const fp = fokusSpor(el, document.activeElement);
    el.innerHTML = sh;
    sidstScen = sh;
    genskabFokus(el, fp);
  }
  el.hidden = !st;
  const lv = afviger(),
    le = document.getElementById('labnote'),
    lh = lv.length
      ? `<span>Du prøver: ${esc(lv.map(a => valgnavn(S.valg, a.id)).join(', '))}</span><a href="#laboratorium">Åbn Laboratoriet</a>`
      : '';
  le.hidden = !lv.length || rute() === 'laboratorium';
  if (lh !== sidstLab) {
    const fp = fokusSpor(le, document.activeElement);
    le.innerHTML = lh;
    sidstLab = lh;
    genskabFokus(le, fp);
  }
}
function tegn(tving) {
  const r = rute(),
    m = document.getElementById('main'),
    s = SYS[r],
    dokf = DOK[r];
  tegnMenu();
  tegnTop();
  let h;
  if (dokf) h = dokSide(dokf);
  else if (s) {
    const er = drift(s.id),
      hoved = `<header class="hoved" style="--df:var(--d-${s.dom})"><div><h1>${esc(s.navn)}</h1><p>${esc(s.kort)}</p></div><a href="#systemkort" data-do="aaben" data-k="ksys" data-v="${s.id}">Se i systemkort</a></header>`;
    h =
      hoved +
      (er === 'nede' && s.id !== 'vagttaarnet'
        ? `<section class="udfald"><h2>${esc(s.navn)} svarer ikke</h2><p>Systemet blev taget ned kl. ${tidspunkt(S.nede[s.id])}. ${S.koe[s.id]?.length ? `${S.koe[s.id].length} hændelser venter i kø.` : 'Der er ingen hændelser i kø.'}</p>${knap('op', 'Genopret ' + esc(s.navn), { id: s.id }, 'primaer')}</section>`
        : `<div class="ind">${
            er === 'berørt'
              ? `<p class="note obs">Systemet kører, men ${esc(
                  s.deps
                    .filter(d => S.nede[d] !== undefined)
                    .map(d => SYS[d].navn)
                    .join(' og ')
                )} er nede. Noget kan være forsinket.</p>`
              : ''
          }${VIEW[s.id] ? VIEW[s.id]() : `<section class="kort"><p class="note">${esc(s.navn)} er beskrevet i arkitekturen, men har endnu ikke et klikbart skærmbillede.</p>${systemInfo(s)}</section>`}</div>`);
  } else
    h = SIDEHOVED[r]
      ? `<header class="hoved" style="--df:var(--fyld)"><div><h1>${SIDEHOVED[r][0]}</h1><p>${SIDEHOVED[r][1]}</p></div></header><div class="ind">${VIEW[r]()}</div>`
      : VIEW[r]();
  if (h !== sidstHtml || tving) {
    const ny = r !== sidst,
      fp = ny ? null : fokusSpor(m, document.activeElement),
      rul = Object.fromEntries(
        [...m.querySelectorAll('[data-rul]')].map(e => [e.dataset.rul, e.scrollLeft])
      ),
      indre = ny ? [] : ruller(m).map(e => [e.scrollLeft, e.scrollTop, vindueId(e)]);
    m.innerHTML = h;
    if (r !== 'flader') document.body.classList.remove('fuld');
    m.className = 'r-' + (dokf || r === 'wiki' || r === 'arkitektur' ? 'dok' : r);
    sidstHtml = h;
    if (!ny) genskabFokus(m, fp);
    m.querySelectorAll('[data-rul]').forEach(e => {
      e.scrollLeft =
        !ny && e.dataset.rul in rul
          ? rul[e.dataset.rul]
          : Math.max(0, (sendeminut() - 360) * 3.2 - 80);
    });
    if (!ny)
      ruller(m).forEach((e, i) => {
        if (indre[i]?.[2] === vindueId(e) && !e.dataset.rul) [e.scrollLeft, e.scrollTop] = indre[i];
      });
    if (r === 'maaleren') tegnGraf();
    if (m.querySelector('.mermaid')) diagrammer();
    if (ny) {
      document.title =
        (s?.navn ||
          (dokf
            ? dokTitel(dokf)
            : {
                wiki: 'Wiki',
                arkitektur: 'Arkitektur',
                systemkort: 'Systemkort',
                flader: 'Web og apps',
                organisation: 'Organisation',
                laboratorium: 'Laboratoriet',
                design: 'Designmanual',
              }[r]) ||
          'Overblik') + ' – DPS-simulator';
    }
  }
  if (r !== sidst) {
    const n = document.getElementById('menu'),
      a = n.querySelector('[aria-current]');
    if (a && n.scrollHeight > n.clientHeight) {
      const y = a.getBoundingClientRect().top - n.getBoundingClientRect().top;
      if (y < 40 || y > n.clientHeight - 80) n.scrollTop += y - n.clientHeight / 2;
    }
  }
  // En valgt fane, der ligger uden for skærmen, rulles frem, men kun når valget er nyt
  const vf = [
      ...m.querySelectorAll(
        '.faner [aria-selected=true], .faner [aria-pressed=true], .faner [aria-current]'
      ),
    ],
    nf = r + vf.map(e => e.textContent);
  if (nf !== sidstFane) {
    sidstFane = nf;
    vf.forEach(e => {
      const f = e.closest('.faner');
      if (f.scrollWidth > f.clientWidth) f.scrollLeft = e.offsetLeft - f.offsetLeft - 40;
    });
  }
  sidst = r;
  gem();
  kanter();
}
// Indre vinduer, der kan rulles, får en blød kant i den retning, hvor der er mere
const RULLER =
  '.rul,.tidslinje,.faner,.tavle,.w-hylde,.w-chips,.obillede,.telefoner .sted,.dok nav,.mermaid,pre';
// Samme vindue med samme overskrift beholder sin rulning. Et nyt indhold begynder forfra.
const vindueId = e => e.classList[0] + (e.querySelector('h1,h2,h3,th')?.textContent || '');
const ruller = m => [...m.querySelectorAll(RULLER)];
function kant(e) {
  const x = e.scrollWidth - e.clientWidth,
    y = e.scrollHeight - e.clientHeight,
    k = e.classList;
  k.toggle('mv', x > 2 && e.scrollLeft > 2);
  k.toggle('mh', x > 2 && e.scrollLeft < x - 2);
  k.toggle('mo', y > 2 && x <= 2 && e.scrollTop > 2);
  k.toggle('mn', y > 2 && x <= 2 && e.scrollTop < y - 2);
  if (x > 2 && !e.matches('.faner,.sted') && !e.hasAttribute('tabindex')) e.tabIndex = 0;
}
const kanter = () => {
  ruller(document.getElementById('main')).forEach(kant);
  const n = document.getElementById('menu');
  kant(n);
};
document.addEventListener(
  'scroll',
  e => {
    if (e.target.matches?.(RULLER + ',#menu')) kant(e.target);
  },
  true
);

// Diagrammer hentes kun, når en side bruger dem. Uden net vises kilden.
const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js';
let mermaidKlar;
function diagrammer() {
  mermaidKlar ??= new Promise((ok, nej) => {
    const s = document.createElement('script');
    s.src = MERMAID;
    s.integrity = 'sha384-rbtjAdnIQE/aQJGEgXrVUlMibdfTSa4PQju4HDhN3sR2PmaKFzhEafuePsl9H/9I';
    s.crossOrigin = 'anonymous';
    s.onload = ok;
    s.onerror = nej;
    document.head.append(s);
  });
  document.querySelectorAll('.mermaid:not([data-klar])').forEach(async (f, i) => {
    f.dataset.klar = '1';
    try {
      await mermaidKlar;
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        securityLevel: 'strict',
        themeVariables: {
          fontFamily: 'Instrument Sans, sans-serif',
          primaryColor: '#fbe9ec',
          primaryBorderColor: '#8e1230',
          primaryTextColor: '#2a0d14',
          lineColor: '#8e1230',
          clusterBkg: '#fff',
          clusterBorder: '#d9b8bf',
          actorBkg: '#fbe9ec',
          noteBkgColor: '#ffe9a8',
          noteBorderColor: '#d9b200',
        },
      });
      f.innerHTML = (await window.mermaid.render('mm' + Date.now() + i, f.dataset.kode)).svg;
    } catch {
      f.innerHTML = `<p class="note">Diagrammet kræver netforbindelse. Her er kilden:</p><pre><code>${esc(f.dataset.kode)}</code></pre>`;
    }
  });
}

document.addEventListener('click', e => {
  const l = e.target.closest('a[href^="#"]'),
    b = e.target.closest('[data-do]');
  if (l) document.body.classList.remove('menu');
  if (l?.dataset.anker) {
    const a = l.dataset.anker;
    setTimeout(() => document.getElementById('x-' + a)?.scrollIntoView(), 60);
  }
  if (b && !b.disabled) {
    GOER[b.dataset.do](b.dataset, b);
    tegn();
  }
});
let holdt = false;
const felt = e => {
  const d = e.target.dataset;
  if (!d.felt) return;
  FELT[d.felt](d, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
  // Et klik på en knap udløser først 'change' på feltet. Tegnes der om her, forsvinder knappen under musen.
  if (holdt && e.target.type !== 'range') return;
  if (e.type === 'change' || d.live || e.target.type === 'range') tegn();
};
document.addEventListener('input', felt);
document.addEventListener('change', felt);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.body.classList.remove('menu');
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('g[data-do]')) {
    e.preventDefault();
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
});
document.querySelector('#top .logo').innerHTML = logo();
document.getElementById('rolle').innerHTML = D.roller
  .map(
    r =>
      `<option value="${r.id}">${esc(r.navn)}, ${esc(r.titel.split(',')[0].toLowerCase())}</option>`
  )
  .join('');
document.getElementById('rolle').addEventListener('change', e => {
  S.rolle = e.target.value;
  tegn();
});
addEventListener('hashchange', () => {
  tegn();
  scrollTo(0, 0);
});
addEventListener('resize', () => {
  tegnGraf();
  kanter();
});
// Tegn ikke om, mens nogen trykker ned eller har en valgliste åben
addEventListener('pointerdown', () => {
  holdt = true;
});
addEventListener('pointerup', () => {
  holdt = false;
});
addEventListener('pointercancel', () => {
  holdt = false;
});

S = hent();
if (!S) nulstil();
tegn();
setInterval(() => {
  const laast = document.documentElement?.classList?.contains('auth-laast');
  if (!S.fart || document.hidden || laast) return;
  for (let i = 0; i < S.fart; i++) minut();
  const a = document.activeElement;
  if (holdt || (a?.tagName === 'SELECT' && a.id !== 'rolle') || a?.type === 'range') tegnTop();
  else tegn();
}, 1000);

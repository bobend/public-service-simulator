// Masten, Sirenen, Forsiden, publikums flader, Nikket og Postkassen
const vaeg = () =>
  `<div class="vaeg"><div class="v-tv">${D.kanaler
    .filter(k => k.type === 'tv')
    .map(k => flise(k))
    .join('')}</div><div class="v-ra">${D.kanaler
    .filter(k => k.type === 'radio')
    .map(k => flise(k))
    .join('')}</div><div class="v-lo">${D.kanaler
    .filter(k => k.type === 'lokal')
    .map(k => flise(k, 'mini'))
    .join('')}</div></div>`;
GOER.vaelgKanal = d => {
  S.ui.kanal = d.id;
  if (rute() === 'overblik') location.hash = 'masten';
};
VIEW.masten = () => {
  const f = ui('mast', 'kanaler');
  return (
    faner(
      'mast',
      [
        ['kanaler', 'Alle kanaler'],
        ['afvikling', 'Afvikling: live og forproduceret'],
        ['cont', 'Continuity'],
        ['kaede', 'Sendekæde'],
        ['noed', 'Nødsendeplaner'],
      ],
      f
    ) +
    { kanaler: mastKanaler, afvikling, cont: continuity, kaede: sendekaede, noed: noedplan }[f]()
  );
};
function mastKanaler() {
  const k = KAN[ui('kanal', 'et')],
    x = paaSkaerm(k.id),
    kan = k.type === 'lokal' && k.region === 'dogger';
  const st = {
    normal: ['Sender normalt', 'god'],
    reserve: ['Reservesignal', 'daarlig'],
    varsling: ['Varsling', 'obs'],
    hoejvande: ['Højvande', 'daempet'],
    noed: ['Nødsending', 'daarlig'],
  }[x.tilstand];
  return `<div class="mast">${vaeg()}<section class="kort"><div class="over"><h2>${esc(k.navn)}</h2>${maerke(...st)}</div><p>${esc(k.kort)}</p><dl><dt>Nu</dt><dd><b>${esc(titelFor(x))}</b>${x.tilstand === 'normal' ? `, kl. ${klok(x.s)}-${klok(x.slut)}` : ''}</dd><dt>Næste</dt><dd>${x.naeste ? `${esc(x.naeste.titel)}, kl. ${klok(x.slut)}` : 'Ny sendedag kl. 06.00'}</dd><dt>${k.type === 'tv' ? 'Seere' : 'Lyttere'}</dt><dd>${tal(seere(k.id))}.000</dd>${
    k.type === 'tv'
      ? `<dt>Med i signalet</dt><dd>${
          PF.tjenester
            .filter(t => tjeneste(x.p.id, t.id) === 'klar')
            .map(t => t.navn)
            .join(', ') || 'Ingen tilgængelighed'
        }</dd>`
      : ''
  }</dl>
  <div class="lyd" aria-hidden="true">${[0, 1].map(n => `<i style="--v:${x.tilstand === 'hoejvande' ? 2 : 45 + ((S.t * 37 + n * 23) % 40)}%"></i>`).join('')}</div>
  <div class="knapper">${S.reserve[k.id] || S.reserveAuto[k.id] !== undefined ? knap('normal', 'Tilbage til sendeplanen', { id: k.id }, 'primaer') : knap('reserve', 'Skift til Pausekartoflen', { id: k.id })}${k.type !== 'lokal' ? `<a class="knap" href="#tavlen">Se planen</a>` : ''}</div>${S.reserveAuto[k.id] === x.s ? `<p class="note obs">Masten har stoppet ${esc(x.p.titel)}, fordi programmet ikke må sendes. Ret årsagen i Tavlen.</p>` : ''}${kan ? tidevand() : ''}</section></div>`;
}
function tidevand() {
  const pts = Array.from({ length: 49 }, (_, i) => {
    const t = S.t - 60 + i * 15;
    const { periode, start, toert } = D.tidevand;
    return [i * 6, 34 + 22 * Math.cos(((t - start - toert / 2) / periode) * 2 * Math.PI)];
  });
  return `<h3>Vandstand ved studiet</h3><svg class="tidevand" viewBox="0 0 288 70" role="img" aria-label="Tidevand de næste timer"><path d="M0 70 ${pts.map(p => 'L' + p.map(n => n.toFixed(1)).join(' ')).join(' ')} L288 70z" fill="#5b93a5"/><path d="M24 0v70" stroke="var(--ink)" stroke-width="2"/><text x="29" y="12" font-size="11" fill="var(--ink)">Nu</text></svg><p class="note">${lavvande() ? 'Studiet er over vandet.' : 'Studiet er under vand. Sælerne har fri adgang.'}</p>`;
}
GOER.reserve = d => {
  if (!maa(['vagt'], 'skifte til reservesignal', true)) return;
  S.reserve[d.id] = true;
  udsend(
    'udsendelse.afbrudt.v1',
    { kanal: d.id, grund: 'Skiftet manuelt til reserve' },
    `${KAN[d.id].navn} viser Pausekartoflen`
  );
};
GOER.normal = d => {
  if (!maa(['vagt'], 'afvikle kanaler', true)) return;
  delete S.reserve[d.id];
  if (S.reserveAuto[d.id] !== undefined) {
    const x = paaSkaerm(d.id),
      stop = stopgrund(x.p.id, x.s, x.slut - x.s, d.id);
    if (stop) return besked(stop.t + '. Ret det, før programmet sendes.', 'fejl');
    delete S.reserveAuto[d.id];
  }
};

const VARSLER = {
  roeg: [
    'Giftig røg',
    'Gå indendørs. Luk vinduer og døre, og sluk for ventilation. Afvent besked på DPS.',
  ],
  vand: [
    'Forurenet drikkevand',
    'Kog vandet i mindst to minutter, før det bruges til mad og drikke.',
  ],
  storm: ['Stormflod', 'Søg væk fra kysten. På Dogger: Hæv huset.'],
};
VIEW.sirenen = () => {
  const b = S.beredskab,
    t = ui('varsel', 'storm'),
    rg = ui('vregion', 'alle'),
    hn = [
      'Normal drift',
      'Skærpet opmærksomhed',
      'Forhøjet beredskab',
      'Varsling forberedes',
      'Varsling',
    ],
    gor = [
      'Ingenting ud over det sædvanlige.',
      'Vagthavende orienteres.',
      'Beredskabschefen kaldes ind.',
      'Alle kanaler gøres klar til afbrydelse.',
      'Kanaler afbrydes, og befolkningen varsles.',
    ],
    niv = b?.aktiv ? 5 : b ? 4 : S.niveau;
  return `<div class="to"><section class="kort">${
    !b
      ? `<h2>Ny meddelelse</h2><label for="varsel">Type${valg(
          'varsel',
          Object.entries(VARSLER).map(([k, v]) => [k, v[0]]),
          t,
          { 'data-felt': 'ui', 'data-k': 'varsel' }
        )}</label><label for="vregion">Område${valg('vregion', [['alle', 'Hele landet'], ...D.regioner.map(r => [r.id, r.navn])], rg, { 'data-felt': 'ui', 'data-k': 'vregion' })}</label><p class="svar">${esc(VARSLER[t][1])}</p>${knap('opretVarsel', 'Opret og bed om frigivelse', {}, 'primaer')}<p class="note">Vagthavende opretter, og en redaktionschef frigiver. Skift rolle øverst på siden.</p>`
      : `<div class="over"><h2>${esc(b.titel)}</h2>${maerke(b.aktiv ? 'Sendes nu' : 'Venter på frigivelse', b.aktiv ? 'daarlig' : 'obs')}</div><p>${esc(b.tekst)}</p><dl><dt>Område</dt><dd>${b.regioner.length === 7 ? 'Hele landet' : b.regioner.map(r => esc(REG[r].navn)).join(', ')}</dd><dt>Oprettet af</dt><dd>${esc(ROL[b.opretter].navn)}</dd>${b.frigiver ? `<dt>Frigivet af</dt><dd>${esc(ROL[b.frigiver].navn)}</dd>` : ''}</dl>${
          b.aktiv
            ? `<h3>Når varslet frem?</h3>${varselVeje()
                .map(
                  ([n, ok]) =>
                    `<div class="krav"><span>${n}</span>${maerke(ok ? 'Sendes' : 'Når ikke frem', ok ? 'god' : 'daarlig')}</div>`
                )
                .join('')}`
            : ''
        }<div class="knapper">${b.aktiv ? knap('afblaes', 'Faren er drevet over', {}, 'primaer') + '<a class="knap" href="#masten">Se alle kanaler</a>' : knap('frigiv', 'Frigiv meddelelsen', {}, 'primaer') + knap('annuller', 'Annullér')}</div>`
  }</section>
  <section class="kort"><h2>Beredskabsniveau ${niv}: ${hn[niv - 1].toLowerCase()}</h2><ol class="niveau">${hn.map((n, i) => `<li class="${i + 1 === niv ? 'nu' : ''}"><b>${i + 1}</b><div>${n}<span>${gor[i]}</span></div></li>`).join('')}</ol><p class="note">Sirenen har egne linjer til Masten, Forsiden og <a href="#bavnen">Bavnen</a>. Den virker, selv om Rørposten er nede.</p></section></div>`;
};
GOER.opretVarsel = () => {
  if (!maa(['vagt'], 'oprette varsler', true)) return;
  const [titel, tekst] = VARSLER[ui('varsel', 'storm')],
    r = ui('vregion', 'alle');
  S.beredskab = {
    titel,
    tekst,
    regioner: r === 'alle' ? D.regioner.map(x => x.id) : [r],
    opretter: S.rolle,
    aktiv: false,
  };
  markér('varsel');
};
GOER.frigiv = () => {
  const b = S.beredskab;
  if (b.opretter === S.rolle)
    return besked('En anden person end opretteren skal frigive.', 'fejl', 'redaktoer');
  if (!maa(['redaktoer'], 'frigive varsler', true)) return;
  b.frigiver = S.rolle;
  b.aktiv = true;
  udsend(
    'beredskab.aktiveret.v1',
    { titel: b.titel, tekst: b.tekst, regioner: b.regioner },
    `Varsling: ${b.titel}`
  );
  const ude = varselVeje().filter(x => !x[1]);
  besked(
    ude.length
      ? `Frigivet, men ${ude.map(x => x[0].toLowerCase()).join(' og ')} kan ikke nås lige nu. Brug de andre veje.`
      : 'Meddelelsen sendes nu på alle berørte kanaler.',
    ude.length ? 'fejl' : ''
  );
};
// Når varslet frem ad hver af Sirenens tre egne linjer?
const varselVeje = () => [
  ['Tv og radio', !!S.mastVarsel && S.nede.masten === undefined && kaedeOk()],
  ['Web og apps', !!S.forsideBanner && S.nede.forsiden === undefined],
  ['Bavnen', !!S.bavnVarsel && S.nede.bavnen === undefined],
];
GOER.annuller = () => {
  if (!maa(['vagt', 'redaktoer'], 'annullere varsler', true)) return;
  S.beredskab = null;
};
GOER.afblaes = () => {
  if (!maa(['vagt'], 'afblæse varsler', true)) return;
  S.beredskab = null;
  udsend('beredskab.afblaest.v1', {}, 'Faren er drevet over');
};

const pushIdag = () => S.push.filter(p => isoDag(p.t) === isoDag()).length;
VIEW.forsiden = () => {
  const klar = (S.klarTilForside || [])
      .map(id => S.historier.find(h => h.id === id))
      .filter(Boolean),
    ude = S.forside.map(id => S.historier.find(h => h.id === id)).filter(Boolean);
  return `<div class="to"><div><section><h2>Klar til udgivelse</h2>${klar.map(h => `<article class="kort"><h3>${esc(h.titel)}</h3><p>${esc(h.manchet)}</p>${knap('udgiv', 'Udgiv på web og apps', { id: h.id }, 'primaer')}</article>`).join('') || tom('Ingen godkendte historier venter. Godkend en i Pulten.')}</section>
  <section><h2>På forsiden nu</h2><ol class="numre">${ude.map((h, i) => `<li><div><b>${esc(h.titel)}</b><span>${esc(h.sektion)}, ${esc(REG[h.region].navn)}. ${tidSiden(h.udgivet ?? 0)}</span></div>${knap('flyt', 'Op', { i, disabled: !i }, 'lille')}${S.push.some(p => p.id === h.id) ? maerke('Push sendt', 'daempet') : knap('push', 'Send push', { id: h.id }, 'lille')}</li>`).join('')}</ol><p class="note">${pushIdag()} af 5 pushbeskeder brugt i dag.</p></section></div><section><h2>Sådan ser det ud</h2><div class="browser lilleweb">${webForside(true)}</div><div class="knapper"><a class="knap" href="#flader">Prøv web og apps</a></div></section></div>`;
};
GOER.udgiv = d => {
  if (!maa(['redaktoer', 'journalist'], 'udgive')) return;
  if (!deling(d.id).udg.web) lavUdgave(d.id, 'web');
  const f = udgivUdgave(d.id, 'web');
  besked(f || 'Historien er udgivet.', f ? 'fejl' : '');
};
GOER.flyt = d => {
  const i = +d.i,
    l = S.forside;
  [l[i - 1], l[i]] = [l[i], l[i - 1]];
};
GOER.push = d => {
  if (!maa(['redaktoer'], 'sende push')) return;
  if (pushIdag() >= 5)
    return besked('Loftet på fem pushbeskeder er nået. Telefonerne skal også have fri.', 'fejl');
  lavUdgave(d.id, 'push');
  udgivUdgave(d.id, 'push');
  besked('Push er sendt til 1,3 mio. telefoner.');
};

const SMAG = {
  drama: 'Drama',
  underholdning: 'Underholdning',
  viden: 'Viden og debat',
  musik: 'Musik',
  livsstil: 'Hygge',
};
const SMAGFOR = {
  Drama: 'drama',
  Underholdning: 'underholdning',
  Sport: 'underholdning',
  Dokumentar: 'viden',
  Natur: 'viden',
  Debat: 'viden',
  Nyheder: 'viden',
  Aktualitet: 'viden',
  Musik: 'musik',
  Livsstil: 'livsstil',
  'Langsom-tv': 'livsstil',
};
function anbefal() {
  const n = S.nikket,
    l = D.programmer
      .filter(p => SMAGFOR[p.genre] && !['nytkort', 'doegnet', 'morgenvagten'].includes(p.id))
      .map(p => program(p.id))
      .filter(p => p.qc && (p.visn === null || (p.visn > 0 && p.udloeber >= isoDag())))
      .map(p => ({
        p,
        score:
          (n.til ? n[SMAGFOR[p.genre]] * 1.2 : 5) + p.rug * 0.5 + (p.kilde !== 'indkøb' ? 0.6 : 0),
      }))
      .sort((a, b) => b.score - a.score || a.p.titel.localeCompare(b.p.titel, 'da'));
  const sund = l.filter(x => x.p.rug >= 4),
    ud = [];
  while (ud.length < 9 && l.length) {
    const x = (ud.length % 3 === 2 && sund.find(y => l.includes(y))) || l[0];
    l.splice(l.indexOf(x), 1);
    ud.push({
      ...x,
      rugbroed: ud.length % 3 === 2,
      grund:
        ud.length % 3 === 2
          ? 'Rugbrød: godt for dig'
          : n.til
            ? `Fordi du kan lide ${SMAG[SMAGFOR[x.p.genre]].toLowerCase()}`
            : 'Valgt af redaktionen',
    });
  }
  return ud;
}
VIEW.nikket = () =>
  `<div class="to"><section class="kort"><h2>Din smag</h2><label class="radio"><input type="checkbox" id="n-til" data-felt="nikketTil"${S.nikket.til ? ' checked' : ''}>Brug min smag i anbefalinger</label>${Object.entries(
    SMAG
  )
    .map(
      ([k, n]) =>
        `<label for="n-${k}">${n}: ${S.nikket[k]}<input id="n-${k}" type="range" min="0" max="10" value="${S.nikket[k]}" data-felt="nikket" data-k="${k}"${S.nikket.til ? '' : ' disabled'}></label>`
    )
    .join(
      ''
    )}<div class="formel"><b>Sådan regnes der</b><p>1,2 × smag + 0,5 × public service-værdi + 0,6 for dansk produktion. Derefter får hver tredje plads et program med høj public service-værdi.</p></div><label class="radio"><input type="checkbox" id="n-rug" checked disabled>Rugbrødsreglen (kan ikke slås fra)</label></section><section><h2>Det foreslår Nikket</h2><ol class="numre anb">${anbefal()
    .map(
      a =>
        `<li class="${a.rugbroed ? 'rug' : ''}">${scene(a.p.scene)}<div><b>${esc(a.p.titel)}</b><span>${esc(a.grund)}</span></div><strong>${a.score.toFixed(1).replace('.', ',')}</strong></li>`
    )
    .join('')}</ol></section></div>`;
FELT.nikket = (d, v) => {
  S.nikket[d.k] = +v;
  markér('nikket');
};
FELT.nikketTil = (_, v) => {
  S.nikket.til = v;
};

const SVAR = {
  tak: [
    'Tak og forklaring',
    'Tak for din henvendelse. Vi har læst den, talt om den og sendt den videre til redaktionen. Du får ikke nødvendigvis ret, men du er hørt.',
  ],
  fejl: [
    'Vi tog fejl',
    'Du har ret, og vi har rettet fejlen. Rettelsen fremgår af artiklen. Tak, fordi du sagde til.',
  ],
  ombud: [
    'Videre til Lytternes Ombud',
    'Din klage er sendt til Lytternes Ombud, som behandler den uafhængigt af redaktionen. Behandlingstiden er 30 dage og en smule.',
  ],
};
VIEW.postkassen = () => {
  const v =
      S.klager.find(x => x.id === ui('klage')) ||
      S.klager.find(x => x.status === 'ny') ||
      S.klager[0],
    aabne = S.klager.filter(x => x.status === 'ny'),
    sk = ui('svar', 'tak'),
    sen = x => x.status === 'ny' && S.t - x.modt > 1440;
  return `<div class="to"><section><h2>${aabne.length} venter på svar</h2><ul class="liste">${S.klager
    .slice(0, 14)
    .map(
      x =>
        `<li><button type="button" class="raekke${x === v ? ' valgt' : ''}" data-do="aaben" data-k="klage" data-v="${x.id}"><b>${esc(x.emne)}</b><span>${esc(x.fra)}. ${tidSiden(x.modt)}</span>${maerke(x.status === 'ny' ? (sen(x) ? 'Over frist' : x.type) : 'Besvaret', x.status !== 'ny' ? 'daempet' : sen(x) ? 'daarlig' : x.type === 'Ros' ? 'god' : 'obs')}</button></li>`
    )
    .join('')}</ul></section>
  ${
    v
      ? `<section class="kort"><h2>${esc(v.emne)}</h2><p class="citat">${esc(v.tekst)}</p><p class="note">${esc(v.fra)}. Vedrører ${esc(DIR[v.til].navn)}.</p>${
          v.status === 'ny'
            ? `<label for="svar">Svar${valg(
                'svar',
                Object.entries(SVAR).map(([k, s]) => [k, s[0]]),
                sk,
                { 'data-felt': 'ui', 'data-k': 'svar' }
              )}</label><p class="svar">${esc(SVAR[sk][1])}</p>${knap('besvar', 'Send svar', { id: v.id }, 'primaer')}`
            : `<p class="svar god"><strong>Besvaret</strong> ${esc(v.svar)}</p>`
        }</section>`
      : ''
  }</div>`;
};
GOER.besvar = d => {
  if (!maa(['publikum'], 'svare borgere')) return;
  const k = S.klager.find(x => x.id === d.id);
  k.status = 'besvaret';
  k.svar = SVAR[ui('svar', 'tak')][1];
  S.ui.klage = null;
  udsend('henvendelse.besvaret.v1', { henvendelse: k.id, type: k.type }, `Svar sendt: ${k.emne}`);
  besked('Svaret er sendt.');
};

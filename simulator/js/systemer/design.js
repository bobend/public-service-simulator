// Logo, kanalmærker og designmanual med levende on air-eksempler.
// Alle former er delt op i dele med klassen b-<navn>-<nr>. De bevæger sig kun inde i noget med klassen "spil".
// Bevægelserne kommer fra data/design.mjs via css/bevaegelse.css.
const former = (navn, dele) =>
  dele
    .map((x, i) => {
      const p = `<path class="b-${navn}-${i}"${x.fyld ? ` fill="${x.fyld}"` : ''} d="${x.d}"/>`;
      if (!x.klip) return p;
      const [a, b, c, d] = x.klip;
      return `<svg x="${a}" y="${b}" width="${c}" height="${d}" viewBox="${x.klip.join(' ')}" overflow="hidden">${p}</svg>`;
    })
    .join('');
const logo = (cls = '') =>
  `<svg class="logosvg ${cls}" viewBox="0 0 ${DE.logo.bredde} ${DE.logo.hoejde}" aria-hidden="true">${DE.logo.dele.map(([n, d], i) => `<path class="l-${n} b-logo-${i}" d="${d}"/>`).join('')}</svg>`;
const kmark = (id, cls = '') => {
  const m = DE.maerker[id] ? id : 'lokal';
  return `<svg class="kmark ${cls}" viewBox="0 0 120 120" aria-hidden="true">${former(m, DE.maerker[m].dele)}</svg>`;
};
const applogo = (id, cls = '') =>
  `<svg class="applogo ${cls}" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="${DE.apps[id].bund}"/>${former('app-' + id, DE.apps[id].dele)}</svg>`;
// Starter bevægelsen forfra i ét element uden at tegne siden om
const spilIgen = n => {
  if (!n) return;
  n.classList.remove('spil');
  void n.offsetWidth;
  n.classList.add('spil');
};
GOER.levende = (d, b) => spilIgen(b.closest('.kanspille') || b);
GOER.allelevende = (d, b) =>
  b.closest('.spillere').querySelectorAll('.kanspille').forEach(spilIgen);
const kfarve = id => (id === 'halvstor' ? '#3d2a78' : id === 'lokal' ? '#8e1230' : KAN[id].farve);

VIEW.design = () => {
  const f = ui('dman', 'logo');
  return (
    faner(
      'dman',
      [
        ['logo', 'Logo'],
        ['apps', 'Applogoer'],
        ['air', 'On air'],
        ['farver', 'Farver og skrift'],
        ['regler', 'Regler'],
      ],
      f
    ) + { logo: dLogo, apps: dApps, air: dAir, farver: dFarver, regler: dRegler }[f]()
  );
};
const dLogo =
  () => `<div class="dlogo kanspille spil">${logo('stor')}${knap('levende', 'Afspil igen', {}, 'lille')}</div>
<div class="to dide"><section><h2>Fire dele, én form</h2><p>Logoet er bygget af halvcirkler. En halvcirkel er en skål rødgrød, en sol over havet og en halv kartoffel. Den samme form går igen i kanalmærker, navneskilte og overgange.</p><p>S'et består af to dele, der peger hver sin vej. Det er en påmindelse om, at en sag har mindst to sider.</p></section><section><svg class="konstr" viewBox="-22 -22 280 164" role="img" aria-label="Logoets konstruktion med hjælpelinjer og afstand"><g class="net">${[0, 28, 56, 64, 92, 120].map(y => `<path d="M-14 ${y}H250"/>`).join('')}${[0, 78, 86, 152, 160, 236].map(x => `<path d="M${x} -14V134"/>`).join('')}</g><g class="cir"><circle cx="18" cy="60" r="60"/><circle cx="114" cy="38" r="38"/><circle cx="190" cy="28" r="28"/><circle cx="206" cy="92" r="28"/></g>${DE.logo.dele.map(x => `<path class="fl" d="${x[1]}"/>`).join('')}<rect class="fri" x="-14" y="-14" width="264" height="148"/></svg><p class="note">Den stiplede kant er friområdet.</p></section></div>
<h2>På baggrunde</h2><div class="dbag"><div style="background:#fff6e8;color:#8e1230">${logo()}</div><div style="background:#8e1230;color:#fff6e8">${logo()}</div><div style="background:#2a0d14;color:#fff6e8">${logo()}</div><div style="color:#fff6e8">${scene('skib')}<span>${logo()}</span></div></div>
<div class="spillere"><div class="dhoved"><h2>Kanalmærker</h2>${knap('allelevende', 'Afspil alle', {}, 'lille')}</div><p>Hvert mærke har sin egen bevægelse. Tryk på et mærke for at se den.</p><div class="kmarker">${Object.entries(
    DE.maerker
  )
    .map(
      ([id, m]) =>
        `<button type="button" class="kanspille spil" data-do="levende" data-id="${id}"><span style="background:${kfarve(id)}">${kmark(id)}</span><b>${esc(m.navn)}</b><small>${esc(m.ide)}</small><small>${esc(m.bevaeger)}</small></button>`
    )
    .join('')}</div></div>
<h2>Sådan må det ikke se ud</h2><div class="forkert"><div><span>${logo('fejl1')}</span>Strakt</div><div><span>${logo('fejl2')}</span>Skæv</div><div><span>${logo('fejl3')}</span>Tilfældige farver</div><div><span>${logo('fejl4')}</span>Med skygge</div></div>`;

// --- Applogoer -------------------------------------------------------------------------
const dApps = () => {
  const alle = Object.entries(DE.apps);
  return `<div class="spillere"><div class="dhoved"><h2>Ét logo til hver app</h2>${knap('allelevende', 'Afspil alle', {}, 'lille')}</div><p>Kanalmærker hører til kanaler. En app samler flere kanaler og viser i stedet, hvad man gør i den. Tryk på et logo for at se, hvad der sker, når appen åbner.</p><div class="kmarker applogoer">${alle
    .map(
      ([id, m]) =>
        `<button type="button" class="kanspille spil" data-do="levende" data-id="${id}">${applogo(id)}<b>${esc(m.navn)}</b><small>${esc(m.ide)}</small><small>${esc(m.bevaeger)}</small></button>`
    )
    .join('')}</div></div>
<div class="to dide"><section><h2>På telefonen</h2><div class="hjemskaerm"><div>${alle
    .map(([id, m]) => `<figure>${applogo(id)}<figcaption>${esc(m.navn)}</figcaption></figure>`)
    .join(
      ''
    )}</div></div></section><section><h2>I små størrelser</h2><p>Logoet skal kunne kendes i en besked på låseskærmen.</p><div class="stoerrelser">${[
    72, 40, 24, 16,
  ]
    .map(
      s =>
        `<div style="--s:${s}px"><code>${s}</code>${alle.map(([id]) => applogo(id)).join('')}</div>`
    )
    .join(
      ''
    )}</div><p class="note">Filerne ligger i design/app og er firkantede. Telefonen runder selv hjørnerne af.</p><a href="#flader" data-do="fane" data-navn="enhed" data-v="app">Se dem på de fire apps</a></section></div>`;
};

// --- On air ---------------------------------------------------------------------------
const AIRPROG = {
  et: ['slusen', 'nytkort', 'fjeldpolitiet'],
  nu: ['kvart', 'grundlag', 'nytkort'],
  lup: ['mosen', 'vaadvinter', 'hylde37'],
  pjat: ['pjatoe', 'kvartoverseks', 'taelmed'],
  ord: ['spoerg', 'fiskeri', 'natradio'],
  stroem: ['ingenting', 'natradio', 'stroemmorgen'],
  puls: ['pulszonen', 'natradio', 'pulszonen'],
  klang: ['koncert', 'klangfarver', 'natradio'],
};
const AIRTID = {
  et: ['21.00', '22.00', '22.30'],
  nu: ['18.45', '21.00', '22.00'],
  lup: ['18.00', '20.00', '22.00'],
  pjat: ['18.00', '18.15', '18.30'],
  ord: ['21.00', '23.45', '24.00'],
  stroem: ['18.00', '22.00', '06.00'],
  puls: ['16.00', '22.00', '06.00'],
  klang: ['19.30', '21.30', '24.00'],
};
// Rækkefølgen, seerne møder ved et programskift: [element, udgang, millisekunder]
const AIRSKIFT = [
  ['rulletekst', 0, 3200],
  ['trailer', 0, 3000],
  ['trailer', 1, 700],
  ['naeste', 0, 3200],
  ['kending', 0, 3400],
  ['kending', 1, 1300],
  ['live', 0, 2600],
  ['navneskilt', 0, 3000],
  ['navneskilt', 1, 900],
];
const AIRNAVNE = {
  et: ['Marianne Vad', 'Pendler, Samsø'],
  nu: ['Palle Strandvig', 'Redaktionschef, DPS Nyheder'],
  lup: ['Bodil Mulvad', 'Arkivar, Mønsted'],
  pjat: ['Bilal Nørskov', 'Vært, Kvart over Seks'],
  ord: ['Kaj Ladefoged', 'Vært, Farvandsudsigten'],
  stroem: ['Merete Sandvad', 'Leder, Radio Dogger'],
  puls: ['Kartoffelkælderen', 'Band fra Skive'],
  klang: ['Triangelen', 'Solist, DPS Symfonikerne'],
};
const AIRSTED = {
  et: 'Samsø',
  nu: 'Viborg',
  lup: 'Mønsted',
  pjat: 'Samsø',
  ord: 'Samsø',
  stroem: 'Doggerhavn',
  puls: 'Skive',
  klang: 'Samsø',
};
const paaFarve = hex => (kontrast(hex, '#fff6e8') >= 4.5 ? '#fff6e8' : '#1d1013');
function dAir() {
  const k = KAN[ui('airk', 'et')],
    e = DE.elementer.find(x => x.id === ui('aire', 'kending')),
    n = ui('airn', 0),
    ud = ui('airud') && e.ud,
    bevaeger = ['kending', 'overgang'].includes(e.id)
      ? `Bevægelsen er ${esc(k.navn)}s egen.`
      : ['tekst', 'varsel'].includes(e.id)
        ? 'Her er ingen bevægelse. Det skal bare kunne læses.'
        : 'Bevægelsen er den samme på alle kanaler, så skiltet er let at kende.',
    igang = !!airur;
  return `<div class="airrad"><section><div class="luft a-${e.id} k-${k.id}${ud ? ' ud' : ''}${ui('airsub') ? ' medtekst' : ''}" style="--kf:${k.farve};--kt:${paaFarve(k.farve)}" data-n="${n}">${airbillede(k, e.id)}${ui('airsub') && !['varsel', 'kending', 'tekst', 'rulletekst'].includes(e.id) ? '<p class="ltekst">Han bliver altid set ved færgen.</p>' : ''}${ui('airramme') ? '<div class="sikker"><span>Tekst og logo holder sig inden for rammen</span></div>' : ''}</div>
  <div class="airvalg" role="group" aria-label="Kanal">${D.kanaler
    .filter(x => x.type !== 'lokal')
    .map(
      x =>
        `<button type="button" data-do="airkanal" data-v="${x.id}" aria-pressed="${x === k}" style="--kf:${x.farve}">${kmark(x.id)}<span>${esc(x.navn)}</span></button>`
    )
    .join('')}</div>
  <div class="knapper">${igang ? knap('airstop', 'Stop programskiftet', {}, 'primaer') : knap('airvis', 'Afspil igen', { v: e.id }, 'primaer')}${!igang && e.ud ? knap('airud', 'Vis udgangen', {}) : ''}${igang ? '' : knap('airskift', 'Kør et programskift', {})}${knap('kendlyd', 'Hør kendingen', {})}</div>
  <div class="knapper"><label class="radio"><input type="checkbox" id="airramme" data-felt="ui" data-k="airramme"${ui('airramme') ? ' checked' : ''}>Vis sikker ramme</label><label class="radio"><input type="checkbox" id="airsub" data-felt="ui" data-k="airsub"${ui('airsub') ? ' checked' : ''}>Slå undertekster til</label></div>
  <p class="note">${esc(e.navn)} varer: ${esc(e.tid.toLowerCase())}. ${bevaeger}${e.id === 'kending' ? ' Kendingen har tre toner, D, A og D, så den kan nynnes af en hel nyhedsredaktion.' : ''}</p></section>
  <section><h2>Elementer</h2><div class="modeller">${DE.elementer.map(x => `<button type="button" data-do="airvis" data-v="${x.id}" aria-pressed="${x === e}"><b>${x.navn}</b><span>${esc(x.om)}</span>${x === e ? `<em>${esc(x.regel)}</em>` : ''}</button>`).join('')}</div></section></div>`;
}
const skrivNaar = kl => (+kl.slice(0, 2) < 12 ? 'I morgen tidlig' : 'I aften') + ' kl. ' + kl;
function airbillede(k, e) {
  const [nu, naeste, sidst] = AIRPROG[k.id].map(id => PROG[id]),
    s = p => scene(p.scene, k.farve),
    bug = `<div class="lbug">${kmark(k.id)}</div>`,
    navn = AIRNAVNE[k.id];
  if (e === 'kending')
    return `${s(nu)}${bug}<div class="lkend spil"><div class="lkbag">${kmark(k.id)}</div>${kmark(k.id, 'lkstor')}<div class="lkanal"><b>${esc(k.navn)}</b>${logo()}</div></div>`;
  if (e === 'varsel')
    return `<div class="lvarsel"><svg viewBox="0 0 120 104" aria-hidden="true"><path d="M60 0l60 104H0z"/><path d="M55 34h10v34H55zM55 76h10v11H55z" fill="#ffd23f"/></svg><div><b>Beredskabsmeddelelse</b><p>Stormflod på Dogger. Søg væk fra kysten nu.</p><span>Hør mere på radioen</span></div></div>`;
  if (e === 'overgang')
    return `<div class="lfra">${s(nu)}</div><div class="ltil">${s(naeste)}</div>${bug}<div class="lskyl"><i></i><i></i><i></i></div>`;
  if (e === 'navneskilt')
    return `${s(nu)}${bug}<div class="lnavn"><i></i><div><b>${navn[0]}</b><span>${navn[1]}</span></div></div>`;
  if (e === 'live')
    return `${s(nu)}${bug}<div class="llive"><i></i><div><b>Direkte</b><span>${esc(AIRSTED[k.id])} ${AIRTID[k.id][0]}</span></div></div>`;
  if (e === 'trailer')
    return `${s(sidst)}${bug}<div class="ltrail"><div><b>${esc(sidst.titel)}</b><span>${skrivNaar(AIRTID[k.id][2])}</span></div></div>`;
  if (e === 'rulletekst')
    return `<div class="lrul"><div class="lbil">${s(nu)}</div><dl>${[
      ['Medvirkende', navn[0]],
      ['Tilrettelæggelse', 'Asta Riis'],
      ['Klip', 'Jens Omø'],
      ['Lyd', 'Else Brink'],
      ['Undertekster', 'Skrivestuen'],
    ]
      .map(([a, b], i) => `<div style="--i:${i}"><dt>${a}</dt><dd>${esc(b)}</dd></div>`)
      .join('')}</dl><p>${kmark(k.id)}<span>Om lidt<b>${esc(naeste.titel)}</b></span></p></div>`;
  if (e === 'naeste')
    return `${s(nu)}<div class="lnaeste"><header>${kmark(k.id)}<b>Om lidt</b></header><ol>${AIRPROG[
      k.id
    ]
      .map(
        (id, i) =>
          `<li style="--i:${i}"><time>${AIRTID[k.id][i]}</time><div><b>${esc(PROG[id].titel)}</b><span>${
            k.type === 'tv'
              ? PF.tjenester
                  .filter(t => tjeneste(id, t.id) === 'klar')
                  .map(t => t.navn)
                  .join(', ')
              : esc(PROG[id].om.split('.')[0])
          }</span></div></li>`
      )
      .join('')}</ol></div>`;
  return `${s(nu)}${bug}<div class="lfelt"><p class="ltekst">- Har De noget at fortolde?<br>- Kun min utålmodighed.</p></div>`;
}
let airur = null;
const airsaet = (v, ud) => {
  S.ui.aire = v;
  S.ui.airud = !!ud;
  S.ui.airn = (S.ui.airn || 0) + 1;
};
const airstop = () => {
  clearTimeout(airur);
  airur = null;
};
GOER.airvis = d => {
  airstop();
  airsaet(d.v);
  markér('air:' + d.v);
};
GOER.airud = () => {
  airstop();
  airsaet(ui('aire', 'kending'), true);
};
GOER.airkanal = d => {
  S.ui.airk = d.v;
  S.ui.airn = (S.ui.airn || 0) + 1;
};
GOER.airstop = airstop;
GOER.airskift = () => {
  airstop();
  const trin = i => {
    const paaSiden = rute() === 'design' && ui('dman') === 'air';
    if (i === AIRSKIFT.length || (i && !paaSiden)) {
      airstop();
      return paaSiden && tegn();
    }
    airsaet(AIRSKIFT[i][0], AIRSKIFT[i][1]);
    airur = setTimeout(() => trin(i + 1), AIRSKIFT[i][2]);
    if (i) tegn();
  };
  trin(0);
};
// Små toner. Bruges af kendingen, tågehornet og børneuniverset.
let lydmotor;
function toner(l, form = 'sine') {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return besked('Din browser kan ikke afspille lyden.', 'fejl');
  try {
    lydmotor ??= new A();
    lydmotor.resume();
    let t = lydmotor.currentTime + 0.03;
    for (const [hz, sek] of l) {
      const o = lydmotor.createOscillator(),
        g = lydmotor.createGain();
      o.type = form;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + sek);
      o.connect(g).connect(lydmotor.destination);
      o.start(t);
      o.stop(t + sek);
      t += sek * 0.62;
    }
  } catch {
    besked('Lyden kunne ikke afspilles.', 'fejl');
  }
}
GOER.kendlyd = () =>
  toner(
    [
      [293.7, 0.5],
      [440, 0.5],
      [587.3, 1.3],
    ],
    'triangle'
  );

const dFarver =
  () => `<div class="dfarver">${DE.farver.map(f => `<div style="background:${f.hex};color:${f.paa}"><b>${f.navn}</b><code>${f.hex}</code><p>${esc(f.brug)}</p><span>Kontrast ${tal(kontrast(f.hex, f.paa))} til 1</span></div>`).join('')}</div>
<h2>Kanalfarver</h2><div class="dkanal">${D.kanaler
    .filter(k => k.type !== 'lokal')
    .map(k => {
      const t = kontrast(k.farve, '#ffffff') >= 4.5 ? '#ffffff' : '#1d1013';
      return `<div style="background:${k.farve};color:${t}">${kmark(k.id)}<b>${esc(k.navn)}</b><code>${k.farve}</code><span>${tal(kontrast(k.farve, t))} til 1</span></div>`;
    })
    .join('')}</div>
<h2>Skrift</h2><div class="to">${DE.typografi.map((t, i) => `<section><p class="${i ? 'pr2' : 'pr1'}">${i ? 'Fra april koster det 12 kroner mere at sejle til Samsø.' : 'Let skyet flertal'}</p><b>${t.navn}</b><p>${esc(t.brug)}. ${esc(t.regel)}</p></section>`).join('')}</div>`;
function kontrast(a, b) {
  const l = h => {
      const [r, g, c] = [1, 3, 5]
        .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
        .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * c;
    },
    [x, y] = [l(a), l(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10;
}
const dRegler = () =>
  `<div class="to bred"><section><ul class="tjek">${DE.regler.map(r => `<li class="ja"><div><b>${r[0]}</b><span>${esc(r[1])}</span></div></li>`).join('')}</ul></section><section class="kort"><h2>Én kilde til designet</h2><p>Former, farver og regler ligger ét sted og hentes af grafik på tv, web, apps og Bavnen. En ændring laves én gang og kontrolleres for kontrast, før den kan bruges.</p><a href="#d-wiki-designmanual">Læs hele manualen</a><p class="note">Logofilerne ligger i mappen design i projektet, både stille og levende.</p></section></div>`;

// Tolken: undertekster, synstolkning, tegnsprog og oplæste undertekster
const TST = {
  klar: ['Klar', 'god'],
  bestilt: ['Bestilt', 'obs'],
  mangler: ['Mangler', 'daarlig'],
  ikke: ['Ikke relevant', 'daempet'],
};
const vindue = min => (min < 60 ? min + ' min.' : Math.round(min / 60) + ' timer');
VIEW.tolken = () => {
  const f = ui('tolk', 'daek');
  return (
    faner(
      'tolk',
      [
        ['daek', 'Dækning og bestilling'],
        ['seer', 'Prøv som seer'],
        ['live', 'Live-tekstning'],
      ],
      f
    ) + (f === 'daek' ? tolkDaek() : f === 'seer' ? tolkSeer() : tolkLive())
  );
};
function tolkDaek() {
  const k = ui('tolkkan', 'et'),
    l = S.planer[k].filter(
      (x, i, a) => slutTid(a, i) > Math.max(1020, sendeminut()) && x.s < 1440 && x.id !== 'udfyld'
    );
  return `<div class="maalrad">${PF.tjenester
    .map(t => {
      const d = Math.round(daekning(t.id));
      return `<div class="${d >= t.maal ? 'god' : 'daarlig'}"><strong>${d} %</strong><b>${t.navn}</b><span>Målet er ${t.maal} %. ${esc(t.om)}</span></div>`;
    })
    .join('')}</div>
  <p class="note">Andel af sendetiden kl. 17-24 på DPS Ét, DPS Nu og DPS Lup, hvor tjenesten er relevant.</p>
  <div class="valgrad"><label for="tolkkan">Kanal${valg(
    'tolkkan',
    D.kanaler.filter(x => x.type === 'tv').map(x => [x.id, x.navn]),
    k,
    { 'data-felt': 'ui', 'data-k': 'tolkkan' }
  )}</label></div>
  <div class="rul"><table class="daek"><thead><tr><th>Tid</th><th>Program</th>${PF.tjenester.map(t => `<th>${t.navn}</th>`).join('')}</tr></thead><tbody>${
    l
      .map(
        x =>
          `<tr><td>${klok(x.s)}</td><td><b>${esc(PROG[x.id].titel)}</b> ${form(x.id)}</td>${PF.tjenester
            .map(t => {
              const s = tjeneste(x.id, t.id),
                y = S.tilg[x.id]?.[t.id];
              return `<td>${s === 'mangler' ? knap('bestilTilg', 'Bestil', { id: x.id, t: t.id }, 'lille') : maerke(s === 'bestilt' ? 'Klar kl. ' + tidspunkt(y.klar) : TST[s][0], TST[s][1])}</td>`;
            })
            .join('')}</tr>`
      )
      .join('') || '<tr><td colspan="6">Ikke mere på kanalen i aften.</td></tr>'
  }</tbody></table></div>
  ${S.tilg.saltvand?.udkast && tjeneste('saltvand', 'syn') === 'mangler' ? `<section class="kort"><h2>Udkast til synstolkning af Saltvand</h2><p>Bisidderen har beskrevet fire steder uden tale. En synstolk skriver dem om og indtaler dem. Det sparer cirka halvdelen af tiden.</p>${knap('bestilTilg', 'Brug udkastet', { id: 'saltvand', t: 'syn', halv: 1 }, 'primaer')}</section>` : ''}
  <p class="note">En bestilling tager fra ti minutter for oplæsning til fire timer for synstolkning. Live kan synstolkes og tolkes direkte, hvis folkene er booket.</p>`;
}
GOER.bestilTilg = d => {
  if (!maa(['tilg'], 'bestille tilgængelighed')) return;
  if (d.t === 'opl' && !program(d.id).tekst)
    return besked('Oplæsning kræver undertekster. Bestil dem først.', 'fejl');
  const u = S.tilg[d.id]?.udkast;
  S.tilg[d.id] = {
    ...S.tilg[d.id],
    udkast: d.t === 'syn' ? false : u,
    [d.t]: { status: 'bestilt', klar: S.t + TJ[d.t].frist / (d.halv ? 2 : 1) },
  };
  markér('tilgbestilt');
  besked(`${TJ[d.t].navn} til ${PROG[d.id].titel} er bestilt.`);
};

// Afspilleren bruges både her og på dps.example. Figuren er et symbol og viser ikke rigtigt tegnsprog.
const tolkfigur = i =>
  `<svg class="tolkfigur" viewBox="0 0 80 90" role="img" aria-label="Symbol for tegnsprogstolk"><rect width="80" height="90" fill="#20485a"/><path d="M14 90q0-36 26-36t26 36z" fill="#12222c"/><circle cx="40" cy="34" r="14" fill="#e3b48f"/><path d="M26 32q0-18 14-18t14 18q-6-8-14-8t-14 8z" fill="#3b2418"/><g stroke="#e3b48f" stroke-width="7" stroke-linecap="round" fill="none">${['<path d="M20 76L28 58M60 76L52 60"/>', '<path d="M20 76L16 54M60 76L48 66"/>', '<path d="M20 76L34 66M60 76L66 52"/>'][i % 3]}</g></svg>`;
const uddragFor = id =>
  PF.uddrag[id] || { sprog: 'dansk', linjer: [{ syn: '', sagt: PROG[id].om, tekst: PROG[id].om }] };
function tilgAfspiller(id) {
  const v = S.seer,
    u = uddragFor(id),
    n = +ui('tapi', 0) % u.linjer.length,
    l = u.linjer[n],
    har = t => tjeneste(id, t) === 'klar',
    t = (k, navn) => {
      const s = tjeneste(id, k);
      return `<button type="button" data-do="seervalg" data-k="${k}" aria-pressed="${!!v[k] && s === 'klar'}"${s === 'klar' ? '' : ' disabled'}><b>${navn}</b><span>${s === 'klar' ? (v[k] ? 'Til' : 'Fra') : s === 'ikke' ? 'Ikke nødvendig her' : s === 'bestilt' ? 'Er på vej' : 'Findes ikke endnu'}</span></button>`;
    };
  return `<div class="tafsp str-${v.str}${v.bag ? ' bag' : ''}"><div class="tbillede">${scene(PROG[id].scene)}${v.tegn && har('tegn') ? tolkfigur(n) : ''}${v.syn && har('syn') && l.syn ? `<p class="tsyn"><b>Synstolk:</b> ${esc(l.syn)}</p>` : ''}${v.tekst && har('tekst') ? `<p class="ttekst">${esc(l.tekst)}</p>` : ''}</div>
  <div class="tstyr"><button type="button" class="knap primaer" data-do="tapNaeste" data-n="${(n + 1) % u.linjer.length}">Næste replik</button><button type="button" class="knap" data-do="laesOp" data-id="${id}">Hør replikken</button><span>${esc(PROG[id].titel)}. Tale på ${u.sprog}.</span></div>
  <div class="tvalg">${t('tekst', 'Undertekster')}${t('syn', 'Synstolkning')}${t('tegn', 'Tegnsprog')}${t('opl', 'Oplæste undertekster')}<button type="button" data-do="seervalg" data-k="tydelig" aria-pressed="${v.tydelig}"><b>Tydelig tale</b><span>${v.tydelig ? 'Musik skrues ned' : 'Fra'}</span></button></div>
  <div class="tvalg smal"><span>Tekst</span>${[
    ['s', 'Lille'],
    ['m', 'Mellem'],
    ['l', 'Stor'],
  ]
    .map(
      ([k, n]) =>
        `<button type="button" data-do="seertekst" data-v="${k}" aria-pressed="${v.str === k}">${n}</button>`
    )
    .join(
      ''
    )}<button type="button" data-do="seervalg" data-k="bag" aria-pressed="${v.bag}">Mørk baggrund</button></div></div>`;
}
const tolkSeer = () => {
  const id = ui('tapid', 'thistlewood'),
    u = uddragFor(id);
  return `<div class="to bred"><section><label for="tapid">Program${valg(
    'tapid',
    Object.keys(PF.uddrag).map(k => [k, PROG[k].titel]),
    id,
    { 'data-felt': 'ui', 'data-k': 'tapid' }
  )}</label>${tilgAfspiller(id)}</section><section class="kort"><h2>Det hører seeren</h2>${lydspor(
    id
  )
    .map(x => `<div class="lydspor"><b>${x[0]}</b><p>${esc(x[1])}</p></div>`)
    .join(
      ''
    )}<p class="note">"Hør replikken" bruger stemmen i din browser. Har den ingen dansk stemme, kan lyden være fremmed eller mangle.</p><h3>Sådan er det bygget</h3><p>Sporene følger samme program-id hele vejen. Valget huskes på tværs af tv, web og apps, så det ikke skal træffes hver aften.</p><a href="#d-arkitektur-tilgaengelighed">Læs om arkitekturen</a></section></div>`;
};
function lydspor(id) {
  const v = S.seer,
    u = uddragFor(id),
    l = u.linjer[+ui('tapi', 0) % u.linjer.length],
    ud = [];
  if (v.syn && tjeneste(id, 'syn') === 'klar' && l.syn) ud.push(['Synstolk', l.syn]);
  if (v.opl && tjeneste(id, 'opl') === 'klar') ud.push(['Oplæst undertekst', l.tekst]);
  else ud.push([`Skuespiller, ${u.sprog}`, l.sagt]);
  return ud;
}
GOER.seervalg = d => {
  S.seer[d.k] = !S.seer[d.k];
  markér('seer:' + d.k);
};
GOER.seertekst = d => {
  S.seer.str = d.v;
};
GOER.tapNaeste = d => {
  S.ui.tapi = d.n;
};
GOER.laesOp = d => {
  const tale = window.speechSynthesis;
  if (!tale)
    return besked('Din browser kan ikke læse op. Teksten står i "Det hører seeren".', 'fejl');
  tale.cancel();
  const st = tale.getVoices(),
    u = uddragFor(d.id);
  for (const [hvem, tekst] of lydspor(d.id)) {
    const y = new SpeechSynthesisUtterance(tekst),
      sprog = hvem.includes('engelsk') ? 'en' : 'da';
    y.lang = sprog === 'en' ? 'en-GB' : 'da-DK';
    y.voice = st.find(v => v.lang.toLowerCase().startsWith(sprog)) || null;
    y.rate = hvem === 'Synstolk' ? 1.1 : 1;
    tale.speak(y);
  }
  if (st.length && !st.some(v => v.lang.toLowerCase().startsWith('da')))
    besked('Browseren har ingen dansk stemme.', 'fejl');
};
function tolkLive() {
  const m = PF.livetekst.find(x => x.id === ui('lmetode', 'gentale')),
    d = +ui('ldelay', 0),
    synlig = Math.max(0, m.forsink - d),
    ord = 130,
    fejl = Math.round((ord * 35 * m.fejl) / 100),
    pct = s => (s / 8) * 100;
  return `<div class="to"><section><h2>Hvem skriver?</h2><div class="modeller">${PF.livetekst.map(x => `<button type="button" data-do="aaben" data-k="lmetode" data-v="${x.id}" aria-pressed="${x === m}"><b>${x.navn}</b><span>${esc(x.om)}</span></button>`).join('')}</div>
  <label for="ldelay" class="mere">Hold billede og lyd tilbage: ${d} sekunder<input id="ldelay" type="range" min="0" max="8" value="${d}" data-felt="ui" data-k="ldelay"></label><p class="note">En lille forsinkelse af hele udsendelsen giver teksten tid til at nå med. Den kan ikke bruges, når en vært taler med seere i telefonen.</p></section>
  <section class="kort"><h2>${synlig ? `Teksten kommer ${tal(synlig)} sekunder efter talen` : 'Teksten følger talen'}</h2><div class="tidslag"><div><span>Tale</span><i style="left:${pct(d)}%;width:18%"></i></div><div><span>Tekst</span><i class="t" style="left:${pct(Math.max(d, m.forsink))}%;width:18%"></i></div></div><p class="akse"><span>0</span><span>8 sek.</span></p>
  <dl><dt>Fejl i Kvart i Syv</dt><dd>cirka ${tal(fejl)} af ${tal(ord * 35)} ord</dd><dt>Kan bruges</dt><dd>${m.fejl > 5 ? 'Kun med mærkning på skærmen' : 'Ja'}</dd></dl>
  <h3>Sådan kan det se ud</h3><p class="citat">${{ manus: 'Færgebilletten til Samsø stiger med 12 kroner.', gentale: 'Færgebilletten til Samsø stiger med 12 kroner.', auto: 'Færgebilletten til Samsø stiger med 12 <mark>kroer</mark>.', kun: '<mark>Fjerbilletten</mark> til Samsø stiger med 12 <mark>kroer</mark>.' }[m.id]}</p><p class="note">Forsinkelse og fejl er antagelser. De skal måles med rigtige udsendelser, også på skånsk og doggersk.</p></section></div>`;
}

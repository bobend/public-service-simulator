// Bavnen: LoRa-net til beredskabsmeddelelser
const BAVNFEJL = [
  ['fiber', 'Fiber væk'],
  ['mobil', 'Mobilnet væk'],
  ['batteri', 'Strøm væk i mere end 72 timer'],
  ['stoej', 'Støj på frekvensen i Hovedstaden'],
];
// Antaget virkning af skov, bygninger og kældre
const TERRAEN = {
  nord: 0.97,
  midt: 0.97,
  syd: 0.95,
  sjael: 0.95,
  hoved: 0.92,
  skaane: 0.86,
  dogger: 0.9,
};
const NYTTE = PF.beskedfelter.reduce((a, b) => a + b[1], 0),
  HOVED = 13;
// Sendetid for én LoRa-pakke efter Semtechs formel. pl er hele pakken med LoRaWAN-hoved, 125 kHz, kodning 4/5.
function lufttid(sf, pl) {
  const ts = 2 ** sf / 125,
    de = sf >= 11 ? 1 : 0;
  return (
    ((12.25 + 8 + Math.max(0, Math.ceil((8 * pl - 4 * sf + 28 + 16) / (4 * (sf - 2 * de))) * 5)) *
      ts) /
    1000
  );
}
function bavnregn() {
  const b = S.bavn,
    sp = PF.spredning.find(x => x.sf === +b.sf),
    byte = NYTTE + (b.sign === 'fuld' ? 64 : 0),
    pakker = Math.ceil(byte / sp.max),
    lt = lufttid(sp.sf, Math.ceil(byte / pakker) + HOVED),
    hold = 4,
    runde = pakker * lt * Math.max(hold, 10),
    g = +b.gentag;
  const enkelt = { 12: 0.82, 11: 0.8, 10: 0.77, 9: 0.72, 8: 0.66, 7: 0.58 }[sp.sf];
  const reg_ = PF.bavn.map(r => {
    const ude = r.trin > +b.trin,
      vej = (b.fejl.fiber ? 1 : 0.08) * (b.fejl.mobil ? 1 : 0.15) * 0.3,
      op = (1 - vej) * (b.fejl.batteri ? 0.15 : 1),
      p = enkelt * TERRAEN[r.region] * (b.fejl.stoej && r.region === 'hoved' ? 0.45 : 1);
    const naar = ude ? 0 : 1 - (1 - op * p) ** (1.25 * Math.sqrt(g));
    return { ...r, ude, op: ude ? 0 : op, naar: Math.min(0.985, naar) };
  });
  return {
    byte,
    pakker,
    lt,
    runde,
    tid: runde * (g - 1) + pakker * lt * hold,
    reg: reg_,
    naar:
      reg_.reduce((a, r) => a + r.mod * r.naar, 0) /
      reg_.reduce((a, r) => a + (r.ude ? 0 : r.mod), 0),
  };
}
const sek1 = s =>
  s < 60
    ? tal(Math.round(s * 10) / 10) + ' sek.'
    : Math.floor(s / 60) + ' min. ' + Math.round(s % 60) + ' sek.';
VIEW.bavnen = () => {
  const f = ui('bavnf', 'net');
  return (
    `${S.bavnVarsel ? `<p class="note obs"><b>Sendes nu:</b> ${esc(S.bavnVarsel.titel)} til ${S.bavnVarsel.regioner.length === 7 ? 'hele landet' : esc(S.bavnVarsel.regioner.map(r => REG[r].navn).join(', '))}.</p>` : ''}` +
    faner(
      'bavnf',
      [
        ['net', 'Net og dækning'],
        ['besked', 'Besked og sendetid'],
        ['plan', 'Byggeplan'],
      ],
      f
    ) +
    (f === 'net' ? bavnNet() : f === 'besked' ? bavnBesked() : bavnPlan())
  );
};
function bavnNet() {
  const r = bavnregn(),
    p = S.bavn.proeve,
    v = r.reg.find(x => x.region === ui('bavnr', 'dogger'));
  return `<div class="to bred"><section><div class="bkort"><svg viewBox="-16 0 390 232" role="group" aria-label="Skitse af basestationer i syv regioner"><path d="M96 108L118 40M96 108L106 178M106 178L206 188M206 188L238 128M238 128L316 140M96 108L22 112M118 40L238 128M206 188L316 140" class="led${S.bavn.fejl.fiber ? ' brudt' : ''}"/>${r.reg.map(x => `<g data-do="aaben" data-k="bavnr" data-v="${x.region}" tabindex="0" role="button" aria-label="${esc(REG[x.region].navn)}" class="${x.ude ? 'ude' : x.naar < 0.8 ? 'daarlig' : x.naar < 0.93 ? 'obs' : 'god'}${v === x ? ' valgt' : ''}"><circle cx="${x.x}" cy="${x.y}" r="${12 + Math.sqrt(x.gw) * 1.6}"/><text x="${x.x}" y="${x.y + 5}">${x.ude ? '–' : Math.round(x.naar * 100) + '%'}</text><text class="n" x="${x.x}" y="${x.y + 25 + Math.sqrt(x.gw) * 1.6}">${esc(REG[x.region].navn)}</text></g>`).join('')}</svg></div>
  <p class="note">Tallet er den beregnede andel af modtagerne, som får beskeden. Skitsen er ikke målfast.</p></section>
  <section class="kort"><h2>${Math.round(r.naar * 100)} % af modtagerne nås</h2><p>Efter ${sek1(r.tid)} med ${S.bavn.gentag} udsendelser.</p>${BAVNFEJL.map(([k, n]) => `<label class="radio"><input type="checkbox" id="bv-${k}" data-felt="bavnfejl" data-k="${k}"${S.bavn.fejl[k] ? ' checked' : ''}>${n}</label>`).join('')}
  <h3>${esc(REG[v.region].navn)}</h3><dl><dt>Basestationer</dt><dd>${v.gw}${v.ude ? ', ikke bygget endnu' : `, cirka ${Math.round(v.gw * v.op)} kan nås`}</dd><dt>Modtagere</dt><dd>${tal(v.mod)}</dd></dl>
  ${knap('bavnproeve', 'Send en prøve', {}, 'primaer')}${p ? `<p class="svar ${p.pct >= 90 ? 'god' : 'daarlig'}"><strong>${p.pct} %</strong> kvitterede for prøven kl. ${tidspunkt(p.t)}. ${p.pct >= 90 ? 'Målet er 90 %.' : 'Det er under målet på 90 %.'}</p>` : ''}</section></div>
  <p class="note">Bavnen er et supplement. Den erstatter ikke sirener, mobilvarsling, radio eller tv. Frekvensen er fri for alle og kan forstyrres. Dækningen skal måles, før den kan loves.</p>`;
}
GOER.bavnproeve = () => {
  if (!maa(['vagt', 'it'], 'sende prøver på Bavnen', true)) return;
  const r = bavnregn();
  S.bavn.proeve = { t: S.t, pct: Math.round(r.naar * 100) };
  markér('bavnproeve');
  if (Object.values(S.bavn.fejl).some(Boolean)) markér('bavnfejl');
  besked(
    'Prøven er sendt. Modtagerne kvitterer på tilfældige tidspunkter for ikke at tale i munden på hinanden.'
  );
};
FELT.bavnfejl = (d, v) => {
  S.bavn.fejl[d.k] = v;
};
FELT.bavn = (d, v) => {
  S.bavn[d.k] = v;
};
function bavnBesked() {
  const r = bavnregn(),
    b = S.bavn,
    sprog = {
      da: ['Dansk', 'STORMFLOD. Søg væk fra kysten nu. Gælder Dogger i 3 timer.'],
      let: ['Let dansk', 'Vandet stiger. Gå væk fra havet nu. Du får besked, når det er slut.'],
      en: ['Engelsk', 'STORM SURGE. Move away from the coast now. Dogger, next 3 hours.'],
      ikon: ['Ikon og vibration', '🌊 ⬆︎ Tre lange stød. Rødt blink.'],
    },
    s = ui('bsprog', 'da');
  return `<div class="to"><section><h2>Beskeden er en kode, ikke en tekst</h2><div class="felter-byte">${PF.beskedfelter.map((f, i) => `<i style="flex:${f[1]}" class="b${i % 3}" title="${esc(f[0])}: ${f[1]} byte">${f[1]}</i>`).join('')}${b.sign === 'fuld' ? '<i class="sig" style="flex:16" title="Signatur: 64 byte">64</i>' : ''}</div><p>${NYTTE} byte er nok til hændelse, sted, tid og gyldighed.${b.sign === 'fuld' ? ' Signaturen fylder 64 byte mere.' : ''} Modtageren kender ordene i forvejen og kan derfor vise dem på flere måder.</p>
  <div class="valgpiller">${Object.entries(sprog)
    .map(
      ([k, x]) =>
        `<button type="button" data-do="aaben" data-k="bsprog" data-v="${k}" aria-pressed="${s === k}">${x[0]}</button>`
    )
    .join('')}</div><div class="bboks"><span>Bavneboks</span><p>${sprog[s][1]}</p></div></section>
  <section class="kort"><h2>${sek1(r.tid)} fra første til sidste udsendelse</h2><label for="bv-sf">Spredningsfaktor${valg(
    'bv-sf',
    PF.spredning.map(x => [x.sf, `SF${x.sf}, højst ${x.max} byte pr. pakke`]),
    b.sf,
    { 'data-felt': 'bavn', 'data-k': 'sf' }
  )}</label><label for="bv-sign">Ægthed${valg(
    'bv-sign',
    [
      ['fuld', 'Digital signatur fra Sirenen'],
      ['faelles', 'Kun nettets fælles gruppenøgle'],
    ],
    b.sign,
    { 'data-felt': 'bavn', 'data-k': 'sign' }
  )}</label><label for="bv-gentag">Antal udsendelser: ${b.gentag}<input id="bv-gentag" type="range" min="1" max="6" value="${b.gentag}" data-felt="bavn" data-k="gentag"></label>
  <dl><dt>Pakker</dt><dd>${r.pakker}</dd><dt>Sendetid pr. pakke</dt><dd>${tal(Math.round(r.lt * 1000))} ms</dd><dt>Ventetid mellem gentagelser</dt><dd>${sek1(r.runde)}</dd></dl>
  ${b.sign === 'fuld' ? '' : '<p class="note obs">Alle modtagere har samme gruppenøgle. Bliver én boks brudt op, kan nogen sende falske varsler.</p>'}<p class="note">Beregnet for 869,4-869,65 MHz, hvor hver station højst må sende 10 % af tiden med op til 500 mW. Stationerne er delt i fire hold, så naboer ikke sender samtidig.</p></section></div>`;
}
const BTRIN = [
  [
    'Trin 1: Dogger',
    'Seks stationer og 310 modtagere. Prøver saltvand, tidevand og batterier.',
    '4 måneder',
    'Prøven når 90 % af modtagerne tre måneder i træk',
  ],
  [
    'Trin 2: Fem regioner',
    "Stationer på DPS' egne sendemaster, vandtårne og færgelejer.",
    '14 måneder',
    'Dækning er målt i hver kommune, også i kældre',
  ],
  [
    'Trin 3: Skåneland',
    'Flest stationer på grund af skov og afstande.',
    '10 måneder',
    'Én øvelse uden strøm, fiber og mobilnet i 72 timer',
  ],
];
const bavnPlan = () =>
  `<div class="to bred"><section><h2>Hvor langt er vi?</h2><div class="modeller">${BTRIN.map((t, i) => `<button type="button" data-do="bavntrin" data-v="${i + 1}" aria-pressed="${+S.bavn.trin === i + 1}"><b>${t[0]}</b><span>${esc(t[1])} ${t[2]}.</span><em>Færdig når: ${esc(t[3].toLowerCase())}</em></button>`).join('')}</div><p class="note">Vælg et trin for at se dækningen under "Net og dækning". Tiderne er antagelser.</p></section><section class="kort"><h2>Modtagere</h2>${PF.modtagere.map(m => `<div class="krav"><div><b>${m.navn}</b><br>${esc(m.om)}</div>${maerke(m.klasse, 'daempet')}</div>`).join('')}<h3>Skal afklares først</h3><ul><li>Hvem må udløse et varsel?</li><li>Aftale med myndigheden om frekvens og ansvar</li><li>Hvem skifter batterier om fem år?</li></ul><a href="#d-arkitektur-beredskabsnet">Læs hele planen</a></section></div>`;
GOER.bavntrin = d => {
  S.bavn.trin = +d.v;
};

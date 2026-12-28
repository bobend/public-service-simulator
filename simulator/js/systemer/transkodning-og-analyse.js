// Værkstedet: transkoderplatformen. Bisidderen: transkription og multimodal analyse.
function transRegn() {
  const t = S.trans,
    brug = PF.codecs.filter(c => c.id === 'h264' || t[c.id]),
    arbejde = brug.reduce((a, c) => a + c.arbejde, 0) * (t.titel ? 1.4 : 1),
    live = 8 + (t.hevc ? 12 : 0),
    fri = Math.max(0, t.noder - live),
    l = [...PF.transjobs];
  if (t.koe === 'prio') l.sort((a, b) => a.prio - b.prio);
  let ur = 0;
  const jobs = l.map(j => {
    const m = fri ? (j.min * arbejde) / fri : Infinity,
      fra = ur;
    ur += m;
    return { ...j, fra, til: ur, ok: ur <= j.frist };
  });
  return {
    brug,
    arbejde,
    live,
    fri,
    jobs,
    lager: (brug.reduce((a, c) => a + c.lager, 0) * (t.titel ? 0.85 : 1) * 3600) / 8 / 1000,
  };
}
const varighed = m =>
  !isFinite(m)
    ? 'Aldrig'
    : m < 1
      ? 'Under 1 min.'
      : m < 120
        ? Math.round(m) + ' min.'
        : m < 2880
          ? tal(Math.round(m / 6) / 10) + ' timer'
          : Math.round(m / 1440) + ' døgn';
function transkodning() {
  const t = S.trans,
    r = transRegn(),
    mb = seermbit(),
    sene = r.jobs.filter(j => !j.ok).length;
  return `<div class="omvej bred"><span>Modtaget fil<b>MXF, IMF eller signal</b></span><i></i><span>Kontrol<b>Billede, lyd, tekst</b></span><i></i><span class="sk">Mellemmaster<b>Én fælles høj kvalitet</b></span><i></i><span>Kvalitetsstige<b>${PF.stige.length} størrelser × ${r.brug.length} ${r.brug.length === 1 ? 'format' : 'formater'}</b></span><i></i><span>Pakning<b>Lyd, tekst, syn og tegn som egne spor</b></span></div>
  <div class="tal3"><div class="${sene ? 'daarlig' : 'god'}"><strong>${r.jobs.length - sene} af ${r.jobs.length}</strong><span>opgaver når fristen</span></div><div><strong>${tal(Math.round(mb * 10) / 10)}</strong><span>Mbit/s pr. seer i snit</span></div><div><strong>${tal(Math.round(r.lager * 10) / 10)}</strong><span>GB pr. time indhold</span></div><div><strong>${tal(Math.round(r.arbejde * 10) / 10)}×</strong><span>regnearbejde mod H.264 alene</span></div></div>
  <div class="to"><section><h2>Køen lige nu</h2><div class="krav"><span><b>Live, 4 tv-kanaler</b><br>Har altid egne noder</span>${maerke(r.live <= t.noder ? r.live + ' noder' : 'Mangler noder', r.live <= t.noder ? 'god' : 'daarlig')}</div>${r.jobs.map(j => `<div class="krav"><span><b>${esc(j.navn)}</b><br>${tal(j.min)} min. indhold, frist ${varighed(j.frist)}</span>${maerke('Klar om ' + varighed(j.til).toLowerCase(), j.ok ? 'god' : 'daarlig')}</div>`).join('')}<p class="note">En fil deles i små stykker, som regnes samtidig. Derfor kan ét klip bruge alle ledige noder i få sekunder.</p></section>
  <section class="kort"><h2>Prøv valgene</h2><label for="tr-noder">Noder: ${t.noder}<input id="tr-noder" type="range" min="10" max="300" step="10" value="${t.noder}" data-felt="trans" data-k="noder"></label><label for="tr-koe">Rækkefølge${valg(
    'tr-koe',
    [
      ['prio', 'Nyheder først, arkiv til sidst'],
      ['faelles', 'Først til mølle'],
    ],
    t.koe,
    { 'data-felt': 'trans', 'data-k': 'koe' }
  )}</label>
  ${PF.codecs.map(c => `<label class="radio"><input type="checkbox" id="tr-${c.id}" data-felt="trans" data-k="${c.id}"${c.id === 'h264' ? ' checked disabled' : t[c.id] ? ' checked' : ''}><span><b>${c.navn}</b> ${esc(c.om)}</span></label>`).join('')}<label class="radio"><input type="checkbox" id="tr-titel" data-felt="trans" data-k="titel"${t.titel ? ' checked' : ''}><span><b>Tilpas til hvert program</b> Natkartoflen skal bruge færre data end pokalfinalen.</span></label>
  <h3>Kvalitetsstigen</h3>${PF.stige.map(([n, b]) => soejle(n, b, 14, tal(b) + ' Mbit/s')).join('')}<p class="note">Stigen er vist for H.264. Den mindste størrelse holder gang i lyden, når nettet næsten er væk. Tal er antagelser.</p></section></div>
  <div class="knapper">${knap('koerTrans', 'Kør nyhedsklippet nu', { disabled: !r.fri }, 'primaer')}<a class="knap" href="#stroemmen" data-do="fane" data-navn="stroem" data-v="cdn">Se virkningen i CDN</a></div>`;
}
FELT.trans = (d, v) => {
  S.trans[d.k] = d.k === 'noder' ? +v : v;
};
GOER.koerTrans = () => {
  const j = transRegn().jobs.find(x => x.id === 'klip');
  udsend(
    'transkodning.faerdig.v1',
    { medie: 'dps:medie:klip-h1', formater: transRegn().brug.map(c => c.id) },
    `Nyhedsklip om færgen er klar i ${transRegn().brug.length * PF.stige.length} udgaver`
  );
  markér('trans');
  besked(`Klippet tager ${varighed(j.til).toLowerCase()} med de valgte indstillinger.`);
};

// --- Bisidderen ----------------------------------------------------------------------------------------
const KLIP = byId(PF.klip);
VIEW.bisidderen = () => {
  const f = ui('bis', 'raa');
  return (
    faner(
      'bis',
      [
        ['raa', 'Undersøg materiale'],
        ['proces', 'Arbejdsgange'],
        ['regler', 'Spilleregler'],
      ],
      f
    ) + (f === 'raa' ? bisRaa() : f === 'proces' ? bisProces() : bisRegler())
  );
};
const tsek = s => Math.floor(s / 60) + '.' + to(s % 60);
const rettet = (k, i) => S.analyse[k.id]?.[i];
function bisRaa() {
  const q = ui('bq', '').toLowerCase().trim(),
    v = KLIP[ui('bklip', 'faergen')],
    alle = PF.klip
      .filter(k => k.lag)
      .flatMap(k =>
        PF.analyselag.flatMap(([l, n]) =>
          k.lag[l].map((x, i) => ({ k, l, n, x, i, tekst: (l === 'tale' && rettet(k, i)) || x[2] }))
        )
      ),
    f = q ? alle.filter(a => a.tekst.toLowerCase().includes(q)) : [];
  return `<label for="bq">Søg i tale, billeder, lyde og skilte<input id="bq" type="search" value="${esc(ui('bq', ''))}" placeholder="Prøv sæl, færge eller panfløjte" data-felt="ui" data-k="bq" data-live="1"></label>
  ${q ? `<ul class="liste">${f.map(a => `<li><button type="button" class="raekke" data-do="aaben" data-k="bklip" data-v="${a.k.id}"><b>${esc(a.tekst)}</b><span>${esc(a.k.titel)}, ${tsek(a.x[0])}</span>${maerke(a.n, 'daempet')}</button></li>`).join('') || `<li>${tom('Intet fundet i de tre analyserede klip.')}</li>`}</ul>` : ''}
  <div class="valgpiller">${PF.klip.map(k => `<button type="button" data-do="aaben" data-k="bklip" data-v="${k.id}" aria-pressed="${k === v}">${esc(k.titel)}<b>${k.art}</b></button>`).join('')}</div>
  ${v.status === 'spaerret' ? `<section class="kort"><h2>${esc(v.titel)}</h2><p class="svar daarlig"><strong>Spærret</strong> ${esc(v.grund)}</p></section>` : bisKlip(v)}`;
}
function bisKlip(k) {
  const pct = s => (s / k.sek) * 100,
    usikre = k.lag.tale.filter((x, i) => x[3] < 75 && !rettet(k, i)).length;
  return `<div class="asp">${PF.analyselag.map(([l, n]) => `<div class="aspl s-${l}"><span>${n}</span><div>${k.lag[l].map(x => `<i style="left:${pct(x[0])}%;width:calc(${pct(x[1] - x[0])}% - 2px)" class="${x[3] < 75 ? 'usikker' : ''}" title="${esc(x[2])}, ${x[3]} %">${esc(x[2])}</i>`).join('') || '<em>Ingen</em>'}</div></div>`).join('')}<div class="aspl akse"><span></span><div><b>0.00</b><b>${tsek(k.sek)}</b></div></div></div>
  <div class="to"><section><h2>Udskrift</h2>${k.lag.tale
    .map((x, i) => {
      const r = rettet(k, i),
        u = x[3] < 75 && !r;
      return `<div class="ytring${u ? ' usikker' : ''}"><time>${tsek(x[0])}</time><div><b>${esc(x[5])}</b><p>${esc(r || x[2])}</p>${u ? `<p class="note">Bisidderen er kun ${x[3]} % sikker. Lyt til stedet: "${esc(x[4])}"</p>${knap('retTale', 'Ret efter lyden', { k: k.id, i }, 'lille')}` : ''}${!u && k.historie ? (S.citater[k.historie]?.includes(r || x[2]) ? maerke('Sendt til Pulten', 'god') : knap('brugCitat', 'Brug som citat', { k: k.id, i }, 'lille')) : ''}</div></div>`;
    })
    .join('')}</section>
  <section class="kort"><h2>${esc(k.titel)}</h2><dl><dt>Kilde</dt><dd>${esc(k.kilde)}</dd><dt>Varighed</dt><dd>${tsek(k.sek)}</dd><dt>Usikre steder</dt><dd>${usikre || 'Ingen'}</dd></dl>${k.prog ? `<h3>Udkast til synstolkning</h3><p>Der er ${k.lag.billede.length} billeder med handling og plads i pauserne.</p>${knap('tilTolken', S.tilg[k.prog]?.udkast ? 'Sendt til Tolken' : 'Send udkast til Tolken', { k: k.id, disabled: !!S.tilg[k.prog]?.udkast || usikre > 0 }, 'primaer')}${usikre ? '<p class="note">Ret de usikre steder først.</p>' : ''}` : ''}<h3>Det gemmes</h3><p>Model, tidspunkt, sikkerhed og hvem der rettede. Originalen ændres aldrig.</p><p class="note">Eksemplerne er faste. Simulatoren kalder ingen AI-tjeneste.</p></section></div>`;
}
GOER.retTale = d => {
  (S.analyse[d.k] ??= {})[d.i] = KLIP[d.k].lag.tale[d.i][4];
  markér('analyseret');
};
GOER.brugCitat = d => {
  if (!maa(['journalist', 'redaktoer'], 'sende citater til Pulten')) return;
  const k = KLIP[d.k],
    x = k.lag.tale[d.i];
  udsend(
    'analyse.klar.v1',
    { til: 'pulten', historie: k.historie, medie: k.id, fra: x[0], tekst: rettet(k, d.i) || x[2] },
    `Kontrolleret citat fra "${k.titel}"`
  );
  besked('Citatet ligger i Pulten med henvisning til tidspunktet i optagelsen.');
};
GOER.tilTolken = d => {
  const k = KLIP[d.k];
  udsend(
    'analyse.klar.v1',
    { til: 'tolken', program: k.prog, medie: k.id },
    `Udkast til synstolkning af ${PROG[k.prog].titel}`
  );
  besked('Udkastet ligger i Tolken. En synstolk skriver det om.');
};
function bisProces() {
  const v = PF.processer.find(p => p.id === ui('bproc', 'raa'));
  return `<div class="to"><section><ul class="liste">${PF.processer.map(p => `<li><button type="button" class="raekke${p === v ? ' valgt' : ''}" data-do="aaben" data-k="bproc" data-v="${p.id}"><b>${esc(p.navn)}</b><span>${esc(p.ind)}</span>${maerke(p.tid, 'daempet')}</button></li>`).join('')}</ul></section><section class="kort"><h2>${esc(v.navn)}</h2><ol class="ptrin"><li class="ind_">${esc(v.ind)}</li>${v.trin.map(t => `<li>${esc(t)}</li>`).join('')}<li class="menneske">${esc(v.menneske)}</li><li class="ud_">${esc(v.ud)}</li></ol><dl><dt>Kører</dt><dd>${esc(v.sted)}</dd><dt>Tager</dt><dd>${esc(v.tid)}</dd></dl><p class="note">Det gule trin er altid et menneske. Uden det kommer resultatet ikke videre.</p></section></div>`;
}
const bisRegler = () =>
  `<div class="to"><section><h2>Må gerne</h2><ul class="tjek">${[
    ['Skrive ud og søge', 'Citater kontrolleres altid mod lyden'],
    ['Beskrive, hvad der ses', '"Kvinde i gul regnjakke", ikke hvem hun er'],
    ['Foreslå klip og kapitler', 'En redaktør vælger'],
    ['Genkende musik', 'Til indberetning og rettigheder'],
  ]
    .map(x => `<li class="ja"><div><b>${x[0]}</b><span>${x[1]}</span></div></li>`)
    .join('')}</ul></section><section><h2>Må ikke</h2><ul class="tjek">${[
    ['Genkende ansigter på private personer', 'Navne sættes på af redaktionen'],
    ['Analysere anonyme kilder', 'Kildezonen har ingen forbindelse hertil'],
    ['Bruge Hylde 37', 'Rettighederne er ukendte'],
    ["Træne modeller på DPS' indhold uden aftale", 'Kræver afklaring af rettigheder'],
    ['Udgive selv', 'Heller ikke om natten'],
  ]
    .map(x => `<li class="nej"><div><b>${x[0]}</b><span>${x[1]}</span></div></li>`)
    .join('')}</ul></section></div>`;

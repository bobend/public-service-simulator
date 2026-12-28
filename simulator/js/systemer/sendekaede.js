// Masten: sendekæde, continuity og nødsendeplaner. Strømmen: medie-CDN.
const nodeOk = (id, ben) => !S.kaede.fejl[id + ben];
function sendekaede() {
  const kr_ = S.kaede.kryds,
    ok = kaedeOk(),
    l = PF.kaede,
    helt = b => l.every(k => nodeOk(k.id, b));
  const brug = k => (!ok ? '' : kr_ ? (nodeOk(k.id, 'a') ? 'a' : 'b') : helt('a') ? 'a' : 'b'),
    sidste = brug(l.at(-1)),
    fejl = Object.values(S.kaede.fejl).filter(Boolean).length;
  const v = PF.leveringer.find(x => x.id === ui('lev', 'antenne')),
    faelles = l.reduce((a, k) => a + k.ms, 0),
    sekv = x => (faelles + x.led.reduce((a, y) => a + y[1], 0)) / 1000,
    dele = [['Studie til transport', faelles], ...v.led],
    sum = dele.reduce((a, x) => a + x[1], 0);
  return `<div class="over"><h2>${!ok ? 'Kæden er brudt. Kanalerne viser Pausekartoflen' : fejl ? 'Der sendes, men kæden er svækket' : 'Begge ben er hele'}</h2>${maerke(ok ? (fejl ? 'Uden reserve et sted' : 'Normal') : 'Sort', ok ? (fejl ? 'obs' : 'god') : 'daarlig')}</div>
  <p>Klik på et led for at afbryde det. Ben A og ben B sender det samme hele tiden, og næste led vælger det signal, der er i orden.</p>
  <div class="rul"><div class="kaede${kr_ ? ' kryds' : ''}">${l.map(k => `<div class="kled"><h3>${k.navn}</h3>${['a', 'b'].map(b => `<button type="button" data-do="kaedeKlik" data-k="${k.id}${b}" class="${nodeOk(k.id, b) ? (brug(k) === b ? 'brug' : '') : 'fejl'}"><b>${b.toUpperCase()}</b> ${esc(k[b])}<span>${!nodeOk(k.id, b) ? 'Afbrudt' : brug(k) === b ? 'I brug' : 'Klar'}</span></button>`).join('')}<p>${esc(k.om)}</p></div>`).join('')}<div class="kled ud"><h3>Ud til</h3><p>Sendemaster<br>Kabel og fiber<br>Strømmen<br>DAB+ og FM</p></div></div></div>
  <div class="knapper"><label class="radio"><input type="checkbox" id="kryds" data-felt="kryds"${kr_ ? ' checked' : ''}>Krydsforbindelser mellem benene</label>${fejl ? knap('kaedeHel', 'Genopret alt', {}) : ''}${!ok ? '<a class="knap primaer" href="#masten" data-do="fane" data-navn="mast" data-v="noed">Find en nødsendeplan</a>' : ''}</div>
  <p class="note">${kr_ ? 'Med krydsforbindelser bryder kæden først, når begge ben svigter i samme led.' : 'Uden krydsforbindelser skal ét ben være helt hele vejen. Én fejl i hvert ben er nok til at slukke.'}</p>
  <section class="kort"><h2>Hvor gammelt er "live"?</h2><div class="valgpiller">${PF.leveringer.map(x => `<button type="button" data-do="aaben" data-k="lev" data-v="${x.id}" aria-pressed="${x === v}">${x.navn}<b>${tal(Math.round(sekv(x) * 10) / 10)} sek.</b></button>`).join('')}</div>
  <div class="fbar">${dele.map(([n, ms], i) => `<i class="f${i}" style="flex:${Math.max(ms, sum * 0.03)}" title="${esc(n)}"></i>`).join('')}</div><ul class="ftekster">${dele.map(([n, ms], i) => `<li><i class="f${i}"></i>${esc(n)} <b>${tal(ms / 1000)} sek.</b></li>`).join('')}</ul><p class="note">Antagelser. Under pokalfinalen hører man naboen juble først. Beredskab må derfor aldrig bygge på streaming alene.</p></section>`;
}
GOER.kaedeKlik = d => {
  if (!maa(['vagt', 'it'], 'afbryde sendekæden', true)) return;
  S.kaede.fejl[d.k] = !S.kaede.fejl[d.k];
  if (!kaedeOk()) {
    markér('kaedebrud');
    sag('Sendekæden er brudt', 'masten');
  }
};
GOER.kaedeHel = () => {
  S.kaede.fejl = {};
  S.sager
    .filter(x => x.titel === 'Sendekæden er brudt' && !x.lukket)
    .forEach(x => {
      x.lukket = S.t;
      x.aarsag = 'Led genoprettet';
    });
  markér('kaedehel');
};
FELT.kryds = (_, v) => {
  S.kaede.kryds = v;
};

// Fylder hullet frem til næste faste tidspunkt. Prøver alle kombinationer af elementer.
function overgang(hul) {
  const ud = [];
  if (hul < 0) return { ud, rest: hul, sent: -hul };
  const tag = (n, s, c) => {
    ud.push([n, s, c]);
    hul -= s;
  };
  if (hul >= 25) tag('Speak: programoplysning og tilgængelighed', 15, 'speak');
  const ident = hul >= 10 ? 10 : 0,
    l = PF.pauseelementer;
  let bedst = [],
    sum = 0;
  for (let m = 1; m < 1 << l.length; m++) {
    const v = l.filter((_, i) => (m >> i) & 1),
      s = v.reduce((a, x) => a + x.sek, 0);
    if (s <= hul - ident && (s > sum || (s === sum && v.length < bedst.length))) {
      bedst = v;
      sum = s;
    }
  }
  bedst.forEach(x => tag(x.navn, x.sek, 'trailer'));
  const luft = hul - ident;
  if (luft > 0) {
    ud.push(['Urskive med lyd fra næste program', luft, 'luft']);
    hul -= luft;
  }
  if (ident) tag('Kanalens kending', 10, 'kending');
  return { ud, rest: 0, sent: 0 };
}
const mmss = s => klok(Math.floor(s / 60)) + '.' + to(Math.round(s % 60));
function continuity() {
  const over = +ui('contover', 0),
    plan = 1157.5 * 60,
    anker = 1160 * 60,
    slut = plan + over,
    o = overgang(anker - slut);
  let t = slut;
  return `<div class="to"><section><h2>Fra Kvart i Syv til Vejrforliget</h2><p>Continuity er det led, hvor kanalen samles. Her fyldes hullet mellem to programmer, så næste program begynder på sekundet.</p>
  <label for="contover">Kvart i Syv slutter ${over ? `${Math.abs(over)} sekunder ${over > 0 ? 'for sent' : 'for tidligt'}` : 'til tiden'}<input id="contover" type="range" min="-90" max="180" step="5" value="${over}" data-felt="ui" data-k="contover"></label>
  <div class="contlinje">${o.ud.map(x => `<i class="${x[2]}" style="flex:${x[1]}" title="${esc(x[0])}, ${x[1]} sek."></i>`).join('')}<b>Vejrforliget</b></div>
  ${o.sent ? `<p class="note obs">Der er ingen pause tilbage. Vejrforliget begynder ${o.sent} sekunder for sent. Er det mere end to minutter, så brug reglerne under <a href="#masten" data-do="fane" data-navn="mast" data-v="afvikling">Afvikling</a>.</p>` : ''}
  <table class="cont"><thead><tr><th>Tid</th><th>Element</th><th>Varighed</th></tr></thead><tbody>${o.ud
    .map(x => {
      const r = `<tr><td>${mmss(t)}</td><td><b>${esc(x[0])}</b></td><td>${x[1]} sek.</td></tr>`;
      t += x[1];
      return r;
    })
    .join(
      ''
    )}<tr class="valgt"><td>${mmss(Math.max(anker, slut))}</td><td><b>Vejrforliget</b></td><td>Live</td></tr></tbody></table></section>
  <section class="kort"><h2>Lag på kanalen</h2><ul class="tjek">${[
    ['Program', 'Live eller fil, valgt efter planen'],
    ['Logo og varsler', 'Lægges på som sidste billede, så Sirenen altid ligger øverst'],
    [
      'Speak',
      `Indtalt på forhånd. Slutter ${over > 60 ? 'tidligt i dag' : 'to sekunder før næste program'}`,
    ],
    ['Undertekster og lydspor', 'Følger programmet gennem overgangen'],
    ['Mærker', 'Start, slut og indslag til Strømmen'],
  ]
    .map(x => `<li class="ja"><div><b>${x[0]}</b><span>${esc(x[1])}</span></div></li>`)
    .join(
      ''
    )}</ul><h3>Regler</h3><p>Speak bortfalder før trailere, når tiden er knap. Kendingen bortfalder til sidst. Beredskab afbryder altid straks.</p><p>Radio har samme led. Her er kravet, at der aldrig er stille i mere end ti sekunder, bortset fra Radio Hede.</p></section></div>`;
}

function noedplan() {
  const v = NOED[ui('npl', S.noed?.id || 'n4')],
    a = S.noed?.id === v.id ? S.noed : null;
  return `<div class="to"><section><h2>${S.noed ? `Nødplan ${S.noed.id.toUpperCase()} er i brug` : 'Seks planer'}</h2><ul class="liste">${PF.noedplaner.map(n => `<li><button type="button" class="raekke${n === v ? ' valgt' : ''}" data-do="aaben" data-k="npl" data-v="${n.id}"><b>${n.id.toUpperCase()}: ${esc(n.navn)}</b><span>${esc(n.udloeser)}</span>${maerke(S.noed?.id === n.id ? 'I brug' : `${n.maal} min.`, S.noed?.id === n.id ? 'daarlig' : 'daempet')}</button></li>`).join('')}</ul><p class="note">Tallet er målet for, hvornår DPS er i luften igen.</p></section>
  <section class="kort"><h2>${esc(v.navn)}</h2><p>${esc(v.sender)}</p><ol class="noedtrin">${v.trin.map((t, i) => `<li class="${a && a.gjort > i ? 'ok' : ''}"><time>${t[0]} min.</time><div><b>${esc(t[1])}</b><span>${esc(t[2])}</span></div>${a ? (a.gjort === i ? knap('noedtrin', 'Udført', {}, 'lille primaer') : a.gjort > i ? maerke(`Efter ${a.tider[i]} min.`, a.tider[i] <= t[0] + 5 ? 'god' : 'obs') : '') : ''}</li>`).join('')}</ol>
  <div class="knapper">${a ? knap('noedslut', 'Tilbage til normal', { disabled: a.gjort < v.trin.length }, 'primaer') : knap('noedstart', 'Tag planen i brug', { id: v.id, disabled: !!S.noed }, 'primaer')}${v.samler && a ? '<a class="knap" href="#overblik">Se skærmvæggen</a>' : ''}</div>
  ${v.time ? `<h3>Den faste nødtime</h3><table><tbody>${v.time.map(x => `<tr><td><b>${x[0]}</b></td><td>${esc(x[1])}</td></tr>`).join('')}</tbody></table>` : ''}</section></div>`;
}
GOER.noedstart = d => {
  if (!maa(['vagt'], 'tage en nødsendeplan i brug', true)) return;
  S.noed = { id: d.id, t: S.t, gjort: 0, tider: [] };
  udsend(
    'noedplan.aktiveret.v1',
    { plan: d.id },
    `Nødplan ${d.id.toUpperCase()}: ${NOED[d.id].navn}`
  );
  besked(
    NOED[d.id].samler
      ? 'Alle kanaler viser nu den fælles nødudsendelse.'
      : 'Planen er i brug. Følg trinene.'
  );
};
GOER.noedtrin = () => {
  S.noed.tider.push(S.t - S.noed.t);
  S.noed.gjort++;
};
GOER.noedslut = () => {
  const id = S.noed.id;
  S.noed = null;
  udsend('noedplan.afsluttet.v1', { plan: id }, `Nødplan ${id.toUpperCase()} er afsluttet`);
  besked('Kanalerne følger sendeplanen igen.');
};

// --- Medie-CDN ----------------------------------------------------------------------------------
const seermbit = () => {
  const t = S.trans;
  let rest = 1,
    s = 0;
  for (const c of [...PF.codecs].reverse())
    if (c.id === 'h264' || t[c.id]) {
      const a = Math.min(rest, c.andel);
      s += a * c.mbit;
      rest -= a;
    }
  return s * (t.titel ? 0.85 : 1);
};
function cdnRegn() {
  const c = S.cdn,
    mb = seermbit(),
    oensket = (c.seere * mb) / 1e6,
    l = PF.cdn.map(n => ({ ...n, til: n.id === 'c' ? c.c : n.id === 'd' ? c.d : true })),
    oppe = l.filter(n => n.til && !c.fejl[n.id]),
    kap = oppe.reduce((a, n) => a + n.tbit, 0),
    ud = Math.min(oensket, kap);
  l.forEach(n => {
    n.last = oppe.includes(n) ? (ud * n.tbit) / kap : 0;
  });
  const stk = c.profil === 'lav' ? 0.5 : 4,
    spor = 4 * (PF.stige.length + 2) + 11 * 2,
    pr = spor / stk,
    kant = 40,
    op = pr * oppe.length * (c.skaerm ? 1 : kant);
  return {
    l,
    oppe,
    kap,
    oensket,
    mbit: c.seere && kap ? Math.min(mb, (kap * 1e6) / c.seere) : 0,
    fuld: mb,
    op,
    hen: (c.seere * 2) / stk,
    sek: c.profil === 'lav' ? 4.6 : 22,
  };
}
function cdnSide() {
  const c = S.cdn,
    r = cdnRegn(),
    trin = PF.stige.find(x => x[1] <= r.mbit * 1.25) || PF.stige.at(-1),
    faldne = r.l.filter(n => n.til && c.fejl[n.id]);
  return `<div class="valgrad"><label for="cdnseere">Situation${valg(
    'cdnseere',
    PF.situationer.map(s => [s[2], `${s[1]}, ${tal(s[2])} seere`]),
    c.seere,
    { 'data-felt': 'cdnseere' }
  )}</label></div>
  <div class="tal3"><div><strong>${tal(Math.round(r.oensket * 100) / 100)}</strong><span>Tbit/s vil seerne have</span></div><div class="${r.kap < r.oensket ? 'daarlig' : 'god'}"><strong>${tal(r.kap)}</strong><span>Tbit/s er til rådighed</span></div><div class="${r.mbit < r.fuld * 0.95 ? 'daarlig' : ''}"><strong>${trin[0]}</strong><span>typisk kvalitet, ${tal(Math.round(r.mbit * 10) / 10)} Mbit/s</span></div><div><strong>${tal(Math.round(r.op))}</strong><span>hentninger pr. sekund hos DPS</span></div></div>
  <div class="to"><section><h2>Leveringsnet</h2>${r.l.map(n => `<div class="cdnnet"><div><b>${esc(n.navn)}</b><span>${esc(n.om)}</span></div><i class="maaler"><i style="width:${(n.last / 4) * 100}%"></i><u style="left:${(n.tbit / 4) * 100}%"></u></i><strong>${!n.til ? 'Ikke i brug' : c.fejl[n.id] ? 'Nede' : tal(Math.round(n.last * 100) / 100) + ' af ' + tal(n.tbit)}</strong>${n.til ? knap('cdnfejl', c.fejl[n.id] ? 'Genopret' : 'Afbryd', { id: n.id }, 'lille') : '<span></span>'}</div>`).join('')}
  ${faldne.length ? `<p class="note obs">${esc(faldne.map(n => n.navn).join(' og '))} er nede. ${!r.oppe.length ? 'Ingen kan streame. Antenne-tv og radio fortsætter.' : c.styring === 'server' ? 'Afspilleren prøver næste net med det samme. Alle er flyttet, når styringen er hentet igen, senest efter fem minutter.' : 'Navneopslag er husket hos seerne. Nogle er væk i op til en halv time.'}</p>` : ''}
  <div class="omvej"><span>Kodning<b>To ben</b></span><i></i><span>Pakning og oprindelse<b>DC Kalk og DC Klint</b></span><i></i>${c.skaerm ? '<span class="sk">Skjold<b>Samler hentninger</b></span><i></i>' : ''}<span>Leveringsnet<b>${r.oppe.length} i brug</b></span><i></i><span>Seere<b>${tal(c.seere)}</b></span></div></section>
  <section class="kort"><h2>Prøv valgene</h2>${[
    ['skaerm', 'Skjold foran oprindelsen'],
    ['c', 'Køb Net C som reserve'],
    ['d', 'Egne servere hos bredbåndsselskaberne'],
  ]
    .map(
      ([k, n]) =>
        `<label class="radio"><input type="checkbox" id="cdn-${k}" data-felt="cdnvalg" data-k="${k}"${c[k] ? ' checked' : ''}>${n}</label>`
    )
    .join('')}
  <label for="cdn-profil" class="mere">Forsinkelse${valg(
    'cdn-profil',
    [
      ['std', 'Almindelig, stykker på 4 sekunder'],
      ['lav', 'Lav, stykker på et halvt sekund'],
    ],
    c.profil,
    { 'data-felt': 'cdnvalg', 'data-k': 'profil' }
  )}</label><label for="cdn-styring">Skift mellem net${valg(
    'cdn-styring',
    [
      ['server', 'Styring via afspilleren'],
      ['dns', 'Navneopslag (DNS)'],
    ],
    c.styring,
    { 'data-felt': 'cdnvalg', 'data-k': 'styring' }
  )}</label>
  <dl><dt>Hentninger hos seerne</dt><dd>${tal(Math.round(r.hen))} pr. sekund</dd><dt>Forsinkelse</dt><dd>cirka ${tal(r.sek)} sekunder</dd><dt>Data pr. seer</dt><dd>${tal(Math.round(r.fuld * 100) / 100)} Mbit/s, bestemt i <a href="#vaerkstedet" data-do="fane" data-navn="vaerk" data-v="trans">Værkstedet</a></dd></dl><p class="note">Kapacitet, antal kanter (40 pr. net) og data pr. seer er antagelser. Fordelingen beregnes ud fra dem.</p></section></div>`;
}
FELT.cdnseere = (_, v) => {
  S.cdn.seere = +v;
};
FELT.cdnvalg = (d, v) => {
  S.cdn[d.k] = v;
};
GOER.cdnfejl = d => {
  S.cdn.fejl[d.id] = !S.cdn.fejl[d.id];
  markér('cdnfejl');
};

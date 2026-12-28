// Husholdningen, Måleren, Rørposten, Vagttårnet og Systemkort
VIEW.husholdningen = () => {
  const nye = S.fakturaer.filter(f => f.status === 'ny'),
    brugt = Object.fromEntries(
      D.direktorater.map((d, i) => [
        d.id,
        d.budget * (0.178 + ((i * 7) % 5) * 0.009) +
          S.fakturaer
            .filter(f => f.status === 'ok' && f.direktorat === d.id)
            .reduce((a, f) => a + f.beloeb / 1e6, 0),
      ])
    ),
    sum = Object.values(brugt).reduce((a, b) => a + b, 0);
  return `<div class="to"><section><h2>Fakturaer til godkendelse</h2>${nye.length ? `<ul class="liste">${nye.map(f => `<li class="faktura"><div><b>${esc(f.fra)}</b><span>${esc(f.tekst)}. ${esc(DIR[f.direktorat].navn)}</span></div><strong>${kr(f.beloeb)}</strong>${knap('betal', 'Godkend', { id: f.id }, 'lille primaer')}${knap('afvisF', 'Afvis', { id: f.id }, 'lille')}</li>`).join('')}</ul>` : tom('Ingen fakturaer venter. Økonomi holder en meget kort pause.')}
  <h2>Live events</h2>${
    U.begivenheder
      .filter(b => S.events[b.id].status === 'godkendt')
      .map(
        b =>
          `<div class="krav"><span>${esc(b.navn)}</span><strong>${kr(eventpris(b))}</strong></div>`
      )
      .join('') || tom('Ingen godkendte events endnu. De planlægges i Nøgleskabet.')
  }</section>
  <section class="kort"><h2>${tal(Math.round(sum))} af ${tal(D.dps.budgetMio)} mio. kr. er brugt</h2><p class="note">Forbrug i procent af årets budget. 19 % af året er gået.</p>${D.direktorater.map(d => soejle(d.navn, (brugt[d.id] / d.budget) * 100, 30, ((brugt[d.id] / d.budget) * 100).toFixed(1).replace('.', ',') + ' %')).join('')}</section></div>`;
};
GOER.betal = d => {
  const f = S.fakturaer.find(x => x.id === d.id);
  f.status = 'ok';
  udsend(
    'faktura.godkendt.v1',
    { faktura: f.id, beloeb: f.beloeb },
    `Faktura fra ${f.fra} er godkendt`
  );
  besked(`${kr(f.beloeb)} betales på fredag.`);
};
GOER.afvisF = d => {
  S.fakturaer.find(x => x.id === d.id).status = 'afvist';
};

const minutterDansk = () => {
  let da = 0;
  S.planer.et.forEach((x, i, a) => {
    const s = Math.max(x.s, 1020),
      e = Math.min(slutTid(a, i), 1380);
    if (e > s && PROG[x.id].kilde !== 'indkøb') da += e - s;
  });
  return (da / 360) * 100;
};
VIEW.maaleren = () => {
  const l = D.kanaler.map(k => [k, seere(k.id)]),
    max = Math.max(...l.map(x => x[1])),
    vk = KAN[ui('mkanal', 'et')],
    tekst =
      (D.programmer.filter(p => p.genre !== 'Radio' && !p.event && program(p.id).tekst).length /
        D.programmer.filter(p => p.genre !== 'Radio' && !p.event).length) *
      100;
  const krav = [
    ['Dansk indhold på DPS Ét kl. 17-23', minutterDansk(), 65],
    ['Dansk musik på DPS Strøm', danskandel(S.playlister.stroem), 40],
    ['Dansk musik på DPS Puls', danskandel(S.playlister.puls), 30],
    ['Tv-programmer med undertekster', tekst, 100],
    [
      'Anbefalinger med høj public service-værdi',
      (anbefal().filter(a => a.p.rug >= 4).length / 9) * 100,
      33,
    ],
  ];
  return `<div class="to"><section><h2>${tal(l.reduce((a, x) => a + x[1], 0))}.000 ser eller lytter lige nu</h2>${l.map(([k, n]) => `<button type="button" class="soejleknap" data-do="aaben" data-k="mkanal" data-v="${k.id}" aria-pressed="${k === vk}">${soejle(k.type === 'lokal' ? REG[k.region].kaelenavn : k.navn, n, max, n + '.000')}</button>`).join('')}<p class="note">Simulerede tal, beregnet ud fra tidspunkt, program og kanal.</p></section>
  <section class="kort"><h2>${esc(vk.navn)} i dag</h2><div class="graf" id="graf" data-kanal="${vk.id}"></div><h2>Kontrakten med staten</h2>${krav.map(([n, v, k]) => `<div class="krav"><span>${esc(n)}</span><strong>${Math.round(v)} %</strong>${maerke(Math.round(v) >= k ? `Opfyldt, krav ${k} %` : `Mangler, krav ${k} %`, Math.round(v) >= k ? 'god' : 'daarlig')}</div>`).join('')}<p class="note">Beregnet direkte fra Tavlen, Pladetasken, Værkstedet og Nikket. Skift noget dér, og se tallet ændre sig.</p></section></div>`;
};
function tegnGraf() {
  const el = document.getElementById('graf');
  if (!el) return;
  const k = el.dataset.kanal,
    B = Math.max(240, el.clientWidth),
    H = 190,
    v = 44,
    b = 24,
    nu = sendeminut(),
    start = S.t - nu,
    P = [];
  for (let m = 360; m <= 1800; m += 20) P.push([m, seere(k, start + m)]);
  const max = Math.max(...P.map(p => p[1]), 5),
    trin = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(t => max / t <= 4) || 1000,
    top = Math.ceil(max / trin) * trin,
    X = m => v + ((m - 360) / 1440) * (B - v - 8),
    Y = n => 10 + (1 - n / top) * (H - b - 10);
  const linje = a =>
      a.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''),
    foer = P.filter(p => p[0] <= nu),
    efter = P.filter(p => p[0] >= nu - 20);
  el.innerHTML = `<svg width="${B}" height="${H}" role="img" aria-label="Publikum gennem sendedagen i tusinder">${Array.from({ length: top / trin + 1 }, (_, i) => `<path d="M${v} ${Y(i * trin)}H${B - 8}" stroke="var(--linje)"/><text x="${v - 6}" y="${Y(i * trin) + 4}" text-anchor="end">${i * trin}</text>`).join('')}${[360, 720, 1080, 1440, 1800].map((m, i) => `<text x="${X(m)}" y="${H - 6}" text-anchor="${i === 4 ? 'end' : i ? 'middle' : 'start'}">${klok(m)}</text>`).join('')}<path d="${linje(foer)}" fill="none" stroke="var(--roed)" stroke-width="2"/><path d="${linje(efter)}" fill="none" stroke="var(--roed)" stroke-width="2" stroke-dasharray="2 5"/><g class="hv" hidden><path d="M0 10V${H - b}" stroke="var(--ink)"/><circle r="4" fill="var(--roed)"/></g></svg><p class="note" id="graftekst">Tusinder. Stiplet linje er forventet publikum.</p>`;
  const svg = el.firstChild,
    hv = svg.querySelector('.hv'),
    t = el.querySelector('#graftekst');
  svg.onpointermove = e => {
    const m = 360 + ((e.clientX - svg.getBoundingClientRect().left - v) / (B - v - 8)) * 1440,
      p = P.reduce((a, q) => (Math.abs(q[0] - m) < Math.abs(a[0] - m) ? q : a));
    hv.removeAttribute('hidden');
    hv.firstChild.setAttribute('transform', `translate(${X(p[0])} 0)`);
    hv.lastChild.setAttribute('cx', X(p[0]));
    hv.lastChild.setAttribute('cy', Y(p[1]));
    t.textContent = `Kl. ${klok(p[0])}: ${p[1]}.000, ${titelFor(paaSkaerm(k, start + p[0]))}`;
  };
  svg.onpointerleave = () => {
    hv.setAttribute('hidden', '');
    t.textContent = 'Tusinder. Stiplet linje er forventet publikum.';
  };
}

VIEW.roerposten = () => {
  const f = ui('rf', ''),
    l = S.log.filter(h => !f || h.fra === f || TYPE[h.type].til.includes(f)),
    v = S.log.find(h => String(h.nr) === ui('rh')) || l[0],
    koe = Object.entries(S.koe).filter(([k, q]) => q.length && k !== 'batch');
  const pay = v && {
    specversion: '1.0',
    id: 'dps-' + String(v.nr).padStart(6, '0'),
    type: 'dps.' + v.type,
    source: '/' + v.fra,
    time: isoDag(v.t) + 'T' + tidspunkt(v.t).replace('.', ':') + ':00+01:00',
    datacontenttype: 'application/json',
    data: v.data,
  };
  return `${valgt('integration') === 'batch' ? `<p class="note obs">Laboratoriet kører med filer hver halve time. ${(S.koe.batch || []).length} hændelser venter til kl. ${klok(Math.ceil((sendeminut() + 1) / 30) * 30)}.</p>` : valgt('integration') === 'direkte' ? `<p class="note obs">Laboratoriet kører med direkte kald. ${S.tabt} ${S.tabt === 1 ? 'hændelse er gået tabt' : 'hændelser er gået tabt'}, fordi modtageren var nede.</p>` : ''}${S.nede.roerposten !== undefined ? `<p class="note obs">Rørposten er nede. ${(S.koe.roerposten || []).length} hændelser venter hos afsenderne. <a href="#vagttaarnet">Genopret i Vagttårnet</a></p>` : koe.length ? `<p class="note obs">I kø: ${koe.map(([k, q]) => `${esc(SYS[k].navn)} (${q.length})`).join(', ')}</p>` : ''}
  <div class="to"><section><label for="rf">Vis hændelser for${valg('rf', [['', 'Alle systemer'], ...D.systemer.filter(s => D.haendelser.some(h => h.fra === s.id || h.til.includes(s.id))).map(s => [s.id, s.navn])], f, { 'data-felt': 'ui', 'data-k': 'rf' })}</label>${
    l.length
      ? `<ul class="liste">${l
          .slice(0, 25)
          .map(
            h =>
              `<li><button type="button" class="raekke${h === v ? ' valgt' : ''}" data-do="aaben" data-k="rh" data-v="${h.nr}"><b>${esc(h.tekst)}</b><span>${tidspunkt(h.t)}. ${esc(SYS[h.fra].navn)} til ${esc(TYPE[h.type].til.map(x => SYS[x].navn).join(', '))}</span>${h.status === 'leveret' ? '' : maerke(h.status, h.status === 'tabt' ? 'daarlig' : 'obs')}</button></li>`
          )
          .join('')}</ul>`
      : tom('Ingen hændelser endnu. Gør noget i et af systemerne, eller vent et øjeblik.')
  }</section>
  <section class="kort">${v ? `<h2><code>${esc(v.type)}</code></h2><p>${esc(TYPE[v.type].om)}.</p><div class="rute"><span>${esc(SYS[v.fra].navn)}</span><i></i><div>${TYPE[v.type].til.map(x => `<a href="#${x}">${esc(SYS[x].navn)}</a>`).join('')}</div></div><pre><code>${esc(JSON.stringify(pay, null, 2))}</code></pre>` : '<h2>Vælg en hændelse</h2>'}<p><a href="#d-arkitektur-haendelseskatalog">Se hele hændelseskataloget</a></p></section></div>`;
};

VIEW.vagttaarnet = () => {
  const v = SYS[ui('vsys', 'roerposten')],
    rammer = D.systemer.filter(s => s.deps.includes(v.id)),
    aabne = S.sager.filter(s => !s.lukket),
    ned = Object.keys(S.nede).length;
  return `<div class="to bred"><section><h2>${ned ? `${ned} ${ned === 1 ? 'system' : 'systemer'} er nede` : 'Alle systemer er i drift'}</h2>${D.domaener
    .map(
      d =>
        `<div class="dgruppe"><h3>${esc(d.navn)}</h3><div>${D.systemer
          .filter(s => s.dom === d.id)
          .map(s => {
            const t = drift(s.id);
            return `<button type="button" class="lampe ${{ nede: 'daarlig', berørt: 'obs', 'i drift': 'god' }[t]}${s === v ? ' valgt' : ''}" data-do="aaben" data-k="vsys" data-v="${s.id}"><b>${esc(s.navn)}</b><span>${t[0].toUpperCase() + t.slice(1)}${S.koe[s.id]?.length ? `, ${S.koe[s.id].length} i kø` : ''}</span></button>`;
          })
          .join('')}</div></div>`
    )
    .join('')}</section>
  <section class="kort"><div class="over"><h2>${esc(v.navn)}</h2>${maerke('Klasse ' + v.klasse)}</div><p>${esc(v.kort)}</p><dl><dt>Kan ramme</dt><dd>${rammer.length ? rammer.map(s => esc(s.navn)).join(', ') : 'Ingen andre systemer'}</dd><dt>Afhænger af</dt><dd>${v.deps.length ? v.deps.map(x => esc(SYS[x].navn)).join(', ') : 'Ingen andre systemer'}</dd></dl><div class="knapper">${S.nede[v.id] === undefined ? knap('ned', 'Tag systemet ned', { id: v.id }, 'fare') : knap('op', 'Genopret', { id: v.id }, 'primaer')}<a class="knap" href="#${v.id}">Åbn systemet</a></div>
  <h2>${aabne.length} åbne sager</h2>${
    S.sager.length
      ? `<ul class="liste">${S.sager
          .slice(0, 8)
          .map(
            s =>
              `<li class="sag"><div><b>${esc(s.titel)}</b><span>${tidspunkt(s.t)}${s.lukket ? `. Lukket: ${esc(s.aarsag)}` : ''}</span></div>${s.lukket ? '' : knap('luk', 'Luk: fejl fundet', { id: s.id, a: 'Fejl fundet' }, 'lille') + knap('luk', 'Luk: lille ændring', { id: s.id, a: 'Nogen lavede en lille ændring' }, 'lille')}</li>`
          )
          .join('')}</ul>`
      : tom('Der er mistænkeligt stille.')
  }</section></div>`;
};
GOER.ned = d => {
  if (d.id === 'vagttaarnet')
    return besked('Vagttårnet kan ikke slukke sig selv. Det er prøvet.', 'fejl');
  saetDrift(d.id, true);
  besked(`${SYS[d.id].navn} er nede. Prøv at bruge de andre systemer.`);
};
GOER.op = d => {
  const n = (S.koe[d.id] || []).length;
  saetDrift(d.id, false);
  besked(
    `${SYS[d.id].navn} er i drift igen${n ? `. ${n} ${n === 1 ? 'hændelse' : 'hændelser'} fra køen er leveret` : ''}.`
  );
};
GOER.luk = d => {
  const s = S.sager.find(x => x.id === d.id);
  s.lukket = S.t;
  s.aarsag = d.a;
};

VIEW.systemkort = () => {
  const v = SYS[ui('ksys')] || null,
    ind = v ? D.haendelser.filter(h => h.til.includes(v.id)) : [],
    ud = v ? D.haendelser.filter(h => h.fra === v.id) : [];
  const giver = new Set(ind.map(h => h.fra)),
    faar = new Set(ud.flatMap(h => h.til));
  return `<div class="kortflade">${D.domaener
    .map(
      d =>
        `<section style="--df:var(--d-${d.id})" class="dom"><h2>${esc(d.navn)}</h2><p>${esc(d.kort)}</p><div>${D.systemer
          .filter(s => s.dom === d.id)
          .map(
            s =>
              `<button type="button" data-do="kortValg" data-id="${s.id}" class="${v ? (s === v ? 'valgt' : giver.has(s.id) || faar.has(s.id) ? 'med' : 'uden') : ''}"><b>${esc(s.navn)}</b><span>${esc(s.type)}</span>${v && s !== v && (giver.has(s.id) || faar.has(s.id)) ? `<em>${giver.has(s.id) && faar.has(s.id) ? 'Sender og modtager' : giver.has(s.id) ? 'Sender til ' + esc(v.navn) : 'Modtager fra ' + esc(v.navn)}</em>` : ''}</button>`
          )
          .join('')}</div></section>`
    )
    .join('')}</div>
  ${v ? `<section class="kort" id="kortdetalje"><div class="over"><h2>${esc(v.navn)}: ${esc(v.type.toLowerCase())}</h2>${maerke(v.tilgang)}${maerke('Klasse ' + v.klasse)}</div>${systemInfo(v)}</section>` : '<p class="note">Vælg et system for at se, hvem det udveksler hændelser med.</p>'}`;
};
GOER.kortValg = d => {
  S.ui.ksys = S.ui.ksys === d.id ? null : d.id;
};
const systemInfo = v => {
  const ind = D.haendelser.filter(h => h.til.includes(v.id)),
    ud = D.haendelser.filter(h => h.fra === v.id);
  return `<p>${esc(v.kort)}</p><ul>${v.funk.map(f => `<li>${esc(f)}</li>`).join('')}</ul><p><em>${esc(v.krog)}</em></p><dl><dt>Ejer</dt><dd><a href="#d-wiki-afdelinger-${v.ejer}">${esc(DIR[v.ejer].navn)}</a></dd><dt>Udgiver</dt><dd>${ud.map(h => `<code>${h.type}</code>`).join(' ') || 'Ingen hændelser'}</dd><dt>Modtager</dt><dd>${ind.map(h => `<code>${h.type}</code>`).join(' ') || 'Ingen hændelser'}</dd></dl><div class="knapper">${v.sim && rute() !== v.id ? `<a class="knap primaer" href="#${v.id}">Åbn ${esc(v.navn)}</a>` : ''}<a class="knap" href="#d-arkitektur-systemkatalog" data-anker="${v.id}">Læs i systemkataloget</a></div>`;
};

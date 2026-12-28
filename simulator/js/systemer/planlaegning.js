// Tavlens udgivelsesplan, Mastens afvikling, Strømmen og Nøgleskabet
const FORMAT = id =>
  id === 'kvart' || id === 'syvpaastribe'
    ? ['blandet', 'Live med indslag']
    : erLive(id)
      ? ['direkte', 'Live']
      : ['fil', 'Fil'];
const form = id => {
  const [c, n] = FORMAT(id);
  return `<span class="form ${c}">${n}</span>`;
};

// --- Udgivelsesplan -------------------------------------------------------------------------
const FRA = -7,
  TIL = 30,
  dagpct = d => Math.max(0, Math.min(100, ((d - FRA) / (TIL - FRA)) * 100));
const dagEtiket = d => {
  const x = dato(0);
  const y = new Date(x.getFullYear(), x.getMonth(), x.getDate() + d);
  return `${y.getDate()}.${y.getMonth() + 1}.`;
};
function udgivelsesplan() {
  const iAften = D.programmer.filter(
    p =>
      U.programmodel[p.id] &&
      !['udfyld', 'kartoffel', 'doegnet', 'traktor'].includes(p.id) &&
      (!p.event ||
        Object.values(S.ugePlan).some(u => Object.values(u).some(q => q.some(x => x.id === p.id))))
  );
  const v = iAften.find(p => p.id === ui('uprog')) || PROG.kvart,
    m = modelFor(v.id),
    t = tilgaengelig(v.id);
  const vist = id =>
    D.kanaler
      .filter(k => k.type === 'tv')
      .flatMap(k => S.planer[k.id].filter(x => x.id === id).map(x => [k, x.s]));
  const udl = p => {
    const u = program(p.id).udloeber;
    if (!u) return 999;
    const [y, mo, d] = u.split('-').map(Number),
      n = dato(0);
    return (
      Math.round(
        (new Date(y, mo - 1, d) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5
      ) + 1
    );
  };
  const raekke = p => {
    const mo = MODEL[modelFor(p.id)],
      a = vist(p.id).sort((x, y) => x[1] - y[1]),
      start = mo.id === 'digital' || mo.id === 'altid' ? -mo.foer : (a[0]?.[1] ?? 0) / 1440,
      slut = Math.min(mo.efter, udl(p)),
      fejl = modelfejl(p.id, mo.id);
    return `<button type="button" class="ur${p === v ? ' valgt' : ''}" data-do="aaben" data-k="uprog" data-v="${p.id}"><span><b>${esc(p.titel)}</b><small>${mo.navn}</small></span><i class="spor">${mo.id !== 'kunflow' && !fejl && (a.length || mo.id === 'altid' || mo.id === 'digital') ? `<u class="${mo.id}" style="left:${dagpct(start)}%;width:${dagpct(slut) - dagpct(start)}%"></u>` : ''}${a.map(([k, s]) => `<em style="left:${dagpct(s / 1440)}%" title="${esc(k.navn)} kl. ${klok(s)}"></em>`).join('')}</i></button>`;
  };
  return `<p class="forklar"><span class="ft"><i class="n1"></i>Vises på tv i dag</span><span class="ft"><i class="n2 digital"></i>On demand før tv</span><span class="ft"><i class="n2 samtidig"></i>Samtidig</span><span class="ft"><i class="n2 flow"></i>Laves af udsendelsen</span><span class="ft"><i class="n2 altid"></i>Altid tilgængelig</span></p>
  <div class="rul"><div class="uplan"><div class="ur hoved2"><span></span><i class="spor">${[-7, 0, 7, 14, 21, 28].map(d => `<s style="left:${dagpct(d)}%">${d ? dagEtiket(d) : 'I dag'}</s>`).join('')}</i></div>${iAften.map(raekke).join('')}</div></div>
  <div class="to"><section class="kort"><div class="over"><h2>${esc(v.titel)}</h2>${form(v.id)}</div><p>${esc(v.om)}</p><dl><dt>On demand nu</dt><dd>${t.nu ? 'Ja. ' : 'Nej. '}${esc(t.tekst)}</dd><dt>Vises i dag</dt><dd>${
    vist(v.id)
      .map(([k, s]) => `${esc(k.navn)} kl. ${klok(s)}`)
      .join(', ') || 'Nej'
  }</dd><dt>Rettighed</dt><dd>${v.udloeber ? 'Til og med ' + kortDato(program(v.id).udloeber) : 'DPS ejer programmet'}</dd></dl></section>
  <section><h2>Udgivelsesmodel</h2><div class="modeller">${U.modeller
    .map(x => {
      const f = modelfejl(v.id, x.id);
      return `<button type="button" data-do="model" data-id="${v.id}" data-m="${x.id}" aria-pressed="${x.id === m}"${f && x.id !== m ? ' disabled' : ''}><b>${x.navn}</b><span>${esc(f || x.om)}</span></button>`;
    })
    .join('')}</div></section></div>`;
}
GOER.model = d => {
  if (!maa(['planlaegger'], 'ændre udgivelsesmodel')) return;
  if (modelFor(d.id) === d.m) return;
  S.model[d.id] = d.m;
  udsend(
    'udgivelse.aendret.v1',
    { program: d.id, model: d.m },
    `${PROG[d.id].titel}: ${MODEL[d.m].navn.toLowerCase()}`
  );
  besked(`${PROG[d.id].titel} følger nu modellen "${MODEL[d.m].navn}".`);
};

// --- Afvikling ------------------------------------------------------------------------------
function afvikling() {
  const k = ui('afvk', 'et'),
    st = strategiFor(k),
    r = beregnAften(k),
    nu = sendeminut(),
    A = Math.max(360, Math.min(1080, Math.floor(nu / 60) * 60)),
    B = Math.min(1800, A + 420),
    pct = s => ((s - A) / (B - A)) * 100,
    syn = r.filter(x => Math.max(x.s + x.len, x.ny + x.nl) > A && Math.min(x.s, x.ny) < B);
  const blok = (id, s, l, c, udg) => {
    const a = Math.max(s, A),
      b = Math.min(s + l, B);
    return b - a < 1
      ? ''
      : `<div class="ablok ${FORMAT(id)[0]} ${c}" style="left:${pct(a)}%;width:calc(${pct(b) - pct(a)}% - 2px)" title="${esc(PROG[id].titel)}, ${klok(s)}">${(b - a) / (B - A) > 0.055 ? `<b>${esc(PROG[id].titel)}</b><span>${klok(s)}</span>` : ''}</div>`;
  };
  const vurder = q => {
      const y = beregnAften(k, q);
      return [
        y.filter(x => x.st === 'forskudt').length,
        y.filter(x => x.st === 'forkortet').length,
        y.filter(x => x.st === 'udgår').length,
      ];
    },
    traek = r.find(x => x.ekstra),
    sendt = tiderSendt(k);
  const NY = {
    plan: ['Som planlagt', 'daempet'],
    forskudt: ['Senere', 'obs'],
    overtræk: ['Trækker ud', 'daarlig'],
    forkortet: ['Forkortes', 'obs'],
    udgår: ['Udgår', 'daarlig'],
    flyttet: ['Fortsætter på DPS Nu', 'obs'],
  };
  return `<div class="valgrad"><label for="afvk">Kanal${valg(
    'afvk',
    D.kanaler.filter(x => x.type === 'tv').map(x => [x.id, x.navn]),
    k,
    { 'data-felt': 'ui', 'data-k': 'afvk' }
  )}</label><p class="forklar"><span class="form direkte">Live</span><span class="form blandet">Live med indslag</span><span class="form fil">Fil</span></p></div>
  <div class="aften"><div class="at">${Array.from({ length: Math.round((B - A) / 60) + 1 }, (_, i) => `<s style="left:${pct(A + i * 60)}%">${klok(A + i * 60)}</s>`).join('')}</div><h3>Planlagt</h3><div class="alinje">${syn.map(x => blok(x.id, x.s, x.len, '')).join('')}</div><h3>Forventet</h3><div class="alinje">${syn
    .filter(x => x.nl > 0)
    .map(x => blok(x.id, x.ny, x.nl, x.st === 'overtræk' ? 'traek' : ''))
    .join('')}</div><i class="anu" style="left:${pct(nu)}%"></i></div>
  <div class="to bred"><section><h2>Resten af aftenen</h2><div class="rul"><table class="afv"><thead><tr><th>Plan</th><th>Nu</th><th>Program</th><th>Status</th><th></th></tr></thead><tbody>${syn
    .filter(x => x.s + x.len + (x.ekstra || 0) > nu)
    .slice(0, 10)
    .map(
      x =>
        `<tr class="${x.st === 'udgår' ? 'udgaar' : ''}"><td>${klok(x.s)}</td><td>${x.nl ? klok(x.ny) : ''}</td><td><b>${esc(PROG[x.id].titel)}</b> ${form(x.id)}${U.ankre.includes(x.id) ? ' <span class="anker">Ankerpunkt</span>' : ''}</td><td>${maerke(...NY[x.st])}</td><td class="hoejre">${erLive(x.id) && x.s + x.len + (x.ekstra || 0) > nu ? knap('traekUd', '+5 min.', { k, s: x.s, m: 5 }, 'lille') + knap('traekUd', '+15 min.', { k, s: x.s, m: 15 }, 'lille') : ''}</td></tr>`
    )
    .join('')}</tbody></table></div></section>
  <section class="kort"><h2>${traek ? `${esc(PROG[traek.id].titel)} trækker ${traek.ekstra} min. ud` : 'Alt følger planen'}</h2><p>${traek ? 'Vælg, hvad der skal ske med resten.' : 'Lad en liveudsendelse trække ud for at se følgerne.'}</p><div class="modeller">${U.strategier
    .map(q => {
      const [a, b, c] = vurder(q.id);
      return `<button type="button" data-do="strategi" data-k="${k}" data-v="${q.id}" aria-pressed="${q.id === st}"${q.id === 'flyt' && k === 'nu' ? ' disabled' : ''}><b>${q.navn}</b><span>${esc(q.om)}</span>${traek ? `<em>${a} senere, ${b} forkortes, ${c} udgår</em>` : ''}</button>`;
    })
    .join(
      ''
    )}</div><div class="knapper">${knap('sendTider', sendt && traek ? 'Nye tider er sendt' : 'Send nye tider', { k, disabled: sendt }, 'primaer')}${traek ? knap('nulTraek', 'Fjern overtræk', { k }) : ''}</div>${traek && !sendt ? '<p class="note obs">Publikum ser den gamle plan, indtil du sender nye tider.</p>' : guidefejl() ? `<p class="note obs">Guiden på web og i apps viser ${guidefejl()} ${guidefejl() === 1 ? 'forkert tid' : 'forkerte tider'}.</p>` : `<p class="note">Guiden på web og i apps viser de rigtige tider.</p>`}</section></div>`;
}
GOER.traekUd = d => {
  const x = (S.traek[d.k] ??= {});
  x[d.s] = Math.min(120, (x[d.s] || 0) + +d.m);
  markér('traek');
};
GOER.nulTraek = d => {
  delete S.traek[d.k];
};
GOER.strategi = d => {
  S.strategi[d.k] = d.v;
};
GOER.sendTider = d => {
  if (!maa(['vagt'], 'ændre afviklingen', true)) return;
  anvendAften(d.k);
  besked(
    valgt('plan') === 'faelles'
      ? 'Nye tider er sendt til guide, optagelser og on demand.'
      : 'Masten følger nye tider. Den digitale plan er særskilt og ved det ikke.',
    valgt('plan') === 'faelles' ? '' : 'fejl'
  );
};

// --- Strømmen --------------------------------------------------------------------------------
VIEW.stroemmen = () => {
  const f = ui('stroem', 'od');
  return (
    faner(
      'stroem',
      [
        ['od', 'Streams og on demand'],
        ['cdn', 'Medie-CDN'],
      ],
      f
    ) + (f === 'od' ? stroemOd() : cdnSide())
  );
};
function stroemOd() {
  const vej = S.od.filter(o => o.status === 'behandles'),
    klar = S.od.filter(o => o.status === 'klar'),
    v = S.od.find(o => o.id === ui('odv')) || S.od.find(o => o.klip.length) || S.od[0],
    sum = v?.klip.reduce((a, k) => a + k.sek, 0) || 1,
    auto = valgt('ondemand') === 'afledt',
    live = livenu();
  const tv = D.programmer.filter(p => U.programmodel[p.id] && !p.event && p.id !== 'kartoffel'),
    ant = m => tv.filter(p => modelFor(p.id) === m).length;
  return `<div class="to"><section><h2>Direkte streams</h2>${D.kanaler
    .filter(k => k.type === 'tv')
    .map(
      k =>
        `<div class="krav"><span>${esc(k.navn)}: ${esc(titelFor(paaSkaerm(k.id)))}</span>${maerke('Fast', 'god')}</div>`
    )
    .join(
      ''
    )}${S.livestreams.map(l => `<div class="krav"><span>${esc(EVENT[l.event].navn)}, ${l.dag === dagNr() ? '' : dagEtiket(l.dag) + ' '}kl. ${klok(l.start)}</span>${maerke(live.includes(l) ? 'Sender nu' : 'Event', live.includes(l) ? 'daarlig' : 'obs')}</div>`).join('')}
  <h2 class="mere">Lavet af flow i dag</h2>${
    S.od.length
      ? `<ul class="liste">${[...vej, ...klar]
          .slice(0, 12)
          .map(
            o =>
              `<li><button type="button" class="raekke${o === v ? ' valgt' : ''}" data-do="aaben" data-k="odv" data-v="${o.id}"><b>${esc(o.titel)}</b><span>${esc(KAN[o.kanal].navn)} kl. ${klok(o.start)}. ${o.klip.length ? o.klip.length + ' klip' : 'Helt program'}</span>${maerke(o.status === 'klar' ? 'Klar' : `Klar kl. ${tidspunkt(o.klar)}`, o.status === 'klar' ? 'god' : 'obs')}</button></li>`
          )
          .join('')}</ul>`
      : tom(
          'Ingen udsendelser er slut endnu. Syv på stribe slutter kl. 18.45, og Kvart i Syv slutter kl. 19.20.'
        )
  }</section>
  <section class="kort">${v ? `<h2>${esc(v.titel)}, ${klok(v.start)}-${klok(v.slut)}</h2><p>Fra udsendelse til on demand</p><div class="omdan"><div class="ud"><b>Udsendelsen</b><div class="stribe">${v.klip.length ? v.klip.map((k, i) => `<i style="flex:${k.sek}" class="${i % 2 ? 'fil' : 'direkte'}">${i + 1}</i>`).join('') : '<i class="direkte" style="flex:1"></i>'}</div></div><div class="pil">↓ ${auto ? 'mærker i signalet, 10 minutter' : 'manuel eksport, fire timer'}</div><ul><li><b>Helt program</b><span>DPS Se, i 30 dage</span></li>${auto ? '<li><b>Kun lyd</b><span>DPS Lyt</span></li>' : ''}${v.klip.map((k, i) => `<li><b>Klip ${i + 1}: ${esc(k.titel)}</b><span>${laengde(k.sek)}${k.historie ? '. Kobles til artiklen' : ''}</span></li>`).join('')}</ul></div>${v.status === 'klar' ? '<a class="knap" href="#flader" data-do="vis" data-side="se">Se det i DPS Se</a>' : ''}` : `<h2>Fra udsendelse til on demand</h2><p>Når et program slutter, sender Masten mærker for start, slut og hvert indslag. Strømmen klipper efter dem.</p>`}
  <h3>Kataloget efter model</h3>${U.modeller.map(m => soejle(m.navn, ant(m.id), 12, String(ant(m.id)))).join('')}</section></div>`;
}

// --- Nøgleskabet ------------------------------------------------------------------------------
const naarEvent = b =>
  eventdag(b) !== dagNr()
    ? `${dagEtiket(eventdag(b))} kl. ${klok(b.start)}`
    : `${eventstart(b) < 1080 ? 'I dag' : 'I aften'} kl. ${klok(S.events[b.id].start ?? eventstart(b))}`;
VIEW.noegleskabet = () => {
  const f = ui('nskab', 'events');
  return (
    faner(
      'nskab',
      [
        ['events', 'Live events'],
        ['ress', 'Ressourcer'],
      ],
      f
    ) + (f === 'events' ? events() : ressourceplan())
  );
};
function events() {
  const b = EVENT[ui('event', 'pokal')],
    e = S.events[b.id],
    laas = e.status === 'godkendt',
    t = eventtjek(b),
    kan = (typ, tomt) => [
      ['', tomt],
      ...D.kanaler
        .filter(k => (typ === 'tv' ? k.type === 'tv' && k.id !== 'pjat' : k.type !== 'tv'))
        .map(k => [k.id, k.navn]),
    ];
  const res = (typ, navn) =>
    `<label for="e-${typ}">${navn}${valg(
      'e-' + typ,
      [
        ['', 'Vælg'],
        ...U.ressourcer
          .filter(r => r.type === typ)
          .map(r => {
            const o = optaget(r.id, eventdag(b), b.id);
            return [r.id, `${r.navn}, ${tal(r.pris)} kr.${o ? ' (optaget)' : ''}`];
          }),
      ],
      e.res[typ] || '',
      { 'data-felt': 'eres', 'data-id': b.id, 'data-t': typ, disabled: laas }
    )}</label>${e.res[typ] ? `<p class="note">${esc(RES[e.res[typ]].kan)}</p>` : ''}`;
  const fladef = (k, n) =>
      `<label class="radio"><input type="checkbox" id="e-${k}" data-felt="eflade" data-id="${b.id}" data-k="${k}"${e[k] ? ' checked' : ''}${laas ? ' disabled' : ''}>${n}</label>`,
    edag = dagOm(eventdag(b), 0),
    bl = e.tv
      ? S.ugePlan[edag][e.tv].filter(
          (x, i, a) => x.s < eventstart(b) + b.len && slutTid(a, i) > eventstart(b)
        )
      : [];
  return `<div class="eventvalg">${U.begivenheder.map(x => `<button type="button" data-do="aaben" data-k="event" data-v="${x.id}" aria-pressed="${x === b}"><b>${esc(x.navn)}</b><span>${naarEvent(x)}, ${esc(x.sted)}</span>${maerke(S.events[x.id].status === 'godkendt' ? 'Godkendt' : x.type, S.events[x.id].status === 'godkendt' ? 'god' : x.type === 'Uvarslet' ? 'daarlig' : 'daempet')}</button>`).join('')}</div>
  <p>${esc(b.om)} Planlagt til ${b.len} minutter. Kan trække op til ${b.traek} minutter ud.</p>
  <div class="spor4"><section class="kort"><h2>Rettigheder</h2><dl><dt>Direkte</dt><dd>Ja, på alle flader</dd><dt>Bagefter</dt><dd>${esc(b.ret.klip)}</dd><dt>Sociale medier</dt><dd>${b.ret.some ? 'Ja' : 'Nej'}</dd></dl></section>
  <section class="kort"><h2>Flader</h2><label for="e-tv">Tv${valg('e-tv', kan('tv', 'Ikke på tv'), e.tv, { 'data-felt': 'eflade', 'data-id': b.id, 'data-k': 'tv', disabled: laas })}</label>${bl.length && !laas ? `<p class="note">Erstatter ${bl.map(x => esc(PROG[x.id].titel)).join(' og ')} på ${esc(KAN[e.tv].navn)} (${esc(DAG_BY_ID[edag].navn.toLowerCase())}).</p>` : ''}<label for="e-radio">Radio${valg('e-radio', kan('radio', 'Ikke i radio'), e.radio, { 'data-felt': 'eflade', 'data-id': b.id, 'data-k': 'radio', disabled: laas })}</label>${fladef('stream', 'Ekstra livestream i DPS Se')}${fladef('blog', 'Liveblog på web')}${fladef('some', 'Klip til sociale medier')}<label for="e-efter">On demand bagefter${valg(
    'e-efter',
    [
      ['helt', 'Hele eventet'],
      ['klip', 'Kun højdepunkter'],
      ['', 'Intet'],
    ],
    e.efter,
    { 'data-felt': 'eflade', 'data-id': b.id, 'data-k': 'efter', disabled: laas }
  )}</label></section>
  <section class="kort"><h2>Produktion</h2>${res('billede', 'Billede')}${res('signal', 'Signalvej')}${b.type === 'Uvarslet' ? '<p class="note">Uvarslede events må sendes uden kontrolrum.</p>' : res('kontrol', 'Kontrolrum')}<p><b>${kr(eventpris(b))}</b> i alt</p></section>
  <section class="kort"><h2>Plan B</h2><p>Hvis det trækker ud${e.tv ? ' på ' + esc(KAN[e.tv].navn) : ''}:</p><div class="modeller">${U.strategier.map(q => `<button type="button" data-do="estrategi" data-id="${b.id}" data-v="${q.id}" aria-pressed="${e.strategi === q.id}"${laas || (q.id === 'flyt' && e.tv === 'nu') ? ' disabled' : ''}><b>${q.navn}</b><span>${esc(q.om)}</span></button>`).join('')}</div></section></div>
  <section class="kort efterevent">${laas ? `<h2>Planen er godkendt</h2><p>Andre systemer har fået besked.</p><div class="knapper">${e.tv ? `<a class="knap" href="#tavlen" data-do="vaelgDag" data-dag="${edag}">Se pladsen i Tavlen</a>${edag === sendedag() ? '<a class="knap" href="#masten" data-do="fane" data-navn="mast" data-v="afvikling">Se afviklingen</a>' : ''}` : ''}${e.stream ? '<a class="knap" href="#stroemmen">Se streamen</a>' : ''}<a class="knap" href="#flader">Se hos publikum</a></div>` : `<h2>${t.length ? `${t.length} ting mangler` : 'Klar til godkendelse'}</h2>${t.length ? `<ul class="tjek">${t.map(x => `<li class="nej"><div><b>${x[0]}</b><span>${esc(x[1])}</span></div></li>`).join('')}</ul>` : ''}${knap('godkendEvent', 'Godkend eventplan', { id: b.id, disabled: t.length > 0 }, 'primaer')}`}</section>`;
}
FELT.eflade = (d, v) => {
  const e = S.events[d.id];
  e[d.k] = v;
  if (d.k === 'tv' && v === 'nu' && e.strategi === 'flyt') e.strategi = '';
};
FELT.eres = (d, v) => {
  S.events[d.id].res[d.t] = v;
};
GOER.estrategi = d => {
  S.events[d.id].strategi = d.v;
};
GOER.godkendEvent = d => {
  if (!maa(['planlaegger'], 'godkende eventplaner')) return;
  const b = EVENT[d.id],
    e = S.events[d.id];
  const dag = eventdag(b);
  e.start = eventstart(b);
  e.dag = dag;
  e.status = 'godkendt';
  udsend(
    'begivenhed.planlagt.v1',
    {
      event: b.id,
      dag,
      start: e.start,
      flader: { tv: e.tv, radio: e.radio, stream: e.stream, liveblog: e.blog },
    },
    `${b.navn} er planlagt`
  );
  besked(`${b.navn} er godkendt. Tavlen, Strømmen, Forsiden og Pulten har fået besked.`);
};
const ressourceplan = () =>
  `<div class="rul"><table class="resplan"><thead><tr><th>Ressource</th>${[0, 1, 2, 3, 4, 5, 6].map(d => `<th>${d ? dagEtiket(dagNr() + d) : 'I dag'}</th>`).join('')}</tr></thead><tbody>${U.ressourcer
    .map(
      r =>
        `<tr><td><b>${esc(r.navn)}</b><span>${esc(r.kan)}</span></td>${[0, 1, 2, 3, 4, 5, 6]
          .map(d => {
            const o = optaget(r.id, dagNr() + d);
            return `<td class="${o ? 'optaget' : ''}">${o ? esc(o) : ''}</td>`;
          })
          .join('')}</tr>`
    )
    .join(
      ''
    )}</tbody></table></div><p class="note">Tomme felter er ledige. Godkendte events booker automatisk.</p>`;

// Pulten: deling af én historie på tværs af flader. Opslaget: sociale medier.
const FLADENAVN = { web: 'Web og app', tv: 'Tv', radio: 'Radio', some: 'Sociale medier' };
const delbare = () =>
  S.historier.filter(h => ['godkendelse', 'godkendt', 'udgivet'].includes(h.status));
const USTAT = {
  klar: ['Klar', 'obs'],
  planlagt: ['I køreplanen', 'obs'],
  udgivet: ['Udgivet', 'god'],
  trukket: ['Trukket tilbage', 'daarlig'],
};
function pultDeling() {
  const l = delbare(),
    h = l.find(x => x.id === ui('delt')) || l.find(x => x.id === 'h1') || l[0],
    k = kerne(h),
    d = deling(h.id),
    kopi_ = valgt('indhold') === 'kopi',
    godk = h.status !== 'godkendelse';
  const lavet = Object.values(d.udg),
    min = lavet.reduce((a, u) => a + u.min, 0),
    gl = U.udgavetyper.filter(t => d.udg[t.id]?.status === 'udgivet' && foraeldet(h.id, t.id));
  return `<div class="valgrad"><label for="delt">Historie${valg(
    'delt',
    l.map(x => [x.id, x.titel]),
    h.id,
    { 'data-felt': 'ui', 'data-k': 'delt' }
  )}</label></div>
  ${godk ? '' : `<p class="note obs">Kernen mangler en godkendelse. Udgaver kan laves, men ikke udgives. ${knap('godkend', 'Godkend kernen', { id: h.id }, 'lille')}</p>`}
  <div class="deling"><section class="kerne"><h2>Fælles kerne</h2><p class="vinkel">${esc(k.vinkel)}</p><h3>Fakta <small>version ${d.v}</small></h3>
  ${k.fakta.map(([id, n]) => `<div class="fakta"><label for="fk-${id}">${esc(n)}<input id="fk-${id}" value="${esc(ui('fk-' + h.id + id) ?? d.fakta[id])}" data-felt="ui" data-k="fk-${h.id}${id}"></label>${knap('ret', 'Ret', { id: h.id, f: id }, 'lille')}</div>`).join('')}
  ${d.forslag ? `<p class="note obs">Rettelse venter: ${esc(k.fakta.find(f => f[0] === d.forslag.felt)[1])} bliver til "${esc(d.forslag.til)}" ${knap('godkendRet', 'Godkend rettelsen', { id: h.id }, 'lille primaer')} ${knap('afvisRet', 'Afvis', { id: h.id }, 'lille')}</p>` : ''}
  ${d.rettelser.length ? `<p class="note">Senest rettet kl. ${tidspunkt(d.rettelser[0].t)}: ${esc(d.rettelser[0].fra)} blev til ${esc(d.rettelser[0].til)}.</p>` : `<p class="note">Prøv at rette ${esc(k.fakta.find(f => f[0] === k.rettelse[0])[1].toLowerCase())} til ${esc(k.rettelse[1])}</p>`}
  ${S.citater[h.id]?.length ? `<h3>Kontrollerede citater</h3>${S.citater[h.id].map(c => `<p class="kcitat">"${esc(c)}"</p>`).join('')}` : ''}<h3>Materiale og rettigheder</h3><div class="rul"><table class="ret"><thead><tr><th>Materiale</th>${Object.values(
    FLADENAVN
  )
    .map(n => `<th>${n.replace('Web og app', 'Web').replace('Sociale medier', 'Some')}</th>`)
    .join('')}</tr></thead><tbody>${k.materiale
    .map(
      m =>
        `<tr><td><b>${esc(m.navn)}</b><span>${esc(m.ejer)}</span></td>${Object.keys(FLADENAVN)
          .map(
            f =>
              `<td>${m.ret.includes(f) ? '<b class="ja" title="Må bruges">✓</b>' : '<b class="nej" title="Må ikke bruges">✕</b>'}</td>`
          )
          .join('')}</tr>`
    )
    .join('')}</tbody></table></div></section>
  <div class="udgaver">${U.udgavetyper
    .map(t => {
      const u = d.udg[t.id],
        ml = materialer(h.id, t.id),
        m = ml.find(x => x.id === (u?.mat ?? ui(`um-${h.id}-${t.id}`))) || ml[0],
        ok = !m || harRet(m, t.id),
        fl = u && foraeldet(h.id, t.id),
        st = u && USTAT[u.status];
      return `<section class="udgave u-${t.flade}"><header><b>${esc(t.navn)}</b><span>${esc(t.hvor)}</span></header><div><p>${esc(udgTekst(h.id, t.id))}</p>${
        ml.length
          ? `<label for="um-${t.id}">Materiale${valg(
              'um-' + t.id,
              ml.map(x => [x.id, x.navn + (harRet(x, t.id) ? '' : ' (må ikke bruges her)')]),
              m.id,
              {
                'data-felt': 'udgmat',
                'data-h': h.id,
                'data-t': t.id,
                disabled: u?.status === 'udgivet',
              }
            )}</label>`
          : `<p class="note">${esc(t.form)}</p>`
      }
    ${ok ? '' : `<p class="note obs">Rettigheden dækker ikke ${FLADENAVN[t.flade].toLowerCase()}.</p>`}${fl ? (kopi_ ? (u.status === 'udgivet' ? '<p class="note daarligtekst">Forkert oplysning. Systemet ved det ikke, for udgaven er en kopi.</p>' : '') : `<p class="note obs">Bygger på en gammel version af kernen.</p>`) : u?.rettet !== undefined ? `<p class="note">Rettet automatisk kl. ${tidspunkt(u.rettet)}.</p>` : ''}
    <footer>${st ? maerke(...st) : maerke(t.min + (kopi_ ? t.ekstra : 0) + ' min.', 'daempet')}<div>${!u ? knap('lavUdg', 'Lav udgave', { id: h.id, t: t.id }, 'lille') : fl || u.status === 'trukket' ? knap('lavUdg', 'Lav om', { id: h.id, t: t.id }, 'lille primaer') : u.status === 'klar' ? knap('udgivUdg', t.id === 'tv' ? 'Læg i køreplan' : 'Udgiv', { id: h.id, t: t.id }, 'lille primaer') : ''}</div></footer></div></section>`;
    })
    .join('')}</div></div>
  <div class="deltal"><div><strong>${lavet.filter(u => u.status === 'udgivet').length} af ${U.udgavetyper.length}</strong><span>udgaver er udgivet</span></div><div><strong>${min} min.</strong><span>arbejde i alt, som antaget</span></div><div class="${gl.length ? 'daarlig' : ''}"><strong>${gl.length}</strong><span>udgivne udgaver med forkert oplysning</span></div><div class="knapper">${knap('alleUdg', 'Lav alle udgaver', { id: h.id, disabled: lavet.length === U.udgavetyper.length })}<a class="knap" href="#flader">Se dem hos publikum</a></div></div>`;
}
GOER.ret = d => {
  const v = document.getElementById('fk-' + d.f).value.trim();
  if (!v || v === deling(d.id).fakta[d.f])
    return besked('Skriv den rigtige oplysning først.', 'fejl');
  if (!maa(['journalist', 'redaktoer'], 'rette kernen')) return;
  if (S.rolle === 'journalist' && historie(d.id).status !== 'godkendelse') {
    deling(d.id).forslag = { felt: d.f, til: v, t: S.t };
    return besked(
      'Rettelsen venter på en redaktionschef, fordi historien er godkendt.',
      '',
      'redaktoer'
    );
  }
  udfoerRettelse(d.id, d.f, v);
};
GOER.godkendRet = d => {
  if (!maa(['redaktoer'], 'godkende rettelser')) return;
  const f = deling(d.id).forslag;
  udfoerRettelse(d.id, f.felt, f.til);
};
GOER.afvisRet = d => {
  if (!maa(['redaktoer', 'journalist'], 'afvise rettelser')) return;
  delete S.ui['fk-' + d.id + deling(d.id).forslag.felt];
  delete deling(d.id).forslag;
};
function udfoerRettelse(hid, felt, v) {
  const d = { id: hid, f: felt };
  delete deling(hid).forslag;
  delete S.ui['fk-' + d.id + d.f];
  retKerne(d.id, d.f, v);
  markér('rettet');
  besked(
    valgt('indhold') === 'kerne'
      ? 'Kernen er rettet. Udgaverne får besked.'
      : 'Rettet i din egen kopi. De andre redaktioner har ikke fået besked.',
    valgt('indhold') === 'kerne' ? '' : 'fejl'
  );
}
GOER.lavUdg = d => {
  const u = deling(d.id).udg[d.t],
    var_ = u?.status === 'udgivet' || u?.status === 'trukket';
  lavUdgave(d.id, d.t, u?.mat || ui(`um-${d.id}-${d.t}`));
  markér('udgave');
  if (var_) besked('Ny udgave er klar. Udgiv den for at erstatte den gamle.');
};
GOER.alleUdg = d => {
  for (const t of U.udgavetyper)
    if (!deling(d.id).udg[t.id])
      lavUdgave(
        d.id,
        t.id,
        ui(`um-${d.id}-${t.id}`) || materialer(d.id, t.id).find(m => harRet(m, t.id))?.id
      );
  markér('udgave');
  besked('Alle udgaver er klar.');
};
GOER.udgivUdg = d => {
  if (d.t === 'boern' && !maa(['redaktoer'], 'udgive til børn')) return;
  if (!maa(['redaktoer', 'journalist'], 'udgive')) return;
  if (d.t === 'push' && pushIdag() >= 5)
    return besked('Loftet på fem pushbeskeder er nået.', 'fejl');
  const f = udgivUdgave(d.id, d.t);
  if (f) return besked(f, 'fejl');
  markér('udgivet:' + UTYPE[d.t].flade);
  if (d.t === 'boern') markér('udgivet:boern');
  besked(
    d.t === 'tv'
      ? 'Indslaget er lagt i køreplanen til Kvart i Syv.'
      : `${UTYPE[d.t].navn} er udgivet.`
  );
};
FELT.udgmat = (d, v) => {
  S.ui[`um-${d.h}-${d.t}`] = v;
  const u = deling(d.h).udg[d.t];
  if (u) u.mat = v;
};

const opslag = () =>
  Object.entries(S.deling)
    .flatMap(([hid, d]) =>
      ['kort', 'billeder']
        .filter(t => d.udg[t])
        .map(t => ({ hid, t, u: d.udg[t], h: historie(hid) }))
    )
    .sort((a, b) => (b.u.udgivet ?? 0) - (a.u.udgivet ?? 0));
const opslagTekst = o =>
  udgTekst(o.hid, o.t)
    .replace(/^TEKST PÅ BILLEDET: /, '')
    .split(/\s?KORT \d: /)
    .filter(Boolean);
const opslagKort = o =>
  `<article class="opslag"><header><b>DPS Nyheder</b><span>${o.u.udgivet !== undefined ? tidSiden(o.u.udgivet) : ''}</span></header><div class="obillede ${o.t}">${
    o.t === 'kort'
      ? `${scene(hscene(o.h))}<strong>${esc(opslagTekst(o)[0])}</strong>`
      : opslagTekst(o)
          .map((x, i) => `<div>${i ? '' : scene(hscene(o.h))}<strong>${esc(x)}</strong></div>`)
          .join('')
  }</div><p>${esc(o.h.titel)}. ${S.forside.includes(o.hid) ? 'Læs hele historien på dps.example.' : ''}${o.u.rettet !== undefined ? ` <em>Rettet kl. ${tidspunkt(o.u.rettet)}.</em>` : ''}</p></article>`;
VIEW.opslaget = () => {
  const l = opslag(),
    ude = l.filter(o => o.u.status === 'udgivet');
  return `<div class="to"><section><h2>Udgaver til sociale medier</h2>${l.length ? `<ul class="liste">${l.map(o => `<li class="sag"><div><b>${esc(o.h.titel)}</b><span>${esc(UTYPE[o.t].navn)}. ${esc(materialer(o.hid, o.t).find(m => m.id === o.u.mat)?.navn || '')}</span></div>${maerke(...USTAT[o.u.status])}${o.u.status === 'klar' ? knap('udgivUdg', 'Udgiv', { id: o.hid, t: o.t }, 'lille primaer') : o.u.status === 'udgivet' ? knap('traek', 'Træk tilbage', { id: o.hid, t: o.t }, 'lille') : knap('tilDeling2', 'Lav ny udgave', { id: o.hid }, 'lille')}</li>`).join('')}</ul>` : tom('Ingen udgaver endnu.')}<div class="knapper"><a class="knap" href="#pulten" data-do="fane" data-navn="pulten" data-v="deling">Lav udgaver i Pulten</a></div><p class="note">Opslaget udgiver kun materiale, hvor rettigheden dækker sociale medier. Et opslag skal kunne stå alene og pege tilbage på DPS.</p></section><section><h2>Sådan ser det ud</h2><div class="feed">${ude.map(opslagKort).join('') || tom('Intet er udgivet endnu.')}</div></section></div>`;
};
GOER.traek = d => {
  deling(d.id).udg[d.t].status = 'trukket';
  besked('Opslaget er trukket tilbage.');
};
GOER.tilDeling2 = d => {
  S.ui.pulten = 'deling';
  S.ui.delt = d.id;
  location.hash = 'pulten';
};

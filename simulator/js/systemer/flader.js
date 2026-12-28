// Det publikum møder: dps.example, apps og sociale medier. Alt hentes fra de andre systemer.
const hscene = h =>
  (/krocket|flodliga/i.test(h.titel) && 'krocket') ||
  { Politik: 'debat', Natur: 'mose', Erhverv: 'arkiv', Sport: 'sport', Udland: 'globus' }[
    h.sektion
  ] ||
  {
    dogger: 'boelge',
    midt: 'faerge',
    skaane: 'have',
    syd: 'kort',
    nord: 'boelge',
    hoved: 'nat',
    sjael: 'stol',
  }[h.region];
// Samme udsendelse kan være vist på to kanaler, men publikum skal kun se den én gang
const webOd = () =>
  S.od.filter(
    (o, i, a) =>
      o.web && !a.some((x, j) => j > i && x.web && x.prog === o.prog && x.start === o.start)
  );
const synlige = () => S.forside.map(historie).filter(Boolean);
const banner = () =>
  S.forsideBanner
    ? `<div class="banner"><b>${esc(S.forsideBanner.titel)}</b> ${esc(S.forsideBanner.tekst)}</div>`
    : '';
const vejrlinje = () =>
  S.forsideVejr
    ? `<div class="vejrlinje">${D.regioner.map(r => `<span>${vikon(S.forsideVejr[r.id])}${esc(r.navn)}</span>`).join('')}</div>`
    : '';
const vis = (side, indhold, data = {}, cls = '') =>
  `<button type="button" class="${cls}" data-do="vis" data-side="${side}"${attr(Object.fromEntries(Object.entries(data).map(([k, v]) => ['data-' + k, v])))}>${indhold}</button>`;
GOER.vis = d => {
  S.ui.side = d.side;
  if (d.id) S.ui.sideid = d.id;
  if (d.spil) S.ui.spil = d.spil;
  document.getElementById('sted')?.scrollTo?.(0, 0);
};
const manchet = h => (S.deling[h.id]?.udg.web ? udgTekst(h.id, 'web') : h.manchet);
const udgaveUde = (hid, t) => {
  const u = S.deling[hid]?.udg[t];
  return u?.status === 'udgivet' ? u : null;
};
const klipFor = hid =>
  webOd()
    .flatMap(o => o.klip.map((k, i) => ({ ...k, o, i })))
    .find(k => k.historie === hid);
const afsp = (titel, under, sc, id, farve) => {
  const paa_ = S.ui.spil === id;
  return `<div class="afsp${paa_ ? ' spiller' : ''}">${scene(sc, farve)}<button type="button" data-do="spil" data-id="${esc(id)}" aria-label="${paa_ ? 'Stop' : 'Afspil'} ${esc(titel)}">${paa_ ? '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>'}</button><div><b>${esc(titel)}</b><span>${esc(under)}</span></div></div>`;
};
GOER.spil = d => {
  S.ui.spil = S.ui.spil === d.id ? '' : d.id;
};
const direkteEvents = () => S.blogs.filter(b => b.dag === dagNr()).map(b => EVENT[b.event]);
const eventLive = b =>
  paaSkaerm(S.events[b.id].tv || 'nu').p.id === b.prog || livenu().some(l => l.event === b.id);

Object.assign(SIDE, {
  forside() {
    const l = synlige(),
      live = direkteEvents(),
      od = webOd().slice(0, 3),
      ny = D.programmer
        .filter(
          p =>
            ['digital', 'altid', 'samtidig'].includes(modelFor(p.id)) &&
            tilgaengelig(p.id).nu &&
            !p.event
        )
        .sort((a, b) => (modelFor(b.id) === 'digital') - (modelFor(a.id) === 'digital'))
        .slice(0, 4);
    return `${banner()}${live.map(b => vis('blog', `<b>${eventLive(b) ? 'Direkte' : 'I aften kl. ' + klok(S.events[b.id].start)}</b> ${esc(b.navn)}`, { id: b.id }, 'w-live' + (eventLive(b) ? ' nu' : ''))).join('')}
    <div class="w-top3">${l[0] ? hkort(l[0], 'stor') : ''}<div class="w-side">${l
      .slice(1, 5)
      .map(h => hkort(h, 'flad'))
      .join('')}</div></div>${vejrlinje()}
    <section class="w-mork"><header><h2>Se nu</h2>${vis('se', 'Alt i DPS Se')}</header><div class="w-hylde">${[...od.map(odkort), ...ny.map(progkort)].slice(0, 4).join('')}</div></section>
    <div class="w-grid">${l
      .slice(5, 11)
      .map(h => hkort(h, l.length < 8 ? 'flad' : ''))
      .join('')}</div>
    <section class="w-lyt"><header><h2>Lyt direkte</h2>${vis('lyt', 'Alt i DPS Lyt')}</header><div class="w-kanaler">${['ord', 'stroem', 'puls', 'klang'].map(id => radiokort(KAN[id])).join('')}</div></section>`;
  },
  nyheder() {
    const r = ui('nreg', ''),
      l = synlige().filter(h => !r || h.region === r);
    return `${banner()}<h1>Nyheder</h1><div class="w-chips">${[['', 'Hele landet'], ...D.regioner.map(x => [x.id, x.navn])].map(([v, n]) => `<button type="button" data-do="aaben" data-k="nreg" data-v="${v}" aria-pressed="${v === r}">${esc(n)}</button>`).join('')}</div><div class="w-liste">${l.map(h => hkort(h, 'flad')).join('') || '<p>Ingen historier herfra lige nu. Det er også en slags nyhed.</p>'}</div>`;
  },
  artikel() {
    const h = synlige().find(x => x.id === ui('sideid')) || synlige()[0];
    if (!h) return SIDE.forside();
    const d = S.deling[h.id],
      k = klipFor(h.id),
      tv = udgaveUde(h.id, 'tv'),
      ra = udgaveUde(h.id, 'radio'),
      web = d?.udg.web,
      vid = tv || k;
    return `${banner()}<article class="w-art">${vis('nyheder', esc(h.sektion) + ', ' + esc(REG[h.region].navn), {}, 'w-kat')}<h1>${esc(h.titel)}</h1><p class="w-man">${esc(manchet(h))}</p><p class="w-lin">Af ${esc(forfatter(h).navn)}. Udgivet ${tidSiden(h.udgivet ?? 0)}${web?.rettet !== undefined && d.rettelser[0] ? `. Rettet kl. ${tidspunkt(web.rettet)}` : ''}</p>
    ${web?.rettet !== undefined && d.rettelser[0] ? `<p class="w-ret"><b>Rettelse:</b> Vi skrev først ${esc(d.rettelser[0].fra)}. Det rigtige er ${esc(d.rettelser[0].til)}.</p>` : ''}
    ${vid ? afsp('Se indslaget', k ? `Fra ${k.o.titel}, ${laengde(k.sek)}` : 'Fra Kvart i Syv', hscene(h), 'klip:' + h.id) : scene(hscene(h))}
    ${ra ? `<div class="w-hoer"><button type="button" data-do="spil" data-id="lyd:${h.id}" aria-label="Hør indslaget"><svg viewBox="0 0 24 24"><path d="${S.ui.spil === 'lyd:' + h.id ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4l13 8-13 8z'}"/></svg></button><div><b>Hør historien</b><span>Radioindslag fra DPS Ord</span></div></div>` : ''}
    ${(h.tekst || '')
      .split('\n\n')
      .filter(Boolean)
      .map(p => `<p>${esc(p)}</p>`)
      .join(
        ''
      )}<p class="w-lin">Kernen er skrevet af ${esc(forfatter(h).navn)}${h.godkender ? ` og godkendt af ${esc(ROL[h.godkender].navn)}` : ''}. Historien findes i ${1 + (vid ? 1 : 0) + (ra ? 1 : 0) + ['kort', 'billeder'].filter(t => udgaveUde(h.id, t)).length} udgaver.</p></article>
    <h2 class="w-h2">Læs også</h2><div class="w-grid">${synlige()
      .filter(x => x !== h)
      .slice(0, 3)
      .map(x => hkort(x, ''))
      .join('')}</div>`;
  },
  se() {
    const k = KAN[ui('sekanal', 'et')],
      x = paaSkaerm(k.id),
      dig = D.programmer.filter(
        p =>
          modelFor(p.id) === 'digital' &&
          !p.event &&
          program(p.id).qc &&
          !modelfejl(p.id, 'digital')
      ),
      alt_ = D.programmer.filter(
        p => modelFor(p.id) === 'altid' && p.genre !== 'Børn' && p.genre !== 'Radio' && !p.event
      ),
      od = webOd(),
      boern = D.programmer.filter(p => p.genre === 'Børn' && p.id !== 'pjatsover'),
      sam = D.programmer.filter(
        p => modelFor(p.id) === 'samtidig' && U.programmodel[p.id] && tilgaengelig(p.id).nu
      ),
      ls = S.livestreams.filter(l => l.dag === dagNr());
    const hy = (t, l) => (l.length ? `<h2>${t}</h2><div class="w-hylde">${l.join('')}</div>` : '');
    return `${banner()}<div class="w-hero">${sceneFor(x, k)}<div><span>Direkte på ${esc(k.navn)}</span><h1>${esc(titelFor(x))}</h1><p>${esc(x.tilstand === 'reserve' ? 'Vi vender tilbage. Nyd kartoflen imens.' : x.tilstand === 'varsling' ? S.mastVarsel.tekst : x.p.om)}</p><div class="w-frem"><i style="width:${((sendeminut() - x.s) / (x.slut - x.s)) * 100}%"></i></div></div></div>
    <div class="w-chips">${D.kanaler
      .filter(q => q.type === 'tv')
      .map(
        q =>
          `<button type="button" data-do="aaben" data-k="sekanal" data-v="${q.id}" aria-pressed="${q === k}">${esc(q.navn)}</button>`
      )
      .join('')}${vis('guide', 'Tv-guide')}</div>
    ${hy(
      'Ekstra streams',
      ls.map(l =>
        vis(
          'blog',
          `${scene(PROG[EVENT[l.event].prog].scene)}<b>${esc(EVENT[l.event].navn)}</b><span>${livenu().includes(l) ? 'Direkte nu' : 'Kl. ' + klok(l.start)}</span>`,
          { id: l.event },
          'w-prog'
        )
      )
    )}${hy('Se det før tv', dig.map(progkort))}${hy('Lige sendt', [...od.map(odkort), ...sam.map(progkort)].slice(0, 8))}${hy(
      'Anbefalet til dig',
      anbefal()
        .filter(a => tilgaengelig(a.p.id).nu)
        .slice(0, 4)
        .map(a => progkort(a.p, a.rugbroed ? 'Rugbrød: godt for dig' : ''))
    )}${hy(
      'Med synstolkning eller tegnsprog',
      D.programmer
        .filter(
          p =>
            U.programmodel[p.id] &&
            !p.event &&
            (tjeneste(p.id, 'syn') === 'klar' || tjeneste(p.id, 'tegn') === 'klar') &&
            tilgaengelig(p.id).nu
        )
        .slice(0, 6)
        .map(p =>
          progkort(
            p,
            PF.tjenester
              .filter(t => ['syn', 'tegn'].includes(t.id) && tjeneste(p.id, t.id) === 'klar')
              .map(t => t.navn)
              .join(' og ')
          )
        )
    )}${hy('Kan altid ses', alt_.map(progkort))}${hy(
      'For børn',
      boern.map(p => progkort(p, 'DPS Pjat'))
    )}`;
  },
  program() {
    const o = S.od.find(x => x.id === ui('sideid')),
      p = PROG[o ? o.prog : ui('sideid')] || PROG.kvart,
      t = tilgaengelig(p.id),
      sid = o ? 'od:' + o.id : 'prog:' + p.id,
      tider = D.kanaler
        .filter(k => k.type === 'tv')
        .flatMap(k =>
          S.webPlan[k.id]
            .filter(x => x.id === p.id && x.s > sendeminut())
            .map(x => `${k.navn} kl. ${klok(x.s)}`)
        );
    return `${vis('se', 'Til DPS Se', {}, 'w-kat')}${t.nu || o ? (S.ui.spil === sid ? tilgAfspiller(p.id) : afsp(p.titel, o ? `Fra udsendelsen kl. ${klok(o.start)}` : t.tekst, p.scene, sid)) : `<div class="w-lukket">${scene(p.scene)}<p>${esc(t.tekst)}</p></div>`}<h1>${esc(p.titel)}</h1>${tilgMaerker(p.id)}<p class="w-man">${esc(p.om)}</p><dl><dt>Genre</dt><dd>${esc(p.genre)}</dd><dt>På tv</dt><dd>${esc(tider.join(', ') || 'Ikke flere gange i dag')}</dd><dt>On demand</dt><dd>${esc(o ? 'I 30 dage' : MODEL[modelFor(p.id)].om)}</dd>${program(p.id).udloeber ? `<dt>Kan ses til</dt><dd>${kortDato(program(p.id).udloeber)}</dd>` : ''}</dl>
    ${o?.klip.length ? `<h2>Indslag</h2><div class="w-klip">${o.klip.map((k, i) => `<div><button type="button" data-do="spil" data-id="k:${o.id}:${i}" aria-label="Afspil ${esc(k.titel)}"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button><b>${esc(k.titel)}</b><span>${laengde(k.sek)}</span>${k.historie && S.forside.includes(k.historie) ? vis('artikel', 'Læs', { id: k.historie }) : ''}</div>`).join('')}</div>` : ''}`;
  },
  guide() {
    const nu = sendeminut(),
      idag = sendedag(),
      dag = S.webUge[ui('gdag')] ? ui('gdag') : idag,
      erIdag = dag === idag;
    return `<h1>Tv-guide · ${esc(DAG_BY_ID[dag].navn)}${erIdag ? ' (i dag)' : ''}</h1><div class="w-chips">${D.ugedage
      .map(
        d =>
          `<button type="button" data-do="aaben" data-k="gdag" data-v="${d.id}" aria-pressed="${d.id === dag}">${esc(d.kort)}${d.id === idag ? ' (i dag)' : ''}</button>`
      )
      .join('')}</div><div class="w-guide">${D.kanaler
      .filter(k => k.type === 'tv')
      .map(
        k =>
          `<section><h2>${esc(k.navn)}</h2><ol>${S.webUge[dag][k.id]
            .filter((x, i, a) => (erIdag ? slutTid(a, i) > nu : x.s >= 720) && x.id !== 'udfyld')
            .slice(0, erIdag ? 10 : 12)
            .map(
              x =>
                `<li class="${erIdag && x.s <= nu ? 'nu' : ''}"><time>${klok(x.s)}</time>${vis('program', esc(PROG[x.id].titel), { id: x.id })}${erLive(x.id) && x.id !== 'doegnet' ? '<span>Live</span>' : tilgaengelig(x.id).nu ? '<span>Kan ses nu</span>' : ''}${tilgMaerker(x.id)}</li>`
            )
            .join('')}</ol></section>`
      )
      .join(
        ''
      )}</div><p class="w-lin">${PF.tjenester.map(t => `${t.kort}: ${t.navn.toLowerCase()}`).join('. ')}.</p>`;
  },
  lyt() {
    const k = KAN[ui('lytkanal', 'stroem')],
      x = paaSkaerm(k.id),
      sid = 'radio:' + k.id,
      pl = S.playlister[k.id],
      nr = pl?.length && x.tilstand === 'normal' ? NUM[pl[Math.floor(S.t / 4) % pl.length]] : null,
      ind = Object.keys(S.deling).filter(h => udgaveUde(h, 'radio')),
      pod = S.od.filter(o => o.web && o.lyd && o.klip.length),
      plan = S.webPlan[k.id],
      nu = sendeminut();
    return `${banner()}<div class="w-lythero" style="--kf:${k.farve}">${afsp(titelFor(x), k.type === 'lokal' ? REG[k.region].kaelenavn : k.navn, x.tilstand === 'hoejvande' ? 'boelge' : x.p.scene, sid, k.farve)}<div><p>${esc(x.tilstand === 'hoejvande' ? 'Studiet er under vand. Vi er tilbage ved lavvande.' : x.p.om)}</p>${nr ? `<p><b>${esc(nr.titel)}</b><br>${esc(nr.kunstner)}</p>` : ''}<h3>Senere i dag</h3><ol>${
      plan
        .filter(y => y.s > nu)
        .slice(0, 4)
        .map(y => `<li><time>${klok(y.s)}</time> ${esc(PROG[y.id].titel)}</li>`)
        .join('') || '<li>Ny sendedag kl. 06.00</li>'
    }</ol></div></div>
    <h2>Landsdækkende</h2><div class="w-kanaler">${D.kanaler
      .filter(q => q.type === 'radio')
      .map(radiokort)
      .join('')}</div><h2>Din region</h2><div class="w-kanaler">${D.kanaler
      .filter(q => q.type === 'lokal')
      .map(radiokort)
      .join('')}</div>
    ${ind.length ? `<h2>Indslag fra nyhederne</h2><div class="w-klip">${ind.map(h => `<div><button type="button" data-do="spil" data-id="lyd:${h}" aria-label="Afspil"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button><b>${esc(historie(h).titel)}</b><span>Radioindslag</span>${S.forside.includes(h) ? vis('artikel', 'Læs', { id: h }) : ''}</div>`).join('')}</div>` : ''}${pod.length ? `<h2>Tv som lyd</h2><div class="w-klip">${pod.map(o => `<div><button type="button" data-do="spil" data-id="podcast:${o.id}" aria-label="Afspil"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button><b>${esc(o.titel)}</b><span>Fra udsendelsen kl. ${klok(o.start)}</span></div>`).join('')}</div>` : ''}`;
  },
  blog() {
    const b = EVENT[ui('sideid')] || direkteEvents()[0];
    if (!b) return SIDE.forside();
    const e = S.events[b.id],
      live = eventLive(b),
      st = e.start ?? b.start,
      gaaet = sendeminut() - st;
    const P = [
      [0, 'Vi er i gang. Følg med her, i DPS Se og i radioen.'],
      [12, 'Reporteren melder om god stemning og dårlig kaffe.'],
      [
        30,
        b.id === 'storm'
          ? 'Vandet står 1,9 meter over normalt. Digerne holder.'
          : b.id === 'krocket'
            ? 'Vandet har passeret sandvolden. Dommeren måler bue 9 med tommestok.'
            : 'Halvleg nærmer sig. Det står lige.',
      ],
      [
        55,
        b.id === 'storm'
          ? 'Beredskabet har flyttet 14 biler og en ged.'
          : b.id === 'krocket'
            ? 'En sæl har lagt sig ved bue 4. Spillet fortsætter omkring den.'
            : 'Dommeren har talt med begge bænke. Ingen blev klogere.',
      ],
      [
        80,
        b.id === 'krocket'
          ? 'Floden nærmer sig bue 9. Begge hold haster mod pinden.'
          : 'Vi nærmer os afslutningen, men der kan blive brug for mere tid.',
      ],
    ]
      .filter(p => p[0] <= gaaet)
      .reverse();
    return `${banner()}${afsp(b.navn, live ? 'Direkte nu fra ' + b.sted : `Begynder kl. ${klok(st)}`, PROG[b.prog].scene, 'event:' + b.id)}<h1>${esc(b.navn)}</h1><p class="w-man">${esc(b.om)}</p><p class="w-lin">${[e.tv && KAN[e.tv].navn, e.radio && KAN[e.radio].navn, e.stream && 'ekstra stream i DPS Se'].filter(Boolean).map(esc).join(', ')}. ${esc(e.efter === 'klip' ? 'Højdepunkter bagefter.' : e.efter ? 'Kan ses bagefter.' : '')}</p><h2>Liveblog</h2><ol class="w-blog">${P.map(p => `<li><time>${klok(st + p[0])}</time><p>${esc(p[1])}</p></li>`).join('') || `<li><time>Nu</time><p>Liveblogget åbner kl. ${klok(st)}.</p></li>`}</ol>`;
  },
});
const tilgMaerker = id =>
  `<p class="w-tilg">${PF.tjenester
    .filter(t => tjeneste(id, t.id) === 'klar')
    .map(t => `<abbr title="${t.navn}">${t.kort}</abbr>`)
    .join('')}</p>`;
const hkort = (h, c) =>
  vis(
    'artikel',
    `${scene(hscene(h))}<div>${c !== '' ? `<small>${esc(h.sektion)}</small>` : ''}<b>${esc(h.titel)}</b>${c === 'stor' ? `<p>${esc(manchet(h))}</p>` : ''}${udgaveUde(h.id, 'tv') || klipFor(h.id) || udgaveUde(h.id, 'radio') ? `<small>${[(udgaveUde(h.id, 'tv') || klipFor(h.id)) && 'Med video', udgaveUde(h.id, 'radio') && 'Med lyd'].filter(Boolean).join(', ')}</small>` : ''}</div>`,
    { id: h.id },
    'w-h ' + c
  );
const progkort = (p, note) =>
  vis(
    'program',
    `${scene(p.scene)}<b>${esc(p.titel)}</b><span>${esc((typeof note === 'string' && note) || tilgaengelig(p.id).tekst)}</span>`,
    { id: p.id },
    'w-prog'
  );
const odkort = o =>
  vis(
    'program',
    `${scene(PROG[o.prog].scene)}<b>${esc(o.titel)}</b><span>Fra udsendelsen kl. ${klok(o.start)}</span>`,
    { id: o.id },
    'w-prog'
  );
const radiokort = k => {
  const x = paaSkaerm(k.id);
  return `<button type="button" data-do="aaben" data-k="lytkanal" data-v="${k.id}" class="w-radio" aria-pressed="${ui('lytkanal', 'stroem') === k.id}" style="--kf:${k.type === 'lokal' ? '#8e1230' : k.farve}"><b>${esc(k.type === 'lokal' ? REG[k.region].kaelenavn : k.navn)}</b><span>${esc(titelFor(x))}</span></button>`;
};
const spillerTitel = () => {
  const [t, id, n] = (S.ui.spil || '').split(':');
  return !t
    ? ''
    : t === 'radio'
      ? `${KAN[id].navn}: ${titelFor(paaSkaerm(id))}`
      : t === 'klip' || t === 'lyd'
        ? historie(id)?.titel
        : t === 'od' || t === 'podcast'
          ? S.od.find(o => o.id === id)?.titel
          : t === 'k'
            ? S.od.find(o => o.id === id)?.klip[n]?.titel
            : t === 'event'
              ? EVENT[id].navn
              : PROG[id]?.titel;
};
const minispiller = () => {
  const n = spillerTitel();
  return n
    ? `<div class="w-spiller"><button type="button" data-do="spil" data-id="${esc(S.ui.spil)}" aria-label="Stop"><svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button><b>${esc(n)}</b><span>Afspilles (simuleret)</span></div>`
    : '';
};
function webForside() {
  return `<div class="sted"><div class="w-top"><b>${logo()}</b><span>Nyheder</span><span>Se</span><span>Lyt</span></div><div class="w-krop">${SIDE.forside()}</div></div>`;
}

const APPS = {
  nyt: [
    'DPS Nyt',
    [
      ['forside', 'Forside'],
      ['nyheder', 'Regioner'],
    ],
  ],
  se: [
    'DPS Se',
    [
      ['se', 'Hjem'],
      ['guide', 'Guide'],
    ],
  ],
  lyt: ['DPS Lyt', [['lyt', 'Radio og podcast']]],
  pjat: [
    'DPS Pjat',
    [
      ['pjat', 'Øen'],
      ['halvstor', 'Halvstor'],
    ],
  ],
};
VIEW.flader = () => {
  const e = ui('enhed', 'web'),
    side = SIDE[ui('side')] ? ui('side') : 'forside',
    omr = {
      forside: 'forside',
      nyheder: 'nyheder',
      artikel: 'nyheder',
      blog: 'nyheder',
      se: 'se',
      program: 'se',
      guide: 'se',
      lyt: 'lyt',
      pjat: 'pjat',
      halvstor: 'halvstor',
    }[side],
    moerk = omr === 'se' ? ' moerk' : '';
  const nedeF =
    S.nede.forsiden !== undefined
      ? '<p class="note obs">Forsiden er nede. Publikum ser den seneste udgave, og ændringer venter.</p>'
      : '';
  const top = `<div class="enhedsvalg">${faner(
    'enhed',
    [
      ['web', 'Website'],
      ['app', 'Apps'],
      ['some', 'Sociale medier'],
    ],
    e
  )}<button type="button" class="knap lille" data-do="fuld">${document.body.classList.contains('fuld') ? 'Vis menu' : 'Vis i fuld bredde'}</button></div>${nedeF}`;
  if (e === 'web')
    return (
      top +
      `<div class="browser"><div class="adr"><i></i><i></i><i></i><span>dps.example${side === 'forside' ? '' : '/' + side}</span></div><div class="sted${moerk}" id="sted"><nav class="w-top" aria-label="dps.example">${vis('forside', `${logo()}<span class="skjult">DPS, forside</span>`, {}, 'w-logo')}${[
        ['nyheder', 'Nyheder'],
        ['se', 'Se'],
        ['guide', 'Tv-guide'],
        ['lyt', 'Lyt'],
        ['pjat', 'Pjat'],
        ['halvstor', 'Halvstor'],
      ]
        .map(
          ([s, n]) =>
            `<button type="button" data-do="vis" data-side="${s}"${(omr === s && side !== 'guide') || side === s ? ' aria-current="page"' : ''}>${n}</button>`
        )
        .join('')}</nav><div class="w-krop">${SIDE[side]()}</div>${minispiller()}</div></div>`
    );
  if (e === 'some')
    return (
      top +
      `<div class="feed midt">${
        opslag()
          .filter(o => o.u.status === 'udgivet')
          .map(opslagKort)
          .join('') ||
        `<p>Ingen opslag endnu. Lav en kort video eller en billedserie i Pulten.</p>${'<a class="knap primaer" href="#pulten" data-do="fane" data-navn="pulten" data-v="deling">Åbn Deling i Pulten</a>'}`
      }</div>`
    );
  return (
    top +
    `<div class="telefoner">${Object.entries(APPS)
      .map(([a, [navn, t]]) => {
        const s =
            a === 'nyt'
              ? ['nyheder', 'artikel', 'blog'].includes(side)
                ? side
                : 'forside'
              : a === 'se'
                ? ['guide', 'program'].includes(side)
                  ? side
                  : 'se'
                : a === 'pjat'
                  ? side === 'halvstor'
                    ? side
                    : 'pjat'
                  : 'lyt',
          p = S.push[0];
        return `<figure><div class="tlf"><div class="sted${a === 'se' ? ' moerk' : ''}">${`<div class="w-top">${applogo(a)}<b>${navn}</b></div>${a === 'nyt' && p && S.t - p.t < 60 ? `<div class="pushb"><b>DPS Nyt</b>${esc(p.titel)}</div>` : ''}<div class="w-krop">${SIDE[s]()}</div>`}</div>${t.length ? `<div class="apptab">${t.map(([x, n]) => `<button type="button" data-do="vis" data-side="${x}"${x === s ? ' aria-current="page"' : ''}>${n}</button>`).join('')}</div>` : ''}</div><figcaption>${applogo(a)}<span>${navn}</span>${knap('appstart', 'Åbn igen', { id: a }, 'lille')}</figcaption></figure>`;
      })
      .join('')}</div>`
  );
};
// Lægges direkte på skærmen, så den ikke spiller igen, når simulatoren tegner siden om
GOER.appstart = (d, b) => {
  const t = b.closest('figure').querySelector('.tlf');
  t.querySelector('.appstart')?.remove();
  t.insertAdjacentHTML(
    'beforeend',
    `<div class="appstart spil" style="background:${DE.apps[d.id].bund}" aria-hidden="true">${applogo(d.id)}</div>`
  );
  const n = t.lastElementChild;
  setTimeout(() => n.remove(), 2400);
};
GOER.fuld = () => {
  document.body.classList.toggle('fuld');
};

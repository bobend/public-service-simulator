// Tavlen, Hjemmel, Magasinet, Værkstedet og Pladetasken
const PLANKAN = D.kanaler.filter(k => k.type !== 'lokal');
VIEW.tavlen = () => {
  const f = ui('tavle', 'send');
  return (
    faner(
      'tavle',
      [
        ['send', 'Sendeplan'],
        ['udgiv', 'Udgivelsesplan: flow og on demand'],
      ],
      f
    ) + (f === 'send' ? sendeplan() : udgivelsesplan())
  );
};
function sendeplan() {
  const idag = sendedag(),
    dag = S.ugePlan[ui('tdag')] ? ui('tdag') : idag,
    erIdag = dag === idag,
    uge = S.ugePlan[dag],
    mast = S.mastUge[dag],
    kf = konflikter(dag),
    nu = sendeminut(),
    px = 3.2,
    vk = ui('tk') || kf[0]?.kanal || 'et',
    plan = uge[vk];
  let vi = +ui('ti', -1);
  if (vi < 0 || !plan[vi])
    vi =
      kf.find(x => x.kanal === vk)?.i ??
      (erIdag ? plan.findIndex((x, i) => slutTid(plan, i) > nu) : plan.findIndex(x => x.s >= 1080));
  if (vi < 0) vi = 0;
  const x = plan[vi],
    len = slutTid(plan, vi) - x.s,
    p = program(x.id),
    t = tjek(x.id, x.s, len, vk),
    tv = KAN[vk].type === 'tv';
  const kand = D.programmer
    .filter(q => (!q.event && (q.genre !== 'Radio') === tv) || q.id === 'koncert')
    .map(q => {
      const c = tjek(q.id, x.s, len, vk);
      return { q, c, r: c.some(y => y.fejl) ? 2 : c.length ? 1 : 0 };
    })
    .sort((a, b) => a.r - b.r || a.q.titel.localeCompare(b.q.titel, 'da'));
  const forskel = PLANKAN.filter(
    k => !(erIdag && S.afvig[k.id]) && JSON.stringify(uge[k.id]) !== JSON.stringify(mast[k.id])
  );
  const dage = `<div class="valgpiller" role="group" aria-label="Ugedag">${D.ugedage
    .map(d => {
      const dk = konflikter(d.id).length;
      return `<button type="button" data-do="vaelgDag" data-dag="${d.id}" aria-pressed="${d.id === dag}"><b>${esc(d.navn)}${d.id === idag ? ' (i dag)' : ''}</b>${dk ? `<span>${dk} obs</span>` : ''}</button>`;
    })
    .join('')}</div>`;
  const hjemmelNede =
    S.nede.hjemmel !== undefined
      ? `<p class="note obs">Hjemmel svarer ikke. Rettigheder er sidste kendte svar fra kl. ${tidspunkt(S.nede.hjemmel)}. Kontrollér nye programmer, når systemet er tilbage.</p>`
      : '';
  return `${dage}${hjemmelNede}${forskel.length ? `<p class="note obs">Masten kører stadig efter den gamle plan for ${esc(forskel.map(k => k.navn).join(', '))}. Ændringen er ikke nået frem.</p>` : ''}${
    erIdag && Object.keys(S.afvig).length
      ? `<p class="note obs">Live har flyttet tider på ${esc(
          Object.keys(S.afvig)
            .map(k => KAN[k].navn)
            .join(' og ')
        )}. Den faktiske plan ses i <a href="#masten">Masten</a>.</p>`
      : ''
  }
  <div class="tidslinje" data-rul="tavle"><div class="tl" style="width:${1440 * px + 110}px"><div class="tl-raekke tid"><span></span>${Array.from({ length: 24 }, (_, i) => `<em style="left:${110 + i * 60 * px}px">${klok(360 + i * 60)}</em>`).join('')}</div>${PLANKAN.map(
    k =>
      `<div class="tl-raekke"><span>${esc(k.navn)}</span>${uge[k.id]
        .map((b, i, a) => {
          const l = slutTid(a, i) - b.s,
            c = tjek(b.id, b.s, l, k.id);
          return `<button type="button" data-do="vaelgBlok" data-k="${k.id}" data-i="${i}" class="blok${c.some(y => y.fejl) ? ' fejl' : c.length ? ' obs' : ''}${k.id === vk && i === vi ? ' valgt' : ''}" style="left:${110 + (b.s - 360) * px}px;width:${l * px - 2}px;--kf:${k.id === 'pjat' ? '#b35a0e' : k.farve}" title="${esc(PROG[b.id].titel)}"><b>${esc(PROG[b.id].titel)}</b>${l > 25 ? klok(b.s) : ''}</button>`;
        })
        .join('')}</div>`
  ).join(
    ''
  )}${erIdag ? `<i class="nu" style="left:${110 + (nu - 360) * px}px"></i>` : ''}</div></div>
  <div class="to"><section class="kort"><div class="over"><h2>${esc(p.titel)}</h2>${maerke(t.some(y => y.fejl) ? 'Kan ikke sendes' : t.length ? 'Se advarsel' : 'Klar', t.some(y => y.fejl) ? 'daarlig' : t.length ? 'obs' : 'god')}</div><p>${esc(KAN[vk].navn)}, ${esc(DAG_BY_ID[dag].navn.toLowerCase())} kl. ${klok(x.s)}-${klok(x.s + len)}. ${esc(p.om)}</p>${t.length ? `<ul class="tjek">${t.map(y => `<li class="${y.fejl ? 'nej' : 'obs'}"><div><b>${esc(y.t)}</b></div></li>`).join('')}</ul>` : ''}
  <label for="t-skift">Erstat med${valg(
    't-skift',
    kand.map(({ q, c, r }) => [q.id, q.titel + (r ? ` (${c[0].t.toLowerCase()})` : '')]),
    ui('tny') || kand.find(k => k.q.id !== x.id).q.id,
    { 'data-felt': 'ui', 'data-k': 'tny' }
  )}</label><div class="knapper">${knap('skiftProgram', 'Skift program', { dag, k: vk, i: vi }, 'primaer')}${p.visn !== null ? `<a class="knap" href="#hjemmel" data-do="aaben" data-k="kontrakt" data-v="${p.id}">Se kontrakten</a>` : ''}${!p.qc || !p.tekst ? `<a class="knap" href="#vaerkstedet">Åbn Værkstedet</a>` : ''}</div></section>
  <section><h2>${kf.length ? `${kf.length} ting kræver opmærksomhed` : 'Planen er uden konflikter'}</h2><ul class="liste">${kf
    .slice(0, 8)
    .map(
      c =>
        `<li><button type="button" class="raekke" data-do="vaelgBlok" data-k="${c.kanal}" data-i="${c.i}"><b>${esc(PROG[c.id].titel)}</b><span>${esc(KAN[c.kanal].navn)} kl. ${klok(c.s)}. ${esc(c.tjek.map(y => y.t).join('. '))}</span></button></li>`
    )
    .join('')}</ul>${
    S.tavleBesked.length
      ? `<h3>Beskeder fra andre systemer</h3><ul class="log">${S.tavleBesked
          .slice(0, 5)
          .map(b => `<li><time>${tidspunkt(b.t)}</time>${esc(b.tekst)}</li>`)
          .join('')}</ul>`
      : ''
  }</section></div>`;
}
GOER.vaelgDag = d => {
  if (S.ugePlan[d.dag]) {
    S.ui.tdag = d.dag;
    S.ui.ti = -1;
    S.ui.tny = null;
  }
};
GOER.vaelgBlok = d => {
  S.ui.tk = d.k;
  S.ui.ti = d.i;
  S.ui.tny = null;
};
GOER.skiftProgram = d => {
  const id = document.getElementById('t-skift').value;
  if (!maa(['planlaegger'], 'ændre sendeplanen')) return;
  const dag = d.dag && S.ugePlan[d.dag] ? d.dag : sendedag();
  S.ugePlan[dag][d.k][d.i].id = id;
  S.ui.tny = null;
  markér('plan:' + id);
  udsend(
    'plan.aendret.v1',
    { dag, kanal: d.k, plan: kopi(S.ugePlan[dag][d.k]) },
    `${KAN[d.k].navn} (${DAG_BY_ID[dag].kort.toLowerCase()}) kl. ${klok(S.ugePlan[dag][d.k][d.i].s)}: ${PROG[id].titel}`
  );
  besked(`${PROG[id].titel} er lagt på ${KAN[d.k].navn} (${DAG_BY_ID[dag].navn.toLowerCase()}).`);
};

VIEW.hjemmel = () => {
  const l = D.programmer.filter(p => p.visn !== null).map(p => program(p.id)),
    v = program(ui('kontrakt', 'gartenhaus')),
    udl = v.udloeber < isoDag(),
    ok = !udl && v.visn > 0;
  const f = ui('hflade', 'tv'),
    har = FLADERET[v.id].includes(f),
    n = { tv: 'tv', stream: 'DPS Se', 'app-pjat': 'DPS Pjat-appen' }[f];
  return `<div class="to bred"><section><h2>Kontrakter på indkøbte programmer</h2><div class="rul"><table><thead><tr><th>Program</th><th>Udløber</th><th>Visninger tilbage</th><th>Status</th></tr></thead><tbody>${l
    .map(p => {
      const u = p.udloeber < isoDag(),
        c = u || p.visn < 1;
      return `<tr class="klik${p.id === v.id ? ' valgt' : ''}"><td><button type="button" class="link" data-do="aaben" data-k="kontrakt" data-v="${p.id}">${esc(p.titel)}</button></td><td>${kortDato(p.udloeber)}</td><td>${p.visn}</td><td>${maerke(u ? 'Udløbet' : p.visn < 1 ? 'Opbrugt' : p.visn < 5 ? 'Få tilbage' : 'Gyldig', c ? 'daarlig' : p.visn < 5 ? 'obs' : 'god')}</td></tr>`;
    })
    .join(
      ''
    )}<tr class="daempet"><td>31 bånd på Hylde 37</td><td>Ukendt</td><td>Ukendt</td><td>${maerke('Ved ikke, altså nej', 'daempet')}</td></tr></tbody></table></div></section>
  <section class="kort"><h2>${esc(v.titel)}</h2><p>${esc(v.om)}</p><div class="knapper">${knap('forlaeng', 'Forlæng året ud, 380.000 kr.', { id: v.id }, udl ? 'primaer' : '')}${knap('koebVisn', 'Køb 5 visninger, 120.000 kr.', { id: v.id }, !udl && v.visn < 1 ? 'primaer' : '')}</div>
  <h3>Må vi sende det?</h3><label for="hflade">Flade${valg(
    'hflade',
    [
      ['tv', 'Tv'],
      ['stream', 'DPS Se'],
      ['app-pjat', 'DPS Pjat-appen'],
    ],
    f,
    { 'data-felt': 'ui', 'data-k': 'hflade' }
  )}</label><p class="svar ${ok && har ? 'god' : 'daarlig'}"><strong>${ok && har ? 'Ja' : 'Nej'}</strong> ${ok && har ? `${esc(v.titel)} må vises på ${n} til og med ${kortDato(v.udloeber)}.` : !har ? `Kontrakten omfatter ikke ${n}.` : udl ? `Kontrakten udløb ${kortDato(v.udloeber)}.` : 'Alle visninger er brugt.'}</p></section></div>`;
};
const kontraktnyt = (id, aendring, pris) => {
  udsend('rettighed.aendret.v1', { program: id, aendring, pris }, `${PROG[id].titel}: ${aendring}`);
  besked('Aftalen er registreret. Fakturaen ligger i Husholdningen.');
};
GOER.forlaeng = d => {
  saetProg(d.id, { udloeber: isoDag().slice(0, 4) + '-12-31' });
  kontraktnyt(d.id, 'forlænget året ud', 380000);
};
GOER.koebVisn = d => {
  saetProg(d.id, { visn: program(d.id).visn + 5 });
  markér('koebt');
  kontraktnyt(d.id, '5 nye visninger', 120000);
};

VIEW.magasinet = () => {
  const q = ui('sq', ''),
    fane = ui('magasin', 'soeg');
  const alle = [
    ...D.start.arkiv.map(a => ({ ...a, dato: kortDato(a.dato) })),
    ...D.programmer.map(p => ({
      id: p.id,
      titel: p.titel,
      type: p.genre === 'Radio' ? 'Lyd' : 'Video',
      dato: 'Løbende',
      om: p.om,
      prog: true,
    })),
    ...S.historier.map(h => ({
      id: h.id,
      titel: h.titel,
      type: 'Tekst',
      dato: 'marts 2027',
      om: h.manchet,
    })),
  ];
  const f = alle.filter(a => (a.titel + a.om + a.type).toLowerCase().includes(q.toLowerCase())),
    v = alle.find(a => a.id === ui('medie')) || f[0];
  const b = +ui('baand', 0),
    hentet = [3, 8, 14, 21, 26, 33];
  return (
    faner(
      'magasin',
      [
        ['soeg', 'Søg i arkivet'],
        ['hylde', 'Hylde 37'],
      ],
      fane
    ) +
    (fane === 'soeg'
      ? `<div class="to"><section><label for="sq">Søg i ${alle.length} eksempler<input id="sq" type="search" value="${esc(q)}" data-felt="ui" data-k="sq" data-live="1" placeholder="Prøv kartoffel, vejr eller Dogger"></label><ul class="liste">${
          f
            .slice(0, 12)
            .map(
              a =>
                `<li><button type="button" class="raekke${a === v ? ' valgt' : ''}" data-do="aaben" data-k="medie" data-v="${a.id}"><b>${esc(a.titel)}</b><span>${a.type}, ${a.dato}</span></button></li>`
            )
            .join('') || tom('Intet fundet. Det betyder ikke, at det ikke findes.')
        }</ul>${f.length > 12 ? `<p class="note">Viser 12 af ${f.length}. Søg mere præcist.</p>` : ''}</section>${v ? `<section class="kort"><div class="medie">${scene(v.prog ? PROG[v.id].scene : v.type === 'Lyd' ? 'mik' : v.titel.includes('artoffel') ? 'kartoffel' : v.titel.includes('Dogger') || v.titel.includes('Samsø') ? 'faerge' : 'arkiv', '#6b4a2b')}</div><h2>${esc(v.titel)}</h2><p>${esc(v.om)}</p><dl><dt>Id</dt><dd>dps:medie:${v.id}</dd><dt>Type</dt><dd>${v.type}</dd><dt>Original</dt><dd>DC Kalk, Mønsted. Kopi i DC Klint, Höganäs</dd><dt>Oprindelse</dt><dd>Mærket og kontrolleret</dd>${v.prog ? `<dt>Teknisk kontrol</dt><dd>${program(v.id).qc ? 'Godkendt' : 'Mangler'}</dd><dt>Undertekster</dt><dd>${program(v.id).tekst ? 'Klar' : 'Mangler'}</dd>` : ''}</dl></section>` : ''}</div>`
      : `<div class="to"><section><h2>37 bånd, 31 uden kendte rettigheder</h2><div class="hylde">${Array.from({ length: 37 }, (_, i) => `<button type="button" class="baand${hentet.includes(i + 1) ? ' hentet' : ''}${b === i + 1 ? ' valgt' : ''}" data-do="aaben" data-k="baand" data-v="${i + 1}" aria-label="Bånd ${i + 1}">${i + 1}</button>`).join('')}</div><p class="note">Lyse bånd er afklaret og flyttet til det almindelige arkiv.</p></section><section class="kort">${b ? (hentet.includes(b) ? `<h2>Bånd ${b} er afklaret</h2><p>Rettighedshaveren blev fundet og gav lov. Båndet viser 40 minutters overskyet vejr.</p>` : `<h2>Bånd ${b}</h2><dl><dt>Registreret</dt><dd>1987</dd><dt>Ophav</dt><dd>Ukendt</dd><dt>Må bruges på</dt><dd>Ingen flader</dd></dl><div class="knapper">${knap('indsigt', 'Søg om at bruge båndet', { b }, 'primaer')}</div>${ui('afslag') === String(b) ? '<p class="svar daarlig"><strong>Afslag</strong> Tak for interessen. Vi ved ikke, hvem der har rettighederne, og derfor er svaret nej på alle flader. Kender du vejrværten på båndet, så skriv endelig.</p>' : ''}`) : '<h2>Vælg et bånd</h2><p>Hjemmel svarer "ved ikke" på disse bånd. I arkitekturen betyder det nej på alle flader.</p>'}</section></div>`)
  );
};
GOER.indsigt = d => {
  S.ui.afslag = d.b;
};

const TEKSTVALG = {
  saltvand: [
    ['Mor råber fra loftet', ['Flyt sofaen, det er flod!', 'Flyt so-farmen, det er flot!'], 0],
    ['Fisker på doggersk', ['Hun er våd i dag, havet.', 'Hun er vred i dag, havet.'], 1],
    ['Barn ved vinduet', ['Der er en sæl i køkkenet.', 'Der er en del i køkkenet.'], 0],
  ],
  fyr: [
    ['Revisor i storm', ['Bilagene er blæst væk.', 'Bageren er blæst væk.'], 0],
    ['Fyrpasser', ['Lyset er fradragsberettiget.', 'Lyset er fra dragen berettet.'], 0],
    ['Revisor igen', ['Jeg har brug for en kvittering.', 'Jeg har brug for en kvidren.'], 0],
  ],
};
VIEW.vaerkstedet = () => {
  const f = ui('vaerk', 'jobs');
  return (
    faner(
      'vaerk',
      [
        ['jobs', 'Klargøring'],
        ['trans', 'Transkodning'],
      ],
      f
    ) + (f === 'jobs' ? vaerkJobs() : transkodning())
  );
};
function vaerkJobs() {
  return `<div class="jobs">${Object.entries(S.jobs)
    .map(([id, j]) => {
      const p = PROG[id],
        trin = ['Modtaget', 'Teknisk kontrol', 'Undertekster', 'Klar'],
        tv = TEKSTVALG[id],
        ok = tv.every((t, i) => j.valg[i] === t[2]),
        alle = tv.every((t, i) => j.valg[i] !== undefined);
      return `<section class="kort"><div class="medie">${scene(p.scene)}</div><h2>${esc(p.titel)}</h2><ol class="trin">${trin.map((t, i) => `<li class="${j.trin > i || j.trin === 3 ? 'faerdig' : j.trin === i ? 'nu' : ''}">${t}</li>`).join('')}</ol>
  ${
    j.koerer
      ? `<p>${j.naeste === 1 ? 'Kontrollerer billede og lyd' : 'Bisidderen skriver udkast til undertekster'} … ${j.pct} %</p><div class="maaler"><i style="width:${j.pct}%"></i></div>${S.fart ? '' : '<p class="note">Tiden er sat på pause.</p>'}`
      : j.trin === 0
        ? `<p>Filen er modtaget. Den skal kontrolleres, før den kan sendes.</p>${knap('job', 'Start teknisk kontrol', { id, n: 1 }, 'primaer')}`
        : j.trin === 1
          ? Math.abs(j.lyd + 23) > 0.5
            ? `<p class="svar daarlig"><strong>Fejl</strong> Lydniveauet er ${String(j.lyd).replace('.', ',')} LUFS. Kravet er -23. Naboerne har allerede ringet.</p>${knap('lydniveau', 'Ret lydniveauet', { id }, 'primaer')}`
            : `<p class="svar god"><strong>Godkendt</strong> Billede og lyd overholder kravene.</p>${knap('job', 'Lav udkast til undertekster', { id, n: 2 }, 'primaer')}`
          : j.trin === 2
            ? `<p>Vælg den rigtige tekst. Bisidderen foreslår, og du bestemmer.</p>${tv.map((t, i) => `<fieldset><legend>${esc(t[0])}</legend>${t[1].map((x, n) => `<label class="radio"><input type="radio" id="u-${id}-${i}-${n}" name="u-${id}-${i}" data-felt="tekstvalg" data-id="${id}" data-i="${i}" value="${n}"${j.valg[i] === n ? ' checked' : ''}>${esc(x)}</label>`).join('')}</fieldset>`).join('')}${alle && !ok ? '<p class="note obs">Mindst én tekst passer ikke til scenen. Lyt igen.</p>' : ''}${knap('klarMedie', 'Godkend og gør klar', { id, disabled: !ok }, 'primaer')}`
            : `<p class="svar god"><strong>Klar</strong> Programmet kan planlægges i Tavlen.</p><a class="knap" href="#tavlen">Åbn Tavlen</a>`
  }</section>`;
    })
    .join('')}</div>`;
}
FELT.tekstvalg = (d, v) => {
  S.jobs[d.id].valg[d.i] = +v;
};
GOER.job = d => {
  if (+d.n === 2 && nede('bisidderen')) return;
  Object.assign(S.jobs[d.id], { koerer: true, pct: 0, naeste: +d.n });
};
GOER.lydniveau = d => {
  S.jobs[d.id].lyd = -23;
};
GOER.klarMedie = d => {
  S.jobs[d.id].trin = 3;
  udsend('medie.klar.v1', { program: d.id }, `${PROG[d.id].titel} er kontrolleret og tekstet`);
  besked(`${PROG[d.id].titel} er klar til planlægning.`);
};

const NUM = byId(D.start.musik),
  danskandel = l => (l.length ? (l.filter(id => NUM[id].dansk).length / l.length) * 100 : 0);
VIEW.pladetasken = () => `<div class="to">${[
  ['stroem', 40],
  ['puls', 30],
]
  .map(([k, krav]) => {
    const l = S.playlister[k],
      da = danskandel(l),
      i = Math.floor(S.t / 4) % l.length;
    return `<section class="kort"><h2>${KAN[k].navn}</h2>${soejle('Danskandel', da, 100, Math.round(da) + ' %', da >= krav ? 'god' : 'daarlig')}<p class="note">Kravet er mindst ${krav} %. ${da >= krav ? 'Det er overholdt.' : 'Skift et udenlandsk nummer ud.'}</p><ol class="numre">${l.map((id, n) => `<li class="${n === i ? 'spiller' : ''}"><div><b>${esc(NUM[id].titel)}</b><span>${esc(NUM[id].kunstner)}${n === i ? '. Spiller nu' : ''}</span></div>${NUM[id].dansk ? maerke('Dansk', 'god') : ''}${knap('skiftNummer', 'Skift', { k, n }, 'lille')}</li>`).join('')}</ol></section>`;
  })
  .join('')}</div>
  <section class="kort"><h2>${tal(S.spillet)} afspilninger venter på indberetning</h2><p>Tonekassen fordeler pengene til dem, der har skrevet og spillet musikken.${S.indberettet !== null ? ` Senest indberettet kl. ${tidspunkt(S.indberettet)}.` : ''}</p>${knap('indberet', 'Indberet til Tonekassen', { disabled: !S.spillet }, 'primaer')}</section>`;
GOER.skiftNummer = d => {
  const l = S.playlister[d.k],
    nu = D.start.musik.findIndex(m => m.id === l[d.n]);
  for (let i = 1; i < D.start.musik.length; i++) {
    const m = D.start.musik[(nu + i) % D.start.musik.length];
    if (!l.includes(m.id)) {
      l[d.n] = m.id;
      return;
    }
  }
};
GOER.indberet = () => {
  const n = S.spillet;
  S.spillet = 0;
  S.indberettet = S.t;
  udsend('musik.indberettet.v1', { antal: n }, `${n} afspilninger indberettet til Tonekassen`);
  besked('Afspilningerne er indberettet.');
};

// Organisationsdiagrammer og Laboratoriet
const ORGFANER = [
  ['struktur', 'Struktur'],
  ['stoerrelse', 'Størrelse'],
  ['forloeb', 'Samarbejde om en historie'],
  ['ejer', 'Hvem ejer hvad'],
];
VIEW.organisation = () => {
  const f = ui('org', 'struktur');
  return (
    faner('org', ORGFANER, f) +
    { struktur: orgStruktur, stoerrelse: orgStoerrelse, forloeb: orgForloeb, ejer: orgEjer }[f]()
  );
};
const ORGGR = [
  ['Indhold', ['nyheder', 'indhold', 'lyd', 'regioner']],
  ['Produktion og fælles funktioner', ['produktion', 'publikum', 'teknologi', 'drift']],
];
function orgStruktur() {
  const v = DIR[ui('odir', 'nyheder')],
    L = DIR.ledelse;
  return `<div class="rul"><div class="org"><div class="otop"><div class="obox sek"><b>Bestyrelsen</b><span>11 medlemmer</span></div><div class="obox sek stiplet"><b>Lytternes Ombud</b><span>Uafhængigt</span></div></div><button type="button" class="obox gd" data-do="aaben" data-k="odir" data-v="ledelse" aria-pressed="${v === L}"><b>${esc(L.leder)}</b><span>Generaldirektør, sekretariat med ${L.ansatte} ansatte</span></button>
  <div class="ogrp">${ORGGR.map(
    ([n, l]) =>
      `<div><h3>${n}</h3><div class="orow">${l
        .map(id => {
          const d = DIR[id];
          return `<button type="button" class="obox" data-do="aaben" data-k="odir" data-v="${id}" aria-pressed="${d === v}"><b>${esc(d.navn)}</b><span>${esc(d.leder)}</span><span>${tal(d.ansatte)} ansatte</span></button>`;
        })
        .join('')}</div></div>`
  ).join('')}</div></div></div>
  <section class="kort odetalje"><div class="over"><h2>${esc(v.navn)}</h2><a href="#d-wiki-afdelinger-${v.id}">Læs om afdelingen</a></div><p>${esc(v.opgave)}</p><div class="oenh">${v.afd.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></section>`;
}
const orgStoerrelse = () => {
  const l = [...D.direktorater].sort((a, b) => b.ansatte - a.ansatte),
    b = [...D.direktorater].sort((a, x) => x.budget - a.budget);
  return `<div class="to"><section><h2>${tal(D.dps.medarbejdere)} ansatte</h2>${l.map(d => soejle(d.navn, d.ansatte, 560, tal(d.ansatte))).join('')}</section><section><h2>${tal(D.dps.budgetMio)} mio. kr. i 2027</h2>${b.map(d => soejle(d.navn, d.budget, 1040, tal(d.budget))).join('')}</section></div><p class="note">DPS Produktion har flest ansatte. DPS Indhold har det største budget, fordi en stor del går til eksterne producenter og indkøb.</p>`;
};
const BANER = [
  ['Regional redaktion', 'DPS Regioner', { 0: 'Finder historien', 2: 'Leverer optagelser' }],
  ['Verificering og data', 'DPS Nyheder', { 1: 'Kontrollerer kilder' }],
  ['Centralredaktionen', 'DPS Nyheder', { 2: 'Skriver kernen', 3: 'Godkender med to par øjne' }],
  ['Jura og rettigheder', 'DPS Drift og Økonomi', { 3: 'Svarer på, hvad der må bruges' }],
  [
    'Digital redaktion',
    'DPS Publikum og Flader',
    { 4: 'Artikel, push og some', 6: 'Retter og følger op' },
  ],
  ['Radioredaktionerne', 'DPS Lyd og Musik', { 4: 'Radioindslag', 5: 'Sender i DPS Ord' }],
  ['Kvart i Syv', 'DPS Nyheder', { 4: 'Tv-indslag', 5: 'Sender kl. 18.45' }],
  ['Sendeafviklingen', 'DPS Produktion', { 5: 'Afvikler og mærker', 6: 'Klip til on demand' }],
];
const orgForloeb = () =>
  `<div class="rul"><table class="baner"><thead><tr><th>Enhed</th>${['Tip', 'Kontrol', 'Kerne', 'Godkendelse', 'Udgaver', 'Udgivelse', 'Bagefter'].map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${BANER.map(([n, d, t]) => `<tr><th><b>${n}</b><span>${d}</span></th>${Array.from({ length: 7 }, (_, i) => `<td>${t[i] ? `<div>${t[i]}</div>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>Otte enheder i fem direktorater arbejder på den samme historie. Den fælles kerne gør, at de kan arbejde samtidig i trinnet "Udgaver" i stedet for efter hinanden.</p><a class="knap primaer" href="#pulten" data-do="fane" data-navn="pulten" data-v="deling">Prøv det i Pulten</a>`;
const orgEjer = () =>
  `<div class="ejer">${D.direktorater
    .map(d => {
      const l = D.systemer.filter(s => s.ejer === d.id);
      return `<section class="kort"><h2>${esc(d.navn)}</h2>${l.length ? l.map(s => `<a href="#${s.id}"><b>${esc(s.navn)}</b><span>${esc(s.type)}</span></a>`).join('') : '<p class="note">Ejer ingen systemer, men bruger de fælles.</p>'}</section>`;
    })
    .join('')}</div>`;

// --- Laboratoriet -----------------------------------------------------------------------------------
const MAAL = Object.fromEntries(U.arkitekturvalg.map(a => [a.id, a.maal]));
const MAALINGER = [
  [
    'arbejde',
    'Arbejde for syv udgaver',
    n => n + ' min.',
    'Antaget arbejdstid, også for det, der skal laves om.',
  ],
  [
    'forkerte',
    'Udgaver med forkert oplysning',
    n => String(n),
    'En time efter, at fejlen er rettet.',
  ],
  [
    'mangler',
    'Udgaver trukket tilbage',
    n => String(n),
    'Publikum kan ikke se dem, før de er lavet om.',
  ],
  [
    'ramt',
    'Udgaver ramt af én tastefejl',
    n => String(n),
    'En rettelse i historien er selv forkert.',
  ],
  ['tabt', 'Tabte hændelser', n => String(n), 'Beskeder, som aldrig når frem.'],
  [
    'ondemand',
    'Kvart i Syv on demand',
    n => (n === null ? 'Ikke før midnat' : n + ' min.'),
    'Tid fra udsendelsen er slut.',
  ],
  [
    'forsinket',
    'Sen ændring når Masten',
    n => (n === null ? 'Ikke samme aften' : 'Efter ' + n + ' min.'),
    'Ændringen sker, mens Rørposten er nede.',
  ],
  ['klip', 'Klip fra Kvart i Syv', n => String(n), 'Flere er bedre.'],
  [
    'klipfejl',
    'Forkert klippede indslag',
    n => String(n),
    'Et mærke i udsendelsen sidder forkert.',
  ],
  [
    'guide',
    'Forkerte tider i guiden',
    n => String(n),
    'Fem minutter efter, at vejrforliget trækker ud.',
  ],
  [
    'laast',
    'Planer, der ikke kan ændres',
    n => String(n),
    'Tavlen er nede. Flow og on demand er hver en plan.',
  ],
];
const labBedre = (k, a, b) =>
  a === b ? '' : (k === 'klip' ? a > b : (a ?? 1e9) < (b ?? 1e9)) ? 'god' : 'daarlig';
const afviger = () => U.arkitekturvalg.filter(a => S.valg[a.id] !== a.maal),
  valgnavn = (v, id) =>
    U.arkitekturvalg.find(a => a.id === id).muligheder.find(m => m.id === v[id]).navn;
VIEW.laboratorium = () => {
  const f = S.forsoeg[0];
  return `<div class="labvalg">${U.arkitekturvalg.map(a => `<fieldset><legend>${esc(a.spoergsmaal)}</legend>${a.muligheder.map(m => `<button type="button" data-do="labvalg" data-id="${a.id}" data-v="${m.id}" aria-pressed="${S.valg[a.id] === m.id}"><b>${esc(m.navn)}</b><span>${esc(m.om)}</span>${m.id === a.maal ? '<em>Målarkitektur</em>' : ''}</button>`).join('')}</fieldset>`).join('')}</div>
  <div class="knapper">${knap('koer', 'Kør aftenen igennem', {}, 'primaer')}${afviger().length ? knap('maalark', 'Tilbage til målarkitekturen') : ''}</div><p class="note">Valgene gælder straks i hele simulatoren. Prøvekørslen foregår for sig selv og ændrer ikke din aften.</p>
  ${
    f
      ? `<h2>${afviger().length || f.afvig.length ? 'Dit valg mod målarkitekturen' : 'Målarkitekturen'}</h2><div class="rul"><table class="lab"><thead><tr><th>Måling</th><th>Dit valg</th><th>Målarkitektur</th></tr></thead><tbody>${MAALINGER.map(([k, n, fm, om]) => `<tr><td><b>${n}</b><span>${om}</span></td><td><strong class="${labBedre(k, f.m[k], f.ref[k])}">${fm(f.m[k])}</strong></td><td>${fm(f.ref[k])}</td></tr>`).join('')}</tbody></table></div>
  <p>${labKonklusion(f)}</p>${
    S.forsoeg.length > 1
      ? `<h2>Tidligere forsøg</h2><div class="rul"><table class="lab lille"><thead><tr><th>Valg</th>${MAALINGER.map(x => `<th>${x[1]}</th>`).join('')}</tr></thead><tbody>${S.forsoeg
          .slice(1, 8)
          .map(
            x =>
              `<tr><td>${x.afvig.map(esc).join(', ') || 'Målarkitektur'}</td>${MAALINGER.map(([k, , fm]) => `<td>${fm(x.m[k])}</td>`).join('')}</tr>`
          )
          .join('')}</tbody></table></div>`
      : ''
  }`
      : `<section class="kort"><h2>Aftenen, der prøves</h2><ol class="proeve"><li>Historien om broen laves i syv udgaver.</li><li>Kl. 18.00 går Forsiden ned i 20 minutter.</li><li>Imens rettes prisen på broen, og DPS Lup skifter et program.</li><li>Kvart i Syv skal blive til on demand.</li><li>Et mærke i Kvart i Syv sidder forkert.</li><li>Vejrforliget trækker 15 minutter ud.</li><li>Rørposten er nede i 30 minutter, og DPS Nu skifter et program.</li><li>En rettelse af broens pris er selv en tastefejl.</li><li>Tavlen går ned.</li></ol></section>`
  }
  <p class="note">Tid, tab og fejl kommer fra simulatorens motor. Arbejdsminutter er antagelser. Pris, licenser og kompetencer måles ikke. <a href="#d-arkitektur-arkitekturvalg">Læs om metoden</a></p>`;
};
function labKonklusion(f) {
  const t = [];
  if (f.m.forkerte)
    t.push(
      `${f.m.forkerte} ${f.m.forkerte === 1 ? 'udgave er' : 'udgaver er'} stadig forkert${f.m.forkerte === 1 ? '' : 'e'} en time efter rettelsen.`
    );
  if (f.m.tabt)
    t.push(
      `${f.m.tabt} ${f.m.tabt === 1 ? 'hændelse gik' : 'hændelser gik'} tabt, mens Forsiden var nede.`
    );
  if (f.m.guide)
    t.push(`Guiden viser ${f.m.guide} forkerte tider, fem minutter efter at live trak ud.`);
  if (f.m.ondemand === null || f.m.ondemand > f.ref.ondemand)
    t.push(
      f.m.ondemand === null
        ? 'Kvart i Syv når ikke on demand før midnat.'
        : `Kvart i Syv kommer ${f.m.ondemand - f.ref.ondemand} minutter senere on demand.`
    );
  if (f.m.arbejde > f.ref.arbejde)
    t.push(
      `Udgaverne koster ${f.m.arbejde - f.ref.arbejde} minutter mere, hvis antagelserne holder.`
    );
  if (f.m.forsinket === null || f.m.forsinket > f.ref.forsinket)
    t.push('Den sene ændring når Masten senere end i målarkitekturen.');
  const bedst = MAALINGER.filter(([k]) => labBedre(k, f.m[k], f.ref[k]) === 'god').map(x =>
    x[1].toLowerCase()
  );
  if (bedst.length) t.push(`Dit valg er bedre end målarkitekturen på: ${bedst.join(', ')}.`);
  return esc(
    t.join(' ') ||
      'Målarkitekturen er heller ikke fejlfri. Prøv at ændre ét valg, og se, hvad der bliver bedre og værre.'
  );
}
GOER.labvalg = d => {
  S.valg[d.id] = d.v;
  if (d.id === 'integration' && d.v !== 'batch' && S.koe.batch) {
    const k = S.koe.batch;
    delete S.koe.batch;
    k.forEach(h0 => fordel(S.log.find(x => x.nr === h0.nr) || h0));
  }
  if (d.id === 'integration' && d.v === 'haendelser') S.tabt = 0;
  if (S.valg[d.id] !== MAAL[d.id]) markér('valgt');
};
GOER.maalark = () => {
  for (const a of U.arkitekturvalg) GOER.labvalg({ id: a.id, v: a.maal });
};
GOER.koer = () => {
  const v = { ...S.valg };
  S.forsoeg.unshift({
    m: koerAften(v),
    ref: koerAften(MAAL),
    afvig: U.arkitekturvalg.filter(a => v[a.id] !== a.maal).map(a => valgnavn(v, a.id)),
  });
  S.forsoeg.length = Math.min(S.forsoeg.length, 12);
  markér('koert');
};

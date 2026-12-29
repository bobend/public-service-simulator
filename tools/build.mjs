// Bygger oversigter i wiki/arkitektur og simulatorens datafil, og kontrollerer universet.
// Brug: node tools/build.mjs            (skriver filer)
//       node tools/build.mjs --check    (fejler, hvis filerne ikke er opdaterede)
import { css, svgfil, varighed } from './bevaegelse.mjs';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as V from '../data/verden.mjs';
import * as U from '../data/udgivelse.mjs';
import * as PF from '../data/platform.mjs';
import * as DE from '../data/design.mjs';
import * as BO from '../data/boern.mjs';
import * as START from '../data/startindhold.mjs';
import { afdelingstekster as T } from '../data/afdelingstekster.mjs';

const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const fejl = [],
  forældet = [];
const krav = (ok, tekst) => {
  if (!ok) fejl.push(tekst);
};
const tal = n => n.toLocaleString('da-DK');
const skriv = (fil, tekst) => {
  const sti = join(rod, fil),
    nu = existsSync(sti) ? readFileSync(sti, 'utf8') : null;
  if (nu === tekst) return;
  if (check) return forældet.push(fil);
  mkdirSync(dirname(sti), { recursive: true });
  writeFileSync(sti, tekst);
};
const tabel = (hoved, rækker) =>
  [
    `| ${hoved.join(' | ')} |`,
    `|${hoved.map(() => '---').join('|')}|`,
    ...rækker.map(r => `| ${r.join(' | ')} |`),
  ].join('\n');
const blok = (fil, navn, indhold) => {
  const sti = join(rod, fil),
    t = readFileSync(sti, 'utf8');
  const re = new RegExp(`(<!-- GENERERET:${navn} -->)[\\s\\S]*?(<!-- /GENERERET -->)`);
  krav(re.test(t), `${fil} mangler blokken ${navn}`);
  skriv(
    fil,
    t.replace(re, (_, a, b) => `${a}\n${indhold}\n${b}`)
  );
};
const sys = Object.fromEntries(V.systemer.map(s => [s.id, s]));
const dir = Object.fromEntries(V.direktorater.map(d => [d.id, d]));
const reg = Object.fromEntries(V.regioner.map(r => [r.id, r]));
const prog = Object.fromEntries(V.programmer.map(p => [p.id, p]));
const GEN = '<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->\n';

// --- Kontrol af data -------------------------------------------------------
const sum = (l, k) => l.reduce((a, x) => a + x[k], 0);
krav(
  sum(V.direktorater, 'ansatte') === V.dps.medarbejdere,
  'Ansatte i direktorater summer ikke til DPS'
);
krav(
  sum(V.direktorater, 'budget') === V.dps.budgetMio,
  'Budget i direktorater summer ikke til DPS'
);
krav(sum(V.partier, 'mandater') === 179, 'Mandater summer ikke til 179');
V.direktorater.forEach(d => krav(T[d.id], `Mangler afdelingstekst: ${d.id}`));
V.systemer.forEach(s => {
  krav(dir[s.ejer], `${s.id}: ukendt ejer`);
  krav(
    V.domaener.some(d => d.id === s.dom),
    `${s.id}: ukendt domæne`
  );
  s.deps.forEach(d => krav(sys[d], `${s.id}: ukendt afhængighed ${d}`));
});
V.haendelser.forEach(h =>
  [h.fra, ...h.til].forEach(s => krav(sys[s], `${h.type}: ukendt system ${s}`))
);
for (const d of V.ugedage) {
  krav(V.ugeplan[d.id], `Mangler ugeplan for ${d.id}`);
  for (const [k, plan] of Object.entries(V.ugeplan[d.id] || {})) {
    let før = -1;
    plan.split('|').forEach((l, i) => {
      const [tid, id] = l.split(' '),
        [t, m] = tid.split(':').map(Number),
        min = t * 60 + m;
      krav(prog[id], `${d.id}/${k}: ukendt program ${id}`);
      krav(min > før, `${d.id}/${k}: tider er ikke stigende ved ${tid}`);
      if (!i) krav(min === 360, `${d.id}/${k}: planen skal begynde kl. 06:00`);
      før = min;
    });
  }
}

// Ugeplanen skal følge husets egne regler, ikke kun have den rigtige form
const [simDato, simTid] = V.dps.simStart.split('T'),
  [simT, simM] = simTid.split(':').map(Number),
  simDag = V.ugedage.findIndex(d => d.nr === new Date(simDato + 'T12:00Z').getUTCDay());
const tørt = (dag, min) => {
  const { periode, start, toert } = V.tidevand,
    t = dag * 1440 + min - (simT * 60 + simM);
  return (((t - start) % periode) + periode) % periode < toert;
};
const kræverLavvande = (hvor, dag, fra, til) =>
  krav(tørt(dag, fra) && tørt(dag, til), `${hvor}: tidevandskrocket ligger ikke ved lavvande`);
V.ugedage.forEach((d, i) => {
  for (const [k, plan] of Object.entries(V.ugeplan[d.id] || {})) {
    const l = plan.split('|').map(x => {
      const [tid, id] = x.split(' '),
        [t, m] = tid.split(':').map(Number);
      return { min: t * 60 + m, id };
    });
    l.forEach((x, n) => {
      const p = prog[x.id],
        hvor = `${d.id}/${k} kl. ${String(Math.floor(x.min / 60) % 24).padStart(2, '0')}.${String(x.min % 60).padStart(2, '0')} ${x.id}`;
      if (!p) return;
      if (k === 'pjat') krav(!p.alder, `${hvor}: aldersgrænse ${p.alder} på børnekanal`);
      else krav(!(p.alder >= 15 && x.min < 1260), `${hvor}: aldersgrænse ${p.alder} før kl. 21`);
      if (x.id === 'tidevandskrocket')
        kræverLavvande(
          hvor,
          (i - simDag + V.ugedage.length) % V.ugedage.length,
          x.min,
          l[n + 1]?.min ?? 1800
        );
    });
  }
});
U.begivenheder
  .filter(b => b.prog === 'tidevandskrocket')
  .forEach(b => kræverLavvande(b.id, b.dag, b.start, b.start + b.len + b.traek));

const tjekId = (l, m, t) => l.forEach(x => krav(m[x], `${t}: ukendt id ${x}`));
tjekId(
  [...Object.keys(U.programmodel), ...U.live, ...U.ankre, ...U.begivenheder.map(b => b.prog)],
  prog,
  'udgivelse.mjs'
);
tjekId(
  U.udgavetyper.map(x => x.system),
  sys,
  'udgavetyper'
);
tjekId(
  Object.values(U.programmodel),
  Object.fromEntries(U.modeller.map(m => [m.id, m])),
  'programmodel'
);
V.programmer
  .filter(x => x.genre !== 'Radio' && x.genre !== 'Børn')
  .forEach(x => krav(U.programmodel[x.id], `Mangler udgivelsesmodel: ${x.id}`));
for (const [id, k] of Object.entries(U.kerner)) {
  const f = k.fakta.map(x => x[0]);
  krav(
    START.historier.some(h => h.id === id),
    `Kerne uden historie: ${id}`
  );
  for (const t of U.udgavetyper)
    for (const [, n] of (k.tekst[t.id] || `{mangler ${t.id}}`).matchAll(/\{([^}]+)\}/g))
      krav(f.includes(n), `${id}/${t.id}: ukendt oplysning ${n}`);
}

tjekId(
  [
    ...PF.harSyn,
    ...PF.harTegn,
    ...PF.fremmedTale,
    ...Object.keys(PF.uddrag),
    ...PF.klip.map(k => k.prog).filter(Boolean),
  ],
  prog,
  'platform.mjs'
);
tjekId(
  PF.bavn.map(b => b.region),
  reg,
  'bavn'
);
PF.klip.forEach(k =>
  krav(!k.historie || START.historier.some(h => h.id === k.historie), `Klip uden historie: ${k.id}`)
);

// --- Wiki ------------------------------------------------------------------
blok(
  'wiki/landet.md',
  'regioner',
  tabel(
    ['Region', 'Største by for DPS', 'Indbyggere', 'Lokalradio', 'Særkende'],
    V.regioner.map(r => [r.navn, r.by, tal(r.indb), r.kaelenavn, r.saerkende])
  )
);
blok(
  'wiki/politik.md',
  'partier',
  tabel(
    ['Parti', 'Mandater', 'Leder / ordfører', 'Rolle', 'Mærkesag'],
    [
      ...[...V.partier]
        .sort((a, b) => b.mandater - a.mandater)
        .map(p => [`**${p.navn}**`, tal(p.mandater), p.leder, p.rolle, p.maerkesag]),
      ['**I alt**', `**${tal(sum(V.partier, 'mandater'))}**`, '', '', ''],
    ]
  )
);
blok(
  'wiki/landet.md',
  'partier-kort',
  tabel(
    ['Parti', 'Mandater', 'Mærkesag'],
    [...V.partier]
      .sort((a, b) => b.mandater - a.mandater)
      .map(p => [p.navn, tal(p.mandater), p.maerkesag])
  )
);
const aftenTekst = (dag, kanal, fra = 1140, til = 1320) =>
  V.ugeplan[dag][kanal]
    .split('|')
    .map(l => {
      const [tid, id] = l.split(' '),
        [t, m] = tid.split(':').map(Number);
      return { tid, min: t * 60 + m, id };
    })
    .filter(x => x.min >= fra && x.min < til)
    .map(x => `${x.tid.replace(':', '.')} ${prog[x.id].titel}`)
    .join(', ');
blok(
  'wiki/ugeplan.md',
  'ugeplan',
  tabel(
    ['Dag', 'DPS Ét (eftermiddag/aften)', 'DPS Nu (aften)', 'DPS Lup (aften)'],
    V.ugedage.map(d => [
      `**${d.navn}**`,
      aftenTekst(d.id, 'et', d.id === 'loer' || d.id === 'soen' ? 840 : 1140, 1320),
      aftenTekst(d.id, 'nu', 1140, 1320),
      aftenTekst(d.id, 'lup', 1140, 1320),
    ])
  )
);
blok(
  'wiki/organisation.md',
  'organisation',
  tabel(
    ['Direktorat', 'Ledes af', 'Ansatte', 'Budget, mio. kr.', 'Opgave'],
    [
      ...V.direktorater.map(d => [
        `[${d.navn}](afdelinger/${d.id}.md)`,
        d.leder,
        tal(d.ansatte),
        tal(d.budget),
        d.opgave,
      ]),
      ['**I alt**', '', `**${tal(V.dps.medarbejdere)}**`, `**${tal(V.dps.budgetMio)}**`, ''],
    ]
  )
);
blok(
  'wiki/kanaler.md',
  'kanaler',
  tabel(
    ['Kanal', 'Type', 'Profil'],
    V.kanaler.map(k => [
      k.navn,
      { tv: 'Tv', radio: 'Radio, landsdækkende', lokal: 'Radio, regional' }[k.type],
      k.type === 'lokal' ? `Også kendt som ${k.kort}` : k.kort,
    ])
  )
);
blok(
  'wiki/kanaler.md',
  'flader',
  tabel(
    ['Flade', 'Indhold'],
    V.flader.map(f => [f.navn, f.kort])
  )
);
const mm = t => t.replaceAll('"', "'");
const orgdiagram = [
  '```mermaid',
  'flowchart TB',
  '  best[Bestyrelse<br/>11 medlemmer] --> gd[Generaldirektør<br/>' + V.direktorater[0].leder + ']',
  '  ombud[Lytternes Ombud<br/>uafhængigt] -.-> best',
  ...[
    [1, 2, 3, 4],
    [5, 6, 7, 8],
  ].map(
    (r, i) =>
      `  gd --> ${i ? 'stoette[Produktion og fælles funktioner]' : 'indh[Indhold]'}\n` +
      r
        .map(
          n =>
            `  ${i ? 'stoette' : 'indh'} --> ${V.direktorater[n].id}["${mm(V.direktorater[n].navn)}<br/>${tal(V.direktorater[n].ansatte)} ansatte"]`
        )
        .join('\n')
  ),
  '```',
].join('\n');
blok('wiki/organisation.md', 'diagram', orgdiagram);
const kilder = { egen: 'Egen', regional: 'Regional', ekstern: 'Ekstern', indkøb: 'Indkøb' };
blok(
  'wiki/programmer.md',
  'programmer',
  tabel(
    ['Titel', 'Genre', 'Kilde', 'Om programmet'],
    V.programmer.map(p => [`**${p.titel}**`, p.genre, kilder[p.kilde], p.om])
  )
);
for (const d of V.direktorater) {
  const t = T[d.id],
    ejer = V.systemer.filter(s => s.ejer === d.id);
  skriv(
    `wiki/afdelinger/${d.id}.md`,
    `${GEN}# ${d.navn}

${t.intro}

| | |
|---|---|
| Ledes af | ${d.leder}, ${d.titel.toLowerCase()} |
| Ansatte | ${tal(d.ansatte)} |
| Budget 2027 | ${tal(d.budget)} mio. kr. |

## Enheder

\`\`\`mermaid
flowchart LR
  d["${d.navn}<br/>${tal(d.ansatte)} ansatte"]
${d.afd.map(([a], i) => `  d --> e${i}["${mm(a)}"]`).join('\n')}
\`\`\`

${tabel(
  ['Enhed', 'Funktion'],
  d.afd.map(([a, b]) => [`**${a}**`, b])
)}

## Hverdagen

${t.dag}

## Samspil

${t.samspil.map(x => '- ' + x).join('\n')}

## Systemer, afdelingen ejer

${ejer.length ? ejer.map(s => `- [${s.navn}](../../arkitektur/systemkatalog.md#${s.id}): ${s.type.toLowerCase()}`).join('\n') : 'Afdelingen ejer ingen systemer, men bruger de fælles.'}

## Kendt for

${t.kendt}

[Tilbage til organisationen](../organisation.md)
`
  );
}

blok(
  'arkitektur/indholdsmodel.md',
  'udgaver',
  tabel(
    ['Udgave', 'Hvor', 'Ejes af', 'Form', 'Ved rettelse'],
    U.udgavetyper.map(u => [
      `**${u.navn}**`,
      u.hvor,
      u.ejer,
      u.form,
      u.auto ? 'Opdateres fra kernen' : 'Skal laves om af redaktionen',
    ])
  )
);
blok(
  'arkitektur/planlaegning.md',
  'modeller',
  tabel(
    ['Model', 'Hvad sker der?', 'Eksempler'],
    U.modeller.map(m => [
      `**${m.navn}**`,
      m.om,
      Object.entries(U.programmodel)
        .filter(([, v]) => v === m.id)
        .slice(0, 3)
        .map(([k]) => prog[k].titel)
        .join(', '),
    ])
  )
);
blok(
  'arkitektur/live-og-events.md',
  'strategier',
  tabel(
    ['Regel', 'Hvad sker der?'],
    U.strategier.map(m => [`**${m.navn}**`, m.om])
  )
);
krav(
  BO.nyt.every(n => START.historier.some(h => h.id === n.historie)),
  'Børnenyhed uden historie'
);
krav(
  V.kanaler.every(k => DE.maerker[k.type === 'lokal' ? 'lokal' : k.id]),
  'Kanal uden mærke'
);
const lys = h => {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
for (const f of DE.farver) {
  const [a, b] = [lys(f.hex), lys(f.paa)].sort((x, y) => y - x);
  krav((a + 0.05) / (b + 0.05) >= 4.5, `For lav kontrast: ${f.navn}`);
}
blok(
  'wiki/designmanual.md',
  'farver',
  tabel(
    ['Farve', 'Kode', 'Tekst på farven', 'Bruges til'],
    DE.farver.map(f => [`**${f.navn}**`, '`' + f.hex + '`', '`' + f.paa + '`', f.brug])
  )
);
blok(
  'wiki/designmanual.md',
  'maerker',
  tabel(
    ['Mærke', 'Idé', 'Bevægelse'],
    Object.values(DE.maerker).map(m => [`**${m.navn}**`, m.ide, m.bevaeger])
  )
);
blok(
  'wiki/designmanual.md',
  'elementer',
  tabel(
    ['Element', 'Ind', 'Ud', 'Varighed', 'Regel'],
    DE.elementer.map(e => [`**${e.navn}**`, e.om, e.ud || 'Klippes', e.tid, e.regel])
  )
);
blok('wiki/designmanual.md', 'regler', DE.regler.map(r => `- **${r[0]}:** ${r[1]}`).join('\n'));
blok(
  'wiki/boernefigurer.md',
  'figurer',
  BO.figurer
    .map(
      f =>
        `### ${f.navn}\n\n*${f.kort}*\n\n${tabel(
          ['', ''],
          [
            ['Hvad er det?', f.hvad],
            ['Udseende', f.udseende],
            ['Karakter', f.karakter],
            ['Kan', f.kan],
            ['Synes, det er svært', f.svaert],
            ['Bor', f.sted],
            ['Leg på øen', f.leg],
          ]
        )}\n\n> ${f.siger[0]}`
    )
    .join('\n\n')
);
const svg = (vb, farve, d) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="${farve}"><path d="${d}"/></svg>\n`,
  hel = DE.logo.dele.map(x => x[1]).join('');
mkdirSync(join(rod, 'design/logo'), { recursive: true });
skriv(
  'design/logo/dps-roedgroed.svg',
  svg(`0 0 ${DE.logo.bredde} ${DE.logo.hoejde}`, '#8e1230', hel)
);
skriv('design/logo/dps-floede.svg', svg(`0 0 ${DE.logo.bredde} ${DE.logo.hoejde}`, '#fff6e8', hel));
const kanalfarve = id =>
  id === 'halvstor' ? '#3d2a78' : V.kanaler.find(k => k.id === id)?.farve || '#8e1230';
for (const [id, m] of Object.entries(DE.maerker))
  skriv(`design/logo/maerke-${id}.svg`, svg('0 0 120 120', kanalfarve(id), m.form));

// Bevægelser: én kilde til CSS i simulatoren og til filer, der kan bruges andre steder
const logodele = DE.logo.dele.map(([, d], i) => ({ d, ...DE.logo.bevaegelse[i] })),
  former = [
    ['logo', 'DPS', logodele],
    ...Object.entries(DE.maerker).map(([id, m]) => [id, m.navn, m.dele]),
    ...Object.entries(DE.apps).map(([id, m]) => ['app-' + id, m.navn, m.dele]),
  ];
for (const [id, navn, dele] of former)
  krav(varighed(dele) <= 2000, `${navn} (${id}): bevægelsen varer mere end to sekunder`);
skriv(
  'simulator/css/bevaegelse.css',
  '/* Genereret af tools/build.mjs. Ret bevægelserne i data/design.mjs i stedet. */\n' +
    former.map(([id, , dele]) => css(id, dele)).join('\n') +
    '\n'
);
for (const m of ['design/animation', 'design/app']) mkdirSync(join(rod, m), { recursive: true });
skriv(
  'design/animation/dps-logo.svg',
  svgfil({
    navn: 'logo',
    dele: logodele,
    b: DE.logo.bredde,
    h: DE.logo.hoejde,
    farve: '#8e1230',
    titel: 'DPS',
    levende: true,
  })
);
for (const [id, m] of Object.entries(DE.maerker))
  skriv(
    `design/animation/maerke-${id}.svg`,
    svgfil({ navn: id, dele: m.dele, farve: kanalfarve(id), titel: m.navn, levende: true })
  );
for (const [id, m] of Object.entries(DE.apps)) {
  krav(
    V.flader.some(f => f.id === (id === 'web' ? 'web' : 'app-' + id)),
    `Applogo uden flade: ${id}`
  );
  const x = { navn: 'app-' + id, dele: m.dele, bund: m.bund, titel: m.navn };
  skriv(`design/app/${id}.svg`, svgfil(x));
  skriv(`design/animation/app-${id}.svg`, svgfil({ ...x, levende: true }));
}
blok(
  'wiki/designmanual.md',
  'apps',
  tabel(
    ['App', 'Idé', 'Når appen åbner'],
    Object.values(DE.apps).map(m => [`**${m.navn}**`, m.ide, m.bevaeger])
  )
);

blok(
  'arkitektur/tilgaengelighed.md',
  'tjenester',
  tabel(
    ['Tjeneste', 'Hvad er det?', 'Mål kl. 17-24'],
    PF.tjenester.map(t => [`**${t.navn}**`, t.om, t.maal + ' %'])
  )
);
blok(
  'arkitektur/tilgaengelighed.md',
  'live',
  tabel(
    ['Metode', 'Forsinkelse', 'Fejl i ord', 'Bruges, når'],
    PF.livetekst.map(t => [`**${t.navn}**`, `${tal(t.forsink)} sek.`, `${tal(t.fejl)} %`, t.om])
  )
);
blok(
  'arkitektur/sendekaede.md',
  'led',
  tabel(
    ['Led', 'Ben A', 'Ben B', 'Opgave'],
    PF.kaede.map(t => [`**${t.navn}**`, t.a, t.b, t.om])
  )
);
blok(
  'arkitektur/sendekaede.md',
  'forsinkelse',
  tabel(
    ['Vej til publikum', 'Fra kamera til skærm', 'Største led'],
    PF.leveringer.map(l => {
      const s = sum(PF.kaede, 'ms') + l.led.reduce((a, x) => a + x[1], 0),
        m = [...l.led].sort((a, b) => b[1] - a[1])[0];
      return [l.navn, `${tal(Math.round(s / 100) / 10)} sek.`, `${m[0]}, ${tal(m[1] / 1000)} sek.`];
    })
  )
);
blok(
  'arkitektur/beredskabsnet.md',
  'net',
  tabel(
    ['Region', 'Basestationer', 'Modtagere', 'Byggetrin'],
    [
      ...PF.bavn.map(b => [reg[b.region].navn, tal(b.gw), tal(b.mod), b.trin]),
      ['**I alt**', `**${tal(sum(PF.bavn, 'gw'))}**`, `**${tal(sum(PF.bavn, 'mod'))}**`, ''],
    ]
  )
);
blok(
  'arkitektur/beredskabsnet.md',
  'felter',
  tabel(
    ['Felt', 'Byte'],
    [
      ...PF.beskedfelter.map(b => [b[0], b[1]]),
      ['**I alt**', `**${PF.beskedfelter.reduce((a, b) => a + b[1], 0)}**`],
    ]
  )
);
blok(
  'arkitektur/beredskabsnet.md',
  'modtagere',
  tabel(
    ['Modtager', 'Til hvad?', 'Klasse'],
    PF.modtagere.map(b => [`**${b.navn}**`, b.om, b.klasse])
  )
);
blok(
  'arkitektur/noedsendeplaner.md',
  'planer',
  PF.noedplaner
    .map(
      n =>
        `### ${n.id.toUpperCase()}: ${n.navn}\n\n**Udløses af:** ${n.udloeser}.\n**Sådan sendes der:** ${n.sender}${n.sender.endsWith('.') ? '' : '.'}\n**Mål:** i luften igen inden ${n.maal} ${n.maal === 1 ? 'minut' : 'minutter'}.\n\n${tabel(
          ['Minut', 'Hvem', 'Hvad'],
          n.trin.map(t => [t[0], t[1], t[2]])
        )}`
    )
    .join('\n\n')
);
blok(
  'arkitektur/noedsendeplaner.md',
  'time',
  tabel(['Tid', 'Indhold'], PF.noedplaner.find(n => n.time).time)
);
blok(
  'arkitektur/transkodning.md',
  'codecs',
  tabel(
    ['Format', 'Regnearbejde', 'Data pr. seer', 'Kan bruges af', 'Bemærkning'],
    PF.codecs.map(c => [
      `**${c.navn}**`,
      `${c.arbejde}×`,
      `${tal(c.mbit)} Mbit/s`,
      `${c.andel * 100} %`,
      c.om,
    ])
  )
);
blok(
  'arkitektur/medieanalyse.md',
  'processer',
  tabel(
    ['Proces', 'Trin', 'Mennesket', 'Leverer til', 'Kører'],
    PF.processer.map(p => [`**${p.navn}**`, p.trin.join(', '), p.menneske, p.ud, p.sted])
  )
);
blok(
  'arkitektur/arkitekturvalg.md',
  'valg',
  U.arkitekturvalg
    .map(
      a =>
        `### ${a.navn}\n\n${a.spoergsmaal}\n\n${tabel(
          ['Mulighed', 'Hvad betyder det?', 'Valgt i målarkitekturen'],
          a.muligheder.map(m => [`**${m.navn}**`, m.om, m.id === a.maal ? 'Ja' : ''])
        )}`
    )
    .join('\n\n')
);

// --- Arkitektur ------------------------------------------------------------
const klasse = { A: 'A, sendekritisk', B: 'B, forretningskritisk', C: 'C, vigtig' };
skriv(
  'arkitektur/systemkatalog.md',
  `${GEN}# Systemkatalog

DPS har ${V.systemer.length} systemer i ${V.domaener.length} domæner. ${V.systemer.filter(s => s.sim).length} af dem kan prøves i simulatoren.

${tabel(
  ['System', 'Hvad er det?', 'Domæne', 'Ejer', 'Tilgang', 'Klasse'],
  V.systemer.map(s => [
    `[${s.navn}](#${s.id})`,
    s.type,
    V.domaener.find(d => d.id === s.dom).navn,
    dir[s.ejer].navn,
    s.tilgang,
    s.klasse,
  ])
)}

**Tilgang:** *Køb* er et standardprodukt. *Saml* er standardprodukter med DPS' egen udvidelse. *Byg* er egenudvikling. **Klasse** er forklaret under [platform og drift](platform-og-drift.md#kritikalitet).

${V.domaener
  .map(
    d =>
      `## ${d.navn}\n\n${d.kort}.\n\n${V.systemer
        .filter(s => s.dom === d.id)
        .map(
          s => `<a id="${s.id}"></a>

### ${s.navn}

**${s.type}.** ${s.kort}

${s.funk.map(f => '- ' + f).join('\n')}

Ejer: [${dir[s.ejer].navn}](../wiki/afdelinger/${s.ejer}.md). Tilgang: ${s.tilgang}. Klasse: ${klasse[s.klasse]}. Afhænger af: ${s.deps.length ? s.deps.map(x => `[${sys[x].navn}](#${x})`).join(', ') : 'ingen andre systemer'}.

*${s.krog}*
`
        )
        .join('\n')}`
  )
  .join('\n')}`
);
skriv(
  'arkitektur/haendelseskatalog.md',
  `${GEN}# Hændelseskatalog

Simulatoren udveksler præcis disse hændelser. Åbn Rørposten i simulatoren for at se dem i bevægelse. Reglerne står under [integration](integration.md#regler-for-hændelser).

${tabel(
  ['Hændelse', 'Udgives af', 'Modtages af', 'Betydning'],
  V.haendelser.map(h => [
    '`' + h.type + '`',
    sys[h.fra].navn,
    h.til.map(t => sys[t].navn).join(', '),
    h.om,
  ])
)}

\`beredskab.*\` leveres til Masten, Forsiden og Bavnen ad Sirenens egen linje. De når derfor frem, selv om Rørposten er nede.
`
);

// --- Links -----------------------------------------------------------------
const mdFiler = [];
const gå = m =>
  readdirSync(join(rod, m), { withFileTypes: true }).forEach(e =>
    e.isDirectory()
      ? gå(join(m, e.name))
      : e.name.endsWith('.md') && mdFiler.push(join(m, e.name).replaceAll('\\', '/'))
  );
gå('wiki');
gå('arkitektur');
mdFiler.sort();
export const slug = s =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
const docs = Object.fromEntries(mdFiler.map(f => [f, readFileSync(join(rod, f), 'utf8')]));
const ankre = t =>
  new Set([
    ...[...t.matchAll(/^#+ (.+)$/gm)].map(m => slug(m[1])),
    ...[...t.matchAll(/<a id="([^"]+)"/g)].map(m => m[1]),
  ]);
for (const [f, t] of Object.entries({
  ...docs,
  'README.md': readFileSync(join(rod, 'README.md'), 'utf8'),
}))
  for (const [, l] of t.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^https?:/.test(l)) continue;
    const [sti, anker] = l.split('#'),
      mål = sti ? relative(rod, resolve(rod, dirname(f), sti)).replaceAll('\\', '/') : f;
    if (!existsSync(join(rod, mål))) fejl.push(`${f}: dødt link ${l}`);
    else if (anker && docs[mål] && !ankre(docs[mål]).has(anker))
      fejl.push(`${f}: mangler anker ${l}`);
  }
for (const [f, t] of Object.entries(docs))
  for (const [, l] of t.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g))
    if (!/^https?:/.test(l))
      krav(
        relative(rod, resolve(rod, dirname(f), l))
          .replaceAll('\\', '/')
          .startsWith('simulator/'),
        `${f}: ${l} skal ligge i simulator/billeder/, ellers mangler det på den udgivne side`
      );

// --- Simulator -------------------------------------------------------------
skriv(
  'simulator/js/data.js',
  `// Genereret af tools/build.mjs. Ret i data/, wiki/ eller arkitektur/ i stedet.\nwindow.DPS = ${JSON.stringify({ ...V, u: { ...U }, pf: { ...PF }, de: { ...DE }, bo: { ...BO }, start: { ...START }, docs })};\n`.replaceAll(
    '</',
    '<\\/'
  )
);

if (forældet.length) fejl.push('Ikke opdateret, kør node tools/build.mjs: ' + forældet.join(', '));
if (fejl.length) {
  console.error('Fejl:\n- ' + fejl.join('\n- '));
  process.exit(1);
}
console.log(
  `OK: ${mdFiler.length} dokumenter, ${V.systemer.length} systemer, ${V.haendelser.length} hændelser, ${V.programmer.length} programmer.`
);

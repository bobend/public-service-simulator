// Bygger oversigter i wiki/arkitektur og simulatorens datafil, og kontrollerer universet.
// Brug: node tools/build.mjs            (skriver filer)
//       node tools/build.mjs --check    (fejler, hvis filerne ikke er opdaterede)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as V from '../data/verden.mjs';
import * as START from '../data/startindhold.mjs';
import { afdelingstekster as T } from '../data/afdelingstekster.mjs';

const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const fejl = [], forældet = [];
const krav = (ok, tekst) => { if (!ok) fejl.push(tekst); };
const tal = n => n.toLocaleString('da-DK');
const skriv = (fil, tekst) => {
  const sti = join(rod, fil), nu = existsSync(sti) ? readFileSync(sti, 'utf8') : null;
  if (nu === tekst) return;
  if (check) return forældet.push(fil);
  mkdirSync(dirname(sti), { recursive: true }); writeFileSync(sti, tekst);
};
const tabel = (hoved, rækker) => [`| ${hoved.join(' | ')} |`, `|${hoved.map(() => '---').join('|')}|`, ...rækker.map(r => `| ${r.join(' | ')} |`)].join('\n');
const blok = (fil, navn, indhold) => {
  const sti = join(rod, fil), t = readFileSync(sti, 'utf8');
  const re = new RegExp(`(<!-- GENERERET:${navn} -->)[\\s\\S]*?(<!-- /GENERERET -->)`);
  krav(re.test(t), `${fil} mangler blokken ${navn}`);
  skriv(fil, t.replace(re, (_, a, b) => `${a}\n${indhold}\n${b}`));
};
const sys = Object.fromEntries(V.systemer.map(s => [s.id, s]));
const dir = Object.fromEntries(V.direktorater.map(d => [d.id, d]));
const reg = Object.fromEntries(V.regioner.map(r => [r.id, r]));
const prog = Object.fromEntries(V.programmer.map(p => [p.id, p]));
const GEN = '<!-- Denne fil er genereret af tools/build.mjs. Ret i data/ i stedet. -->\n';

// --- Kontrol af data -------------------------------------------------------
const sum = (l, k) => l.reduce((a, x) => a + x[k], 0);
krav(sum(V.direktorater, 'ansatte') === V.dps.medarbejdere, 'Ansatte i direktorater summer ikke til DPS');
krav(sum(V.direktorater, 'budget') === V.dps.budgetMio, 'Budget i direktorater summer ikke til DPS');
krav(sum(V.partier, 'mandater') === 179, 'Mandater summer ikke til 179');
V.direktorater.forEach(d => krav(T[d.id], `Mangler afdelingstekst: ${d.id}`));
V.systemer.forEach(s => { krav(dir[s.ejer], `${s.id}: ukendt ejer`); krav(V.domaener.some(d => d.id === s.dom), `${s.id}: ukendt domæne`); s.deps.forEach(d => krav(sys[d], `${s.id}: ukendt afhængighed ${d}`)); });
V.haendelser.forEach(h => [h.fra, ...h.til].forEach(s => krav(sys[s], `${h.type}: ukendt system ${s}`)));
for (const [k, plan] of Object.entries(V.sendeplan)) {
  let før = -1;
  plan.split('|').forEach((l, i) => {
    const [tid, id] = l.split(' '), [t, m] = tid.split(':').map(Number), min = t * 60 + m;
    krav(prog[id], `${k}: ukendt program ${id}`); krav(min > før, `${k}: tider er ikke stigende ved ${tid}`);
    if (!i) krav(min === 360, `${k}: planen skal begynde kl. 06:00`);
    før = min;
  });
}

// --- Wiki ------------------------------------------------------------------
blok('wiki/landet.md', 'regioner', tabel(['Region', 'Største by for DPS', 'Indbyggere', 'Lokalradio', 'Særkende'], V.regioner.map(r => [r.navn, r.by, tal(r.indb), r.kaelenavn, r.saerkende])));
blok('wiki/organisation.md', 'organisation', tabel(['Direktorat', 'Ledes af', 'Ansatte', 'Budget, mio. kr.', 'Opgave'],
  [...V.direktorater.map(d => [`[${d.navn}](afdelinger/${d.id}.md)`, d.leder, tal(d.ansatte), tal(d.budget), d.opgave]), ['**I alt**', '', `**${tal(V.dps.medarbejdere)}**`, `**${tal(V.dps.budgetMio)}**`, 'Dertil 43 nisser']]));
blok('wiki/kanaler.md', 'kanaler', tabel(['Kanal', 'Type', 'Profil'], V.kanaler.map(k => [k.navn, { tv: 'Tv', radio: 'Radio, landsdækkende', lokal: 'Radio, regional' }[k.type], k.type === 'lokal' ? `Også kendt som ${k.kort}` : k.kort])));
blok('wiki/kanaler.md', 'flader', tabel(['Flade', 'Indhold'], V.flader.map(f => [f.navn, f.kort])));
const kilder = { egen: 'Egen', regional: 'Regional', ekstern: 'Ekstern', 'indkøb': 'Indkøb' };
blok('wiki/programmer.md', 'programmer', tabel(['Titel', 'Genre', 'Kilde', 'Om programmet'], V.programmer.map(p => [`**${p.titel}**`, p.genre, kilder[p.kilde], p.om])));
for (const d of V.direktorater) {
  const t = T[d.id], ejer = V.systemer.filter(s => s.ejer === d.id);
  skriv(`wiki/afdelinger/${d.id}.md`, `${GEN}# ${d.navn}

${t.intro}

| | |
|---|---|
| Ledes af | ${d.leder}, ${d.titel.toLowerCase()} |
| Ansatte | ${tal(d.ansatte)} |
| Budget 2027 | ${tal(d.budget)} mio. kr. |

## Enheder

${tabel(['Enhed', 'Funktion'], d.afd.map(([a, b]) => [`**${a}**`, b]))}

## Hverdagen

${t.dag}

## Samspil

${t.samspil.map(x => '- ' + x).join('\n')}

## Systemer, afdelingen ejer

${ejer.length ? ejer.map(s => `- [${s.navn}](../../arkitektur/systemkatalog.md#${s.id}): ${s.type.toLowerCase()}`).join('\n') : 'Afdelingen ejer ingen systemer, men bruger de fælles.'}

## Kendt for

${t.kendt}

[Tilbage til organisationen](../organisation.md)
`);
}

// --- Arkitektur ------------------------------------------------------------
const klasse = { A: 'A, sendekritisk', B: 'B, forretningskritisk', C: 'C, vigtig' };
skriv('arkitektur/systemkatalog.md', `${GEN}# Systemkatalog

DPS har ${V.systemer.length} systemer i ${V.domaener.length} domæner. ${V.systemer.filter(s => s.sim).length} af dem kan prøves i simulatoren.

${tabel(['System', 'Hvad er det?', 'Domæne', 'Ejer', 'Tilgang', 'Klasse'], V.systemer.map(s => [`[${s.navn}](#${s.id})`, s.type, V.domaener.find(d => d.id === s.dom).navn, dir[s.ejer].navn, s.tilgang, s.klasse]))}

**Tilgang:** *Køb* er et standardprodukt. *Saml* er standardprodukter med DPS' egen udvidelse. *Byg* er egenudvikling. **Klasse** er forklaret under [platform og drift](platform-og-drift.md#kritikalitet).

${V.domaener.map(d => `## ${d.navn}\n\n${d.kort}.\n\n${V.systemer.filter(s => s.dom === d.id).map(s => `<a id="${s.id}"></a>

### ${s.navn}

**${s.type}.** ${s.kort}

${s.funk.map(f => '- ' + f).join('\n')}

Ejer: [${dir[s.ejer].navn}](../wiki/afdelinger/${s.ejer}.md). Tilgang: ${s.tilgang}. Klasse: ${klasse[s.klasse]}. Afhænger af: ${s.deps.length ? s.deps.map(x => `[${sys[x].navn}](#${x})`).join(', ') : 'ingen andre systemer'}.

*${s.krog}*
`).join('\n')}`).join('\n')}`);
skriv('arkitektur/haendelseskatalog.md', `${GEN}# Hændelseskatalog

Simulatoren udveksler præcis disse hændelser. Åbn Rørposten i simulatoren for at se dem i bevægelse. Reglerne står under [integration](integration.md#regler-for-hændelser).

${tabel(['Hændelse', 'Udgives af', 'Modtages af', 'Betydning'], V.haendelser.map(h => ['`' + h.type + '`', sys[h.fra].navn, h.til.map(t => sys[t].navn).join(', '), h.om]))}

\`beredskab.*\` leveres til Masten og Forsiden ad Sirenens egen linje. De når derfor frem, selv om Rørposten er nede.
`);

// --- Links -----------------------------------------------------------------
const mdFiler = [];
const gå = m => readdirSync(join(rod, m), { withFileTypes: true }).forEach(e => e.isDirectory() ? gå(join(m, e.name)) : e.name.endsWith('.md') && mdFiler.push(join(m, e.name).replaceAll('\\', '/')));
gå('wiki'); gå('arkitektur'); mdFiler.sort();
export const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
const docs = Object.fromEntries(mdFiler.map(f => [f, readFileSync(join(rod, f), 'utf8')]));
const ankre = t => new Set([...[...t.matchAll(/^#+ (.+)$/gm)].map(m => slug(m[1])), ...[...t.matchAll(/<a id="([^"]+)"/g)].map(m => m[1])]);
for (const [f, t] of Object.entries({ ...docs, 'README.md': readFileSync(join(rod, 'README.md'), 'utf8') })) for (const [, l] of t.matchAll(/\]\(([^)]+)\)/g)) {
  if (/^https?:/.test(l)) continue;
  const [sti, anker] = l.split('#'), mål = sti ? relative(rod, resolve(rod, dirname(f), sti)).replaceAll('\\', '/') : f;
  if (!existsSync(join(rod, mål))) fejl.push(`${f}: dødt link ${l}`);
  else if (anker && docs[mål] && !ankre(docs[mål]).has(anker)) fejl.push(`${f}: mangler anker ${l}`);
}

// --- Simulator -------------------------------------------------------------
skriv('simulator/js/data.js', `// Genereret af tools/build.mjs. Ret i data/, wiki/ eller arkitektur/ i stedet.\nwindow.DPS = ${JSON.stringify({ ...V, start: { ...START }, docs })};\n`.replaceAll('</', '<\\/'));

if (forældet.length) fejl.push('Ikke opdateret, kør node tools/build.mjs: ' + forældet.join(', '));
if (fejl.length) { console.error('Fejl:\n- ' + fejl.join('\n- ')); process.exit(1); }
console.log(`OK: ${mdFiler.length} dokumenter, ${V.systemer.length} systemer, ${V.haendelser.length} hændelser, ${V.programmer.length} programmer.`);

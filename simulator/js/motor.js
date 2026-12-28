// Motoren: tilstand, simuleret tid, hændelser på Rørposten og regler på tværs af systemer.
const D = window.DPS;
const DAG = 1440, START_SENDEDAG = 360, SLUT = 1800, NOEGLE = 'dps-simulator-v1';
const byId = l => Object.fromEntries(l.map(x => [x.id, x]));
const SYS = byId(D.systemer), KAN = byId(D.kanaler), REG = byId(D.regioner), PROG = byId(D.programmer), ROL = byId(D.roller), DIR = byId(D.direktorater), DOM = byId(D.domaener), TYPE = Object.fromEntries(D.haendelser.map(h => [h.type, h]));
const kopi = x => JSON.parse(JSON.stringify(x));
const laesPlan = s => s.split('|').map(l => { const [t, id] = l.split(' '), [h, m] = t.split(':').map(Number); return { s: h * 60 + m, id }; });

let S;
function nyTilstand() {
  const planer = {};
  for (const k of D.kanaler) planer[k.id] = laesPlan(D.sendeplan[k.type === 'lokal' ? 'lokal' : k.id]);
  return {
    v: 1, t: 0, fart: 1, rolle: 'journalist', nr: 0, log: [], koe: {}, nede: {}, gjort: {}, ui: {}, taeller: {},
    tip: D.start.tip.slice(0, 5).map((x, i) => ({ ...x, id: 't' + i, status: 'ny', set: {}, modt: -20 * i - 5 })), tipNaeste: 5,
    historier: kopi(D.start.historier), koereplan: kopi(D.start.koereplan), koerelaast: false,
    forside: [], push: [], planer, mastPlan: kopi(planer), prog: {}, reserve: {}, reserveAuto: {}, tavleBesked: [],
    klager: D.start.klager.map((x, i) => ({ ...x, id: 'k' + i, status: 'ny' })), klageNaeste: 0,
    vejr: { pakke: Object.fromEntries(D.regioner.map(r => [r.id, 'regn'])), vedtaget: null }, forsideVejr: null,
    beredskab: null, forsideBanner: null, holger: 1, sager: [], fakturaer: D.start.fakturaer.map((x, i) => ({ ...x, id: 'f' + i, status: 'ny' })), groed: { udbetalt: 210, budget: 1150 },
    jobs: { saltvand: { trin: 0, pct: 0, lyd: -18.4, valg: {} }, fyr: { trin: 2, pct: 100, lyd: -23, valg: {} } },
    playlister: kopi(D.start.playlister), indberettet: null, spillet: 0, nikket: { drama: 5, underholdning: 8, viden: 2, musik: 4, livsstil: 6, til: true }, scenarie: null,
  };
}
function hent() {
  try { const g = JSON.parse(localStorage.getItem(NOEGLE)); if (g && g.v === 1) return g; } catch { /* ingen gemt tilstand */ }
  return null;
}
let gemTimer;
function gem() { clearTimeout(gemTimer); gemTimer = setTimeout(() => { try { localStorage.setItem(NOEGLE, JSON.stringify(S)); } catch { /* privat vindue */ } }, 300); }
function nulstil() { try { localStorage.removeItem(NOEGLE); } catch { /* ok */ } S = nyTilstand(); S.forside = S.historier.filter(h => h.status === 'udgivet').map(h => h.id); S.historier.forEach(h => { if (h.status === 'udgivet') h.udgivet = -90 - 40 * +h.id.slice(1); }); if (S.historier.find(h => h.id === 'h3')) S.klarTilForside = ['h3']; gem(); }

// --- Tid ---------------------------------------------------------------------
const BASIS = (() => { const [d, t] = D.dps.simStart.split('T'), [y, m, dd] = d.split('-').map(Number), [h, mi] = t.split(':').map(Number); return new Date(y, m - 1, dd, h, mi); })();
const dato = (t = S.t) => new Date(BASIS.getFullYear(), BASIS.getMonth(), BASIS.getDate(), BASIS.getHours(), BASIS.getMinutes() + t);
const to = n => String(n).padStart(2, '0');
const klok = m => to(Math.floor(m / 60) % 24) + '.' + to(m % 60);
const tidspunkt = t => { const d = dato(t); return to(d.getHours()) + '.' + to(d.getMinutes()); };
const isoDag = (t = S.t) => { const d = dato(t); return d.getFullYear() + '-' + to(d.getMonth() + 1) + '-' + to(d.getDate()); };
const sendeminut = (t = S.t) => { const d = dato(t), m = d.getHours() * 60 + d.getMinutes(); return m < START_SENDEDAG ? m + DAG : m; };
const kortDato = iso => { const [y, m, d] = iso.split('-'); return `${+d}.${+m}.${y}`; };
// Tidevand på Dogger: lavvande fire timer ad gangen, cirka hver 12. time og 25. minut
const lavvande = (t = S.t) => (((t + 60) % 745) + 745) % 745 < 240;

// --- Rørposten -----------------------------------------------------------------
const MODTAGERE = {};
const paa = (type, system, fn) => { MODTAGERE[type + '>' + system] = fn; };
const EGENLINJE = ['masten', 'forsiden']; // Sirenen når dem uden om Rørposten
function udsend(type, data, tekst) {
  const def = TYPE[type];
  const h = { nr: ++S.nr, type, fra: def.fra, t: S.t, data, tekst, rolle: S.rolle, status: 'leveret' };
  S.log.unshift(h); S.log.length = Math.min(S.log.length, 250);
  S.gjort[type] = h.nr;
  if (type.startsWith('beredskab.')) EGENLINJE.forEach(til => lever(h, til));
  if (S.nede.roerposten !== undefined) { h.status = 'i kø'; (S.koe.roerposten ??= []).push(h); return; }
  fordel(h);
}
function fordel(h) {
  h.status = 'leveret';
  for (const til of TYPE[h.type].til) if (!(EGENLINJE.includes(til) && h.type.startsWith('beredskab.'))) lever(h, til);
}
function lever(h, til) {
  if (S.nede[til] !== undefined) { (S.koe[til] ??= []).push(h); h.status = 'delvist i kø'; return; }
  S.taeller[til] = (S.taeller[til] || 0) + 1;
  MODTAGERE[h.type + '>' + til]?.(h.data, h);
}
function saetDrift(id, nede) {
  if (nede) S.nede[id] = S.t; else delete S.nede[id];
  S.gjort[(nede ? 'nede:' : 'oppe:') + id] = ++S.nr;
  if (!nede) {
    const koe = S.koe[id] || []; delete S.koe[id];
    for (const h0 of koe) { const h = S.log.find(x => x.nr === h0.nr) || h0; if (id === 'roerposten') fordel(h); else { h.status = 'leveret'; lever(h, id); } }
    S.sager.filter(x => x.system === id && !x.lukket).forEach(x => { x.lukket = S.t; x.aarsag ||= 'Genoprettet'; });
  } else sag(`${SYS[id].navn} svarer ikke`, id);
  udsend('drift.aendret.v1', { system: id, tilstand: nede ? 'nede' : 'i drift' }, `${SYS[id].navn} er ${nede ? 'nede' : 'i drift igen'}`);
}
const drift = id => S.nede[id] !== undefined ? 'nede' : SYS[id].deps.some(d => S.nede[d] !== undefined) ? 'berørt' : 'i drift';
function sag(titel, system) { S.sager.unshift({ id: 's' + ++S.nr, titel, system, t: S.t }); S.sager.length = Math.min(S.sager.length, 60); }
const markér = k => { S.gjort[k] = ++S.nr; };

// --- Regler --------------------------------------------------------------------
const program = id => ({ ...PROG[id], ...S.prog[id] });
const saetProg = (id, x) => { S.prog[id] = { ...S.prog[id], ...x }; };
const slutTid = (plan, i) => plan[i + 1] ? plan[i + 1].s : SLUT;
function tjek(id, s, len, kanal) {
  const p = program(id), ud = [], f = t => ud.push({ fejl: true, t }), a = t => ud.push({ fejl: false, t });
  if (p.udloeber && p.udloeber < isoDag()) f(`Rettigheden udløb ${kortDato(p.udloeber)}`);
  if (p.visn !== null && p.visn <= 0) f('Ingen visninger tilbage');
  if (!p.qc) f('Teknisk kontrol mangler');
  if (!p.tekst) a('Undertekster mangler');
  if (kanal === 'pjat' && p.alder > 0) f(`Aldersgrænse ${p.alder} på børnekanal`);
  else if (p.alder >= 15 && s < 1260) f(`Aldersgrænse ${p.alder} før kl. 21`);
  else if (p.alder >= 11 && s < 1140) a(`Aldersgrænse ${p.alder} før kl. 19`);
  if (!p.flex && len < p.min) f(`Programmet er ${p.min - len} min. for langt`);
  if (!p.flex && len > p.min + 10) a(`${len - p.min} min. uden program`);
  return ud;
}
const konflikter = () => D.kanaler.filter(k => k.type !== 'lokal').flatMap(k => S.planer[k.id].map((x, i) => ({ kanal: k.id, i, ...x, tjek: tjek(x.id, x.s, slutTid(S.planer[k.id], i) - x.s, k.id) }))).filter(x => x.tjek.length);
function paaSkaerm(kanal, t = S.t) {
  const plan = S.mastPlan[kanal], m = sendeminut(t);
  let i = plan.length - 1; while (i > 0 && plan[i].s > m) i--;
  const x = plan[i], k = KAN[kanal], slut = slutTid(plan, i);
  const ud = { p: program(x.id), s: x.s, slut, naeste: plan[i + 1] ? program(plan[i + 1].id) : null, tilstand: 'normal' };
  if (S.beredskab?.aktiv && (k.type !== 'lokal' || S.beredskab.regioner.includes(k.region))) ud.tilstand = 'varsling';
  else if (S.nede.masten !== undefined) ud.tilstand = 'reserve';
  else if (S.reserve[kanal]) ud.tilstand = 'reserve';
  else if (S.reserveAuto[kanal] === x.s) ud.tilstand = 'reserve';
  else if (k.region === 'dogger' && !lavvande(t)) ud.tilstand = 'hoejvande';
  return ud;
}
function seere(kanal, t = S.t) {
  const k = KAN[kanal], m = sendeminut(t), h = m / 60;
  const tv = 0.08 + 0.95 * Math.exp(-((h - 20.2) ** 2) / 7) + 0.12 * Math.exp(-((h - 7.5) ** 2) / 2), ra = 0.12 + 0.8 * Math.exp(-((h - 8) ** 2) / 5) + 0.45 * Math.exp(-((h - 16.3) ** 2) / 5);
  const st = { et: 900, nu: 210, lup: 120, pjat: 90, ord: 190, stroem: 420, puls: 110, klang: 70 }[kanal] ?? REG[k.region].indb / 14000;
  const x = paaSkaerm(kanal, t), hit = { kvart: 1.5, vejrforliget: 1.6, kartoffeldysten: 1.3, slusen: 1.25, pjatsover: .05, kartoffel: .6 }[x.p.id] ?? 1;
  const boern = kanal === 'pjat' ? (h < 20 ? 1.4 : .05) : 1;
  const uro = 1 + 0.05 * Math.sin(t * 0.7 + kanal.length * 3);
  return Math.round(st * (k.type === 'tv' ? tv : ra) * hit * boern * uro * (x.tilstand === 'hoejvande' ? 0 : x.tilstand === 'reserve' ? .7 : x.tilstand === 'varsling' ? 1.6 : 1));
}
const partistoette = pakke => D.partier.map(p => { const v = Object.values(pakke).reduce((a, x) => a + p.vil[x], 0); return { ...p, v, ja: v > 0 }; });
const vejrafvigelse = pakke => Object.entries(pakke).filter(([r, v]) => D.maaltVejr[r] !== v).length;
const forfatter = h => ROL[h.forfatter];

// --- Modtagere: hvad systemerne gør, når en hændelse når frem ------------------------
const nyKlage = x => { S.klager.unshift({ id: 'k' + ++S.nr, status: 'ny', modt: S.t, type: 'Klage', til: 'publikum', ...x }); S.klager.length = Math.min(S.klager.length, 40); };
paa('tip.verificeret.v1', 'pulten', d => {
  if (S.historier.some(h => h.tip === d.tip)) return;
  S.historier.unshift({ id: 'h' + ++S.nr, tip: d.tip, titel: d.titel, region: d.region, sektion: 'Samfund', status: 'ide', forfatter: 'journalist', sek: 90, manchet: d.manchet, tekst: '' });
});
paa('historie.godkendt.v1', 'forsiden', d => { S.klarTilForside ??= []; if (!S.klarTilForside.includes(d.historie) && !S.forside.includes(d.historie)) S.klarTilForside.unshift(d.historie); });
paa('historie.udgivet.v1', 'pulten', d => { const h = S.historier.find(x => x.id === d.historie); if (h) h.status = 'udgivet'; });
paa('historie.udgivet.v1', 'postkassen', d => { const h = S.historier.find(x => x.id === d.historie); if (h) nyKlage({ emne: `Om "${h.titel}"`, fra: 'Læser, ' + REG[h.region].by, type: S.nr % 3 ? 'Klage' : 'Ros', tekst: S.nr % 3 ? 'Jeg har kun læst overskriften, men den gjorde mig ked af det.' : 'Endelig nogen, der tager det alvorligt.', til: 'nyheder' }); });
paa('push.sendt.v1', 'postkassen', d => nyKlage({ emne: 'Min telefon sagde ding', fra: 'Bruger af DPS Nyt', tekst: `Jeg sad til koncert, da I sendte "${d.titel}". Det var i den stille del.`, til: 'publikum' }));
paa('vejr.vedtaget.v1', 'forsiden', d => { S.forsideVejr = d.pakke; });
paa('vejr.vedtaget.v1', 'postkassen', d => { if (d.afvigelse > 2) nyKlage({ emne: 'Det regner på vejrforliget', fra: 'Borger uden paraply', tekst: `Jeg klædte mig efter det vedtagne vejr. Det afviger fra virkeligheden i ${d.afvigelse} af 7 regioner.`, til: 'nyheder' }); });
paa('rettighed.aendret.v1', 'tavlen', d => S.tavleBesked.unshift({ t: S.t, tekst: `Hjemmel: ny aftale for ${PROG[d.program].titel}` }));
paa('rettighed.aendret.v1', 'husholdningen', d => S.fakturaer.unshift({ id: 'f' + ++S.nr, fra: 'Rettighedshaver', tekst: `${PROG[d.program].titel}: ${d.aendring}`, beloeb: d.pris, direktorat: 'indhold', status: 'ny' }));
paa('medie.klar.v1', 'magasinet', d => saetProg(d.program, { qc: true, tekst: true }));
paa('medie.klar.v1', 'tavlen', d => S.tavleBesked.unshift({ t: S.t, tekst: `Værkstedet: ${PROG[d.program].titel} er klar til planlægning` }));
paa('plan.aendret.v1', 'masten', d => { S.mastPlan[d.kanal] = kopi(d.plan); delete S.reserveAuto[d.kanal]; });
paa('udsendelse.startet.v1', 'hjemmel', d => { const p = program(d.program); if (p.visn > 0) saetProg(d.program, { visn: p.visn - 1 }); });
paa('udsendelse.afbrudt.v1', 'vagttaarnet', d => sag(`${KAN[d.kanal].navn}: ${d.grund}`, 'masten'));
paa('udsendelse.afbrudt.v1', 'postkassen', d => nyKlage({ emne: 'Mere kartoffel, tak', fra: 'Seer, Ballen', type: 'Ros', tekst: `Pausekartoflen på ${KAN[d.kanal].navn} var aftenens bedste indslag. Lyset var smukt.`, til: 'produktion' }));
paa('musik.indberettet.v1', 'husholdningen', d => S.fakturaer.unshift({ id: 'f' + ++S.nr, fra: 'Tonekassen', tekst: `Vederlag for ${d.antal} afspilninger`, beloeb: d.antal * 340, direktorat: 'lyd', status: 'ny' }));
paa('beredskab.aktiveret.v1', 'masten', d => { S.beredskab && (S.beredskab.aktiv = true); });
paa('beredskab.afblaest.v1', 'masten', () => { S.beredskab = null; });
paa('beredskab.aktiveret.v1', 'forsiden', d => { S.forsideBanner = d; });
paa('beredskab.afblaest.v1', 'forsiden', () => { S.forsideBanner = null; });
paa('beredskab.aktiveret.v1', 'vagttaarnet', d => sag('Beredskabsmeddelelse: ' + d.titel, 'sirenen'));
paa('beredskab.afblaest.v1', 'vagttaarnet', () => S.sager.filter(x => x.system === 'sirenen' && !x.lukket).forEach(x => { x.lukket = S.t; x.aarsag = 'Afblæst'; }));

// --- Ét simuleret minut ------------------------------------------------------------
function minut() {
  S.t++;
  const m = sendeminut();
  if (S.nede.masten === undefined) for (const k of D.kanaler) {
    const plan = S.mastPlan[k.id], i = plan.findIndex(x => x.s === m);
    if (i < 0) continue;
    delete S.reserveAuto[k.id];
    if (k.type === 'lokal') continue;
    const x = plan[i], p = program(x.id), stop = tjek(x.id, x.s, slutTid(plan, i) - x.s, k.id).find(y => /Rettighed|visninger|kontrol/.test(y.t));
    if (stop) { S.reserveAuto[k.id] = x.s; udsend('udsendelse.afbrudt.v1', { kanal: k.id, program: x.id, grund: stop.t }, `${k.navn} viser Pausekartoflen. ${stop.t}`); }
    else udsend('udsendelse.startet.v1', { kanal: k.id, program: x.id }, `${p.titel} er gået i luften på ${k.navn}`);
  }
  if (S.t % 17 === 0 && S.tip.filter(x => x.status === 'ny').length < 6 && S.nede.kilden === undefined) { const x = D.start.tip[S.tipNaeste++ % D.start.tip.length]; S.tip.unshift({ ...kopi(x), id: 't' + ++S.nr, status: 'ny', set: {}, modt: S.t }); S.tip.length = Math.min(S.tip.length, 20); }
  if (S.t % 26 === 0 && S.nede.postkassen === undefined) nyKlage(kopi(D.start.klagepulje[S.klageNaeste++ % D.start.klagepulje.length]));
  if (S.t % 4 === 0) S.spillet += 2;
  for (const j of Object.values(S.jobs)) if (j.koerer) { j.pct = Math.min(100, j.pct + 12); if (j.pct === 100) { j.koerer = false; j.trin = j.naeste; } }
  if (S.t % 97 === 0) S.holger = S.holger > 1 ? S.holger - 1 : 2;
}

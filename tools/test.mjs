// Enhedstests for DPS-simulatoren. Kører direkte i Node uden eksterne afhængigheder.
// Brug: node --test tools/test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexHtml = readFileSync(resolve(rod, 'simulator/index.html'), 'utf8');
const alleScripts = [...indexHtml.matchAll(/<script src="([^"]+)">/g)].map(
  m => 'simulator/' + m[1]
);

// Tid og klokker er selvstændige filer uden 3D og kan prøves alene
function lavKlokker(lokaltid = Date.UTC(2026, 11, 31, 22, 59)) {
  const w = {};
  const s = vm.createContext({
    window: w,
    performance: { now: () => 5000 },
    Date: class extends Date {
      static now = () => lokaltid;
    },
    Intl,
    location: { protocol: 'file:', pathname: '/' },
    setTimeout,
  });
  for (const f of ['tid', 'melodi'])
    vm.runInContext(readFileSync(resolve(rod, `simulator/js/klokker/${f}.js`), 'utf8'), s);
  return w.KL;
}
describe('Rådhusklokker', () => {
  it('regner om mellem internettid og dansk tid, også ved sommertid', () => {
    const { Tid } = lavKlokker();
    assert.equal(Tid.fraDansk(2027, 1, 1), Date.UTC(2026, 11, 31, 23));
    assert.equal(Tid.fraDansk(2027, 7, 1, 12), Date.UTC(2027, 6, 1, 10));
    assert.equal(Tid.dansk(Date.UTC(2027, 2, 28, 0, 59, 59)).time, 1);
    assert.equal(Tid.dansk(Date.UTC(2027, 2, 28, 1)).time, 3);
  });
  it('finder tiden med en kilde, der kun svarer i hele sekunder', () => {
    const { Tid } = lavKlokker(),
      rigtig = 1e12 + 437; // forskellen mellem kildens tid og stopuret
    const svar = Array.from({ length: 12 }, (_, i) => {
      const t0 = i * 1083,
        t1 = t0 + 40;
      return Tid.interval(Math.floor((t0 + 20 + rigtig) / 1000) * 1000, 1000, t0, t1);
    });
    const r = Tid.snit(svar);
    assert.ok(r.lo <= rigtig && rigtig <= r.hi);
    assert.ok(r.hi - r.lo < 200, `usikkerhed ${r.hi - r.lo}`);
  });
  it('stoler på de kilder, der er enige', () => {
    const { Tid } = lavKlokker();
    const r = Tid.enighed([
      { lo: 100, hi: 120 },
      { lo: 110, hi: 900 },
      { lo: 5000, hi: 5010 },
    ]);
    assert.deepEqual([r.lo, r.hi, r.antal], [110, 120, 2]);
  });
  it('slår 16, 12 og 26 slag ved midnat med Laubs og Lange-Müllers noder', () => {
    const { Tid, Melodi } = lavKlokker(),
      nat = Tid.fraDansk(2027, 1, 1),
      k = Melodi.kvarter(nat, undefined, 'foerste'),
      forslag = k.slag.filter(s => s.k !== 'T' && !s.sang),
      sang = k.slag.filter(s => s.sang);
    assert.equal(Melodi.STANDARD.efterproevet, true);
    assert.equal(forslag.length, 16);
    assert.equal(forslag.map(s => s.k).join(' '), 'E A H G E G A H H A G A A H G E');
    assert.equal(k.slag.filter(s => s.k === 'T').length, 12);
    assert.equal(sang.length, 26);
    assert.equal(
      sang.map(s => s.k).join(' '),
      'H A H G A H E H H A G A H G A H E A G E A G A H G E'
    );
    assert.equal(k.slag[0].epoke, nat);
    assert.ok(k.slag.every((s, i) => !i || s.epoke > k.slag[i - 1].epoke));
  });
  it('kan lægge det første timeslag på timen', () => {
    const { Tid, Melodi } = lavKlokker(),
      nat = Tid.fraDansk(2027, 1, 1),
      k = Melodi.kvarter(nat, undefined, 'timeslag');
    assert.equal(k.slag.find(s => s.k === 'T').epoke, nat);
    assert.ok(k.start < nat);
  });
  it('spiller kun vægtersangen kl. 12, 18 og 24 og har rigtige kvarterslag', () => {
    const { Melodi } = lavKlokker();
    for (let t = 0; t < 24; t++)
      assert.equal(
        Melodi.slagplan(t, 0).slag.some(s => s.sang),
        [0, 12, 18].includes(t),
        `kl. ${t}`
      );
    assert.equal(
      Melodi.slagplan(15, 15)
        .slag.map(s => s.k)
        .join(' '),
      'H A G E'
    );
    assert.equal(
      Melodi.slagplan(15, 30)
        .slag.map(s => s.k)
        .join(' '),
      'E A H G E G A H'
    );
    assert.equal(
      Melodi.slagplan(15, 45)
        .slag.map(s => s.k)
        .join(' '),
      'E G A H H A G A A H G E'
    );
    assert.equal(Melodi.gyldig('H A G E - |'), true);
    assert.equal(Melodi.gyldig('C D'), false);
  });
});

function lavElement(id = '', tagName = 'DIV') {
  const attrs = new Map();
  const data = {};
  return {
    id,
    tagName,
    _html: '',
    _writes: 0,
    hidden: false,
    className: '',
    value: '',
    scrollLeft: 0,
    scrollTop: 0,
    clientHeight: 900,
    scrollHeight: 900,
    clientWidth: 1000,
    scrollWidth: 1000,
    dataset: data,
    get attributes() {
      return [...attrs.entries()].map(([name, value]) => ({ name, value }));
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
      if (k.startsWith('data-')) data[k.slice(5)] = String(v);
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    hasAttribute(k) {
      return attrs.has(k);
    },
    set innerHTML(v) {
      this._html = v;
      this._writes++;
    },
    get innerHTML() {
      return this._html;
    },
    contains() {
      return false;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getBoundingClientRect() {
      return { top: 0, left: 0 };
    },
    addEventListener() {},
    focus() {},
    classList: {
      toggle() {},
      remove() {},
      contains() {
        return false;
      },
    },
    matches() {
      return false;
    },
  };
}

function indlaesSimulator({ omvendtSystemer = false } = {}) {
  const els = Object.fromEntries(
    ['top', 'ur', 'fart', 'rolle', 'menu', 'side', 'scen', 'labnote', 'main', 'besked'].map(id => [
      id,
      lavElement(id),
    ])
  );
  const logoEl = lavElement('logo');
  const storage = new Map();
  const sandbox = {
    console,
    assert,
    CSS: { escape: s => String(s).replace(/["\\]/g, '\\$&') },
    localStorage: {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: k => storage.delete(k),
    },
    location: { hash: '#overblik' },
    document: {
      activeElement: null,
      hidden: false,
      title: '',
      body: lavElement('body', 'BODY'),
      head: { append() {} },
      getElementById: id => els[id] || null,
      querySelector: sel => (sel === '#top .logo' ? logoEl : null),
      querySelectorAll: () => [],
      addEventListener() {},
      createElement: tag => lavElement('', (tag || 'div').toUpperCase()),
    },
    addEventListener() {},
    scrollTo() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  const kerne = alleScripts.filter(s => !s.includes('/systemer/') && !s.endsWith('/app.js'));
  const systemer = alleScripts.filter(s => s.includes('/systemer/'));
  const app = alleScripts.filter(s => s.endsWith('/app.js'));
  const rækkefølge = [...kerne, ...(omvendtSystemer ? [...systemer].reverse() : systemer), ...app];

  for (const s of rækkefølge) {
    vm.runInContext(readFileSync(resolve(rod, s), 'utf8'), sandbox, { filename: s });
  }
  return {
    els,
    logoEl,
    kør: kode => vm.runInContext(kode, sandbox),
  };
}

describe('Modulgrænser og opstart', () => {
  it('indlæser systemer i normal rækkefølge og opretter alle views', () => {
    const { kør, logoEl } = indlaesSimulator();
    kør(`
      assert.equal(NOEGLE, 'dps-simulator-v6');
      assert.equal(S.v, 6);
      for (const s of D.systemer.filter(x => x.sim)) {
        assert.equal(typeof VIEW[s.id], 'function', 'Mangler VIEW for ' + s.id);
      }
      for (const p of ['forside', 'nyheder', 'artikel', 'se', 'program', 'guide', 'lyt', 'blog', 'pjat', 'halvstor']) {
        assert.equal(typeof SIDE[p], 'function', 'Mangler SIDE for ' + p);
      }
      assert(SCENER.pjatoe && SCENER.boernenyt, 'Børnescener skal være registreret');
      assert(SCENER.krocket && SCENER.globus, 'Sports- og udlandsscener skal være registreret');
    `);
    assert(logoEl.innerHTML.includes('logosvg'), 'Top-logoet skal monteres af app.js');
  });

  it('tåler omvendt indlæsningsrækkefølge af systemer/*.js uden fejl', () => {
    const { kør } = indlaesSimulator({ omvendtSystemer: true });
    kør(`
      assert.equal(typeof VIEW.vaerkstedet, 'function');
      assert.equal(typeof SIDE.pjat, 'function');
      assert.equal(typeof SIDE.forside, 'function');
      assert(VIEW.vaerkstedet().includes('Klargøring'));
      S.ui.vaerk = 'trans';
      assert(VIEW.vaerkstedet().includes('Køen lige nu'));
    `);
  });
});

describe('Motor, Rørposten og beredskab', () => {
  it('lægger hændelser i kø, når Rørposten er nede, og leverer ved genopretning', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      saetDrift('roerposten', true);
      S.planer.et[0].id = 'mosen';
      udsend('plan.aendret.v1', { kanal: 'et', plan: kopi(S.planer.et) }, 'Test');
      assert.notEqual(JSON.stringify(S.planer.et), JSON.stringify(S.mastPlan.et));
      assert((S.koe.roerposten || []).length > 0);
      saetDrift('roerposten', false);
      assert.equal(JSON.stringify(S.planer.et), JSON.stringify(S.mastPlan.et));
      assert.equal(S.koe.roerposten, undefined);
    `);
  });

  it('leverer beredskabsvarsler ad egen linje, selv om Rørposten er nede', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      saetDrift('roerposten', true);
      GOER.opretVarsel();
      assert.equal(S.beredskab, null, 'Journalisten må ikke oprette varsler');
      S.rolle = 'vagt';
      GOER.opretVarsel();
      GOER.frigiv();
      assert(!S.beredskab.aktiv, 'Samme person må ikke frigive');
      S.rolle = 'publikum';
      GOER.frigiv();
      assert(!S.beredskab.aktiv, 'Publikumskontakt må ikke frigive');
      S.rolle = 'redaktoer';
      GOER.frigiv();
      assert(D.kanaler.every(k => paaSkaerm(k.id).tilstand === 'varsling'));
      assert(!!S.forsideBanner && !!S.bavnVarsel);
      S.rolle = 'vagt';
      GOER.afblaes();
      assert.equal(S.beredskab, null);
      assert.equal(S.forsideBanner, null);
      assert.equal(S.bavnVarsel, null);
    `);
  });

  it('varsler ad Bavnen og web, når Masten er nede, og kan afblæses igen', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      saetDrift('masten', true);
      S.rolle = 'vagt';
      GOER.opretVarsel();
      S.rolle = 'redaktoer';
      GOER.frigiv();
      assert(VIEW.bavnen().includes('Sendes nu'));
      assert(!!S.forsideBanner);
      assert.equal(paaSkaerm('et').tilstand, 'reserve');
      assert(VIEW.sirenen().includes('Når ikke frem'));
      S.rolle = 'vagt';
      GOER.afblaes();
      assert(!S.beredskab && !S.forsideBanner && !S.bavnVarsel);
      saetDrift('masten', false);
      assert.equal(paaSkaerm('et').tilstand, 'normal');
    `);
  });

  it('viser ikke et varsel på en kanal uden signal', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      S.rolle = 'vagt';
      GOER.opretVarsel();
      S.rolle = 'redaktoer';
      GOER.frigiv();
      S.kaede.fejl = { conta: true, contb: true };
      assert.equal(paaSkaerm('et').tilstand, 'reserve');
    `);
  });

  it('lader vagthavende bruge sendezonen, når Portvagten er nede', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      saetDrift('portvagten', true);
      S.rolle = 'vagt';
      GOER.reserve({ id: 'et' });
      assert.equal(S.reserve.et, true);
      GOER.noedstart({ id: 'n5' });
      assert.equal(S.noed.id, 'n5');
      S.rolle = 'redaktoer';
      GOER.laas();
      assert.equal(S.koerelaast, false, 'Arbejdszonen er stadig låst');
    `);
  });

  it('tæller kun det som sendt, der har været i luften', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      S.kaede.fejl = { conta: true, contb: true };
      const visn = program('fjeldpolitiet').visn;
      for (let i = 0; i < 360; i++) minut();
      assert(!S.log.some(h => h.type === 'udsendelse.startet.v1'));
      assert.equal(S.od.length, 0);
      assert.equal(program('fjeldpolitiet').visn, visn);
      S.kaede.fejl = {};
      minut();
      assert(S.log.some(h => h.type === 'udsendelse.startet.v1' && h.tekst.includes('senere')));

      // Et kort udfald midt i Kvart i Syv giver ingen automatisk on demand
      S = frisk();
      for (let i = 0; i < 60; i++) minut();
      saetDrift('masten', true);
      minut();
      saetDrift('masten', false);
      for (let i = 0; i < 60; i++) minut();
      const slut = S.log.find(h => h.type === 'udsendelse.sluttet.v1' && h.data.program === 'kvart');
      assert.equal(slut.data.helt, false);
      assert(!S.od.some(o => o.prog === 'kvart'));
    `);
  });

  it('lader en gentaget hændelse virke én gang', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      const n = S.fakturaer.length;
      udsend('rettighed.aendret.v1', { program: 'gartenhaus', aendring: 'Prøve', pris: 1 }, 'Prøve');
      lever(S.log[0], 'husholdningen');
      assert.equal(S.fakturaer.length, n + 1);
    `);
  });

  it('kræver to par øjne til rettelser og en åben køreplan til nye indslag', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      const h = historie('h3');
      h.status = 'udgivet';
      const [f, ny] = kerne(h).rettelse, foer = deling(h.id).fakta[f];
      document.getElementById = (g => id => id === 'fk-' + f ? { value: ny } : g(id))(document.getElementById);
      S.rolle = 'journalist';
      GOER.ret({ id: h.id, f });
      assert.equal(deling(h.id).fakta[f], foer);
      GOER.godkendRet({ id: h.id });
      assert.equal(deling(h.id).fakta[f], foer);
      S.rolle = 'redaktoer';
      GOER.godkendRet({ id: h.id });
      assert.equal(deling(h.id).fakta[f], ny);
      assert.equal(deling(h.id).forslag, undefined);

      S.koereplan = S.koereplan.filter(x => x.h !== h.id);
      S.koerelaast = true;
      const n = S.koereplan.length;
      lavUdgave(h.id, 'tv');
      assert(udgivUdgave(h.id, 'tv').includes('låst'));
      assert.equal(S.koereplan.length, n);
    `);
  });

  it('håndterer linjeskift i manchet for børneudgaver uden crash', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      const h = historie('h2');
      h.manchet = 'Første linje\\nAnden linje';
      h.status = 'godkendt';
      lavUdgave('h2', 'boern');
      udgivUdgave('h2', 'boern');
      const b = boerneudgave('h2');
      assert.equal(b.hvad, 'Første linje\\nAnden linje');
      assert(b.hvorfor.includes('Hovedstaden'));
      assert(boernenyt().some(x => x.historie === 'h2'));
    `);
  });

  it('kører tre simulerede døgn uden fejl og holder tilstanden kompakt', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      for (let i = 0; i < 4320; i++) minut();
      assert.equal(S.t, 4320);
      assert(JSON.stringify(S).length < 500000);
    `);
  });
});

describe('Regnemodeller: sendekæde, continuity, CDN, transkodning, Bavnen og Laboratoriet', () => {
  it('beregner sendekæde med og uden krydsforbindelser korrekt', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      S.kaede.fejl = { conta: true, kodb: true };
      S.kaede.kryds = true;
      assert.equal(kaedeOk(), true);
      S.kaede.kryds = false;
      assert.equal(kaedeOk(), false);
      S.kaede.kryds = true;
      S.kaede.fejl.contb = true;
      assert.equal(kaedeOk(), false);
      assert.equal(paaSkaerm('et').tilstand, 'reserve');
    `);
  });

  it('fylder continuity-hullet på sekundet og melder forsinkelse ved negativt hul', () => {
    const { kør } = indlaesSimulator();
    kør(`
      for (const o of [-60, 0, 30, 55, 90, 140, 150]) {
        const h = 150 - o, r = overgang(h);
        assert.equal(r.ud.reduce((a, x) => a + x[1], 0), h);
      }
      assert.equal(overgang(-20).sent, 20);
    `);
  });

  it('beregner LoRa-lufttid, CDN og prioriteret transkoderkø', () => {
    const { kør } = indlaesSimulator();
    kør(`
      assert(Math.abs(lufttid(12, 37) - 1.974) < 0.01);
      assert(Math.abs(lufttid(10, 57) - 0.657) < 0.01);

      S = frisk();
      S.cdn.seere = 1400000;
      const a = cdnRegn();
      S.cdn.fejl.a = true;
      const b = cdnRegn();
      S.cdn.skaerm = false;
      const c = cdnRegn();
      assert(b.kap < a.kap && b.mbit <= a.mbit && c.op > b.op * 30);

      const p = transRegn();
      S.trans.koe = 'faelles';
      const f = transRegn();
      assert(p.jobs.filter(j => j.ok).length > f.jobs.filter(j => j.ok).length);
    `);
  });

  it('viser forskelle i Laboratoriet på tværs af arkitekturvalg', () => {
    const { kør } = indlaesSimulator();
    kør(`
      const m = koerAften(MAAL);
      const kopiM = koerAften({ ...MAAL, indhold: 'kopi' });
      const dirM = koerAften({ ...MAAL, integration: 'direkte' });
      const adskM = koerAften({ ...MAAL, plan: 'adskilt' });
      const manM = koerAften({ ...MAAL, ondemand: 'manuel' });

      assert.equal(m.forkerte, 0);
      assert.equal(m.tabt, 0);
      assert.equal(m.guide, 0);
      assert(kopiM.forkerte > 0 && kopiM.arbejde > m.arbejde);
      // Hvert alternativ skal kunne vinde på noget. Ellers prøver Laboratoriet ikke noget af.
      assert(kopiM.mangler < m.mangler && kopiM.ramt < m.ramt);
      assert(dirM.forsinket < m.forsinket);
      assert(adskM.laast < m.laast);
      assert(manM.klipfejl < m.klipfejl);
      assert(dirM.tabt > 0);
      assert(adskM.guide > 0);
      assert(manM.ondemand > m.ondemand && manM.klip < m.klip);
    `);
  });
});

describe('Beslutninger', () => {
  it('har de samme målinger i beslutningerne som i Laboratoriet', () => {
    const { kør } = indlaesSimulator();
    const m = kør(`
      [{}, { indhold: 'kopi' }, { integration: 'direkte' }, { integration: 'batch' }, { ondemand: 'manuel' }, { plan: 'adskilt' }]
        .map(v => koerAften({ ...MAAL, ...v }))
    `);
    const tekst = readFileSync(resolve(rod, 'arkitektur/beslutninger.md'), 'utf8');
    const række = navn =>
      tekst
        .split('\n')
        .find(l => l.startsWith(`| ${navn} |`))
        ?.split('|')
        .slice(2, -1)
        .map(Number);
    for (const [navn, k] of [
      ['Arbejde, minutter', 'arbejde'],
      ['Udgaver med forkert oplysning', 'forkerte'],
      ['Udgaver trukket tilbage', 'mangler'],
      ['Udgaver ramt af én tastefejl', 'ramt'],
      ['Tabte hændelser', 'tabt'],
      ['Kvart i Syv on demand, minutter', 'ondemand'],
      ['Sen ændring når Masten, minutter', 'forsinket'],
      ['Klip fra Kvart i Syv', 'klip'],
      ['Forkert klippede indslag', 'klipfejl'],
      ['Forkerte tider i guiden', 'guide'],
      ['Planer, der ikke kan ændres', 'laast'],
    ])
      assert.deepEqual(
        række(navn),
        Array.from(m, x => x[k]),
        navn
      );
  });
});

describe('UI, tilgængelighed og Markdown-parser', () => {
  it('skjuler kanalmærke på Pausekartoflen og viser varsling på Øen Pjat', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      S.reserve.et = true;
      assert(!flise(KAN.et).includes('kmark bug'));
      delete S.reserve.et;
      assert(flise(KAN.et).includes('kmark bug'));

      S.forsideBanner = { titel: 'Stormflod', tekst: 'Søg væk fra kysten.' };
      assert(SIDE.pjat().includes('class="banner"'));
      S.ui.pjfig = 'knold';
      assert(SIDE.pjat().includes('class="banner"'));
      S.ui.pjfig = '';
      S.ui.pjnat = true;
      assert(SIDE.pjat().includes('class="banner"'));
    `);
  });

  it('viser korrekte scenarieknapper og cacher uændret menu/banner', () => {
    const { kør, els } = indlaesSimulator();
    kør(`
      S = frisk();
      GOER.scenarie({ id: 'boern' });
      location.hash = '#pulten';
      markér('udgave');
      markér('udgivet:boern');
      tegnTop();
      assert(document.getElementById('scen').innerHTML.includes('Gå til Web og apps'));

      GOER.scenarie({ id: 'air' });
      location.hash = '#overblik';
      tegnTop();
      assert(document.getElementById('scen').innerHTML.includes('Gå til Designmanual'));
    `);
    const mFoer = els.menu._writes;
    const sFoer = els.scen._writes;
    kør('minut(); tegn();');
    assert.equal(els.menu._writes, mFoer);
    assert.equal(els.scen._writes, sFoer);
  });

  it('renderer alle Markdown-dokumenter fejlfrit og sikrer mod uafsluttede kodeblokke', () => {
    const { kør } = indlaesSimulator();
    kør(`
      assert(Object.keys(D.docs).length >= 61);
      for (const [f, t] of Object.entries(D.docs)) {
        const out = md(t, f);
        assert(!/undefined|NaN|\\[object/.test(out), f + ' gav brudt output');
      }
      const uafsluttet = md('\`\`\`js\\nconst x = 1;', 'wiki/README.md');
      assert(uafsluttet.includes('<pre><code>const x = 1;</code></pre>'));
      const link = md('[Test](https://example.com/?a=1&b=2)', 'wiki/README.md');
      assert(link.includes('href="https://example.com/?a=1&amp;b=2"'));
      assert(!link.includes('&amp;amp;'));
    `);
  });
});

describe('Ugeplan, sport og tidevandskrocket', () => {
  it('indeholder alle syv ugedage med varierede programmer og sport', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      assert.equal(D.ugedage.length, 7);
      for (const d of D.ugedage) {
        assert(S.ugePlan[d.id] && S.mastUge[d.id] && S.webUge[d.id], 'Mangler ugeplan for ' + d.id);
      }
      assert.equal(sendedag(0), 'tor');
      assert(S.ugePlan.man.et.some(x => x.id === 'fodboldmag'));
      assert(S.ugePlan.ons.nu.some(x => x.id === 'rigsdagen'));
      assert(S.ugePlan.tor.et.some(x => x.id === 'vejrforliget'));
      assert(S.ugePlan.loer.et.some(x => x.id === 'tidevandskrocket'));
      assert(S.ugePlan.loer.et.some(x => x.id === 'haandbold'));
      assert(S.ugePlan.soen.et.some(x => x.id === 'soendagssport'));
    `);
  });

  it('skifter automatisk sendeplan ved sendedagsskift kl. 06.00', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      assert.equal(sendedag(), 'tor');
      assert.strictEqual(S.planer, S.ugePlan.tor);
      // Torsdag 17:55 -> fredag 06:00 er 725 minutter
      for (let i = 0; i < 725; i++) minut();
      assert.equal(sendedag(), 'fre');
      assert.strictEqual(S.planer, S.ugePlan.fre);
      assert.strictEqual(S.mastPlan, S.mastUge.fre);
      assert.strictEqual(S.webPlan, S.webUge.fre);
      // Frem til lørdag kl. 14:40 (+1440 min til lørdag 06:00 + 520 min til 14:40)
      for (let i = 0; i < 1960; i++) minut();
      assert.equal(sendedag(), 'loer');
      assert.equal(paaSkaerm('et').p.id, 'tidevandskrocket');
    `);
  });

  it('lægger fremtidige sports-events ind i den rigtige ugedags plan', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      S.rolle = 'planlaegger';
      const e = S.events.krocket;
      e.res = { billede: 'ob2', signal: 'sat', kontrol: 'paastedet' };
      e.strategi = 'anker';
      assert.equal(eventtjek(EVENT.krocket).length, 0);
      GOER.godkendEvent({ id: 'krocket' });
      assert.equal(S.events.krocket.status, 'godkendt');
      assert(S.ugePlan.soen.et.some(x => x.id === 'tidevandskrocket' && x.s === 840));
      assert(S.mastUge.soen.et.some(x => x.id === 'tidevandskrocket' && x.s === 840));
      assert(S.webUge.soen.et.some(x => x.id === 'tidevandskrocket' && x.s === 840));
      assert.equal(S.historier[0].sektion, 'Sport');
    `);
  });

  it('lader overtræk gælde én dag og kan fortryde flytning til DPS Nu', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      const plan = k => JSON.stringify(S.mastPlan[k]), et = plan('et'), nu = plan('nu');
      S.traek.et = { 1160: 15 };
      S.strategi.et = 'flyt';
      assert(!tiderSendt('et'), 'Flytning skal kunne sendes');
      anvendAften('et');
      assert(tiderSendt('et') && S.mastPlan.nu.some(x => x.id === 'vejrforliget'));
      delete S.traek.et;
      assert(!tiderSendt('et'));
      anvendAften('et');
      assert.equal(plan('et'), et);
      assert.equal(plan('nu'), nu);
      assert.equal(JSON.stringify(S.webPlan.nu), nu);
      assert.equal(Object.keys(S.afvig).length, 0);

      S.traek.et = { 1160: 15 };
      S.strategi.et = 'skub';
      anvendAften('et');
      assert.notEqual(plan('et'), et);
      for (let i = 0; i < 725; i++) minut();
      assert.equal(JSON.stringify(S.mastUge.tor.et), et);
      assert.equal(JSON.stringify(S.webUge.tor.et), et);
    `);
  });

  it('lægger et event på den dag, det vises, også efter første døgn', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      assert(naarEvent(EVENT.pokal).startsWith('I aften'));
      for (let i = 0; i < 780; i++) minut();
      assert.equal(sendedag(), 'fre');
      S.rolle = 'planlaegger';
      Object.assign(S.events.pokal, { tv: 'lup', strategi: 'anker', efter: 'klip', res: { billede: 'ob2', signal: 'fiber', kontrol: 'galleri' } });
      assert.equal(JSON.stringify(eventtjek(EVENT.pokal)), '[]');
      GOER.godkendEvent({ id: 'pokal' });
      assert(S.ugePlan.fre.lup.some(x => x.id === 'pokalfinale'));
      assert(!S.ugePlan.tor.lup.some(x => x.id === 'pokalfinale'));
      assert(S.mastPlan.lup.some(x => x.id === 'pokalfinale'));
      for (let i = 0; i < 1440; i++) minut();
      assert(!naarEvent(EVENT.pokal).startsWith('I aften'));
      assert.equal(direkteEvents().length, 0);
    `);
  });

  it('har lavvande under tidevandskrocket og på Dogger halvdelen af tiden', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      let toert = 0;
      for (let t = 0; t < 7450; t++) toert += lavvande(t);
      assert(Math.abs(toert / 7450 - 0.5) < 0.02);
      for (let t = 0; t < 4 * 1440; t++)
        if (S.mastUge[sendedag(t)] && nuPaa(S.mastUge[sendedag(t)].et, sendeminut(t)).id === 'tidevandskrocket')
          assert(lavvande(t), 'Højvande under kampen ' + t);
    `);
  });

  it('viser valgt ugedag i Tavlen og Tv-guiden samt scener for udland og krocket', () => {
    const { kør } = indlaesSimulator();
    kør(`
      S = frisk();
      GOER.vaelgDag({ dag: 'loer' });
      const tavle = VIEW.tavlen();
      assert(tavle.includes('Flodligaen: Tidevandskrocket'));
      assert(tavle.includes('Håndboldlørdag'));

      S.ui.gdag = 'soen';
      const guide = SIDE.guide();
      assert(guide.includes('Tv-guide · Søndag'));
      assert(guide.includes('Søndagssporten'));

      assert.equal(hscene(historie('h8')), 'globus');
      assert.equal(hscene(historie('h9')), 'krocket');
      assert.equal(SMAGFOR.Sport, 'underholdning');
    `);
  });
});

describe('Logoer og bevægelser', () => {
  it('ender i hvile inden for to sekunder og har CSS til hver del', async () => {
    const DE = await import('../data/design.mjs');
    const { varighed, svgfil } = await import('./bevaegelse.mjs');
    const css = readFileSync(resolve(rod, 'simulator/css/bevaegelse.css'), 'utf8');
    const alle = [
      ...Object.entries(DE.maerker),
      ...Object.entries(DE.apps).map(([id, m]) => ['app-' + id, m]),
    ];
    for (const [id, m] of alle) {
      assert(varighed(m.dele) <= 2000, id);
      m.dele.forEach((x, i) => {
        assert(css.includes(`.spil .b-${id}-${i}{`), `${id} ${i} mangler CSS`);
        assert(
          x.k.every(([p]) => p < 100),
          `${id} ${i} slutter ikke i hvile`
        );
      });
    }
    const x = { navn: 'app-se', dele: DE.apps.se.dele, titel: 'DPS Se' };
    assert(!svgfil(x).includes('<style>'));
    assert(svgfil({ ...x, levende: true }).includes('prefers-reduced-motion'));
  });

  it('viser samme mærke stille som i den samlede form', () => {
    const { kør } = indlaesSimulator();
    kør(`
      for (const [id, m] of Object.entries(DE.maerker)) {
        const d = [...kmark(id).matchAll(/ d="([^"]+)"/g)].map(x => x[1]).join('');
        assert(d === m.form, id);
      }
      for (const id of Object.keys(APPS)) assert(applogo(id).includes(DE.apps[id].bund), id);
      for (const k of D.kanaler.filter(x => x.type !== 'lokal'))
        for (const e of DE.elementer) assert(!/undefined/.test(airbillede(k, e.id)), k.id + e.id);
    `);
  });
});

describe('Billeder og nye arkitekturdokumenter', () => {
  it('gengiver Markdown-billeder med relativ sti og billedtekst i dokumentvisningen', () => {
    const { kør } = indlaesSimulator();
    kør(`
      const htmlWiki = md('![Danmark](../simulator/billeder/kort-danmark.jpg)\\n*Kort over landet*', 'wiki/landet.md');
      assert(htmlWiki.includes('<figure class="mdbillede">'));
      assert(htmlWiki.includes('src="billeder/kort-danmark.jpg"'));
      assert(htmlWiki.includes('<figcaption>Kort over landet</figcaption>'));

      const htmlArk = md('![DC Kalk](../simulator/billeder/bygning-moensted-dc-kalk.jpg)', 'arkitektur/arkiv-og-kulturarv.md');
      assert(htmlArk.includes('src="billeder/bygning-moensted-dc-kalk.jpg"'));

      assert(D.docs['arkitektur/domaenemodel.md'], 'Mangler domaenemodel.md');
      assert(D.docs['arkitektur/arkiv-og-kulturarv.md'], 'Mangler arkiv-og-kulturarv.md');
      assert(D.docs['arkitektur/devex-devops-og-cybersikkerhed.md'], 'Mangler devex-devops-og-cybersikkerhed.md');
    `);
  });
});

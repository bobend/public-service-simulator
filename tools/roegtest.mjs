// Røgtest: åbner alle sider og gennemfører alle seks forløb i en rigtig browser.
// Kræver Playwright med Chromium. Brug: node tools/roegtest.mjs [sider|forloeb|alt] [mappe til skærmbilleder]
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..'), side = pathToFileURL(rod + '/simulator/index.html').href, del = process.argv[2] || 'alt', billeder = process.argv[3];
const fejl = [], krav = (ok, t) => { console.log((ok ? 'ok    ' : 'FEJL  ') + t); if (!ok) fejl.push(t); };
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(4000);
p.on('pageerror', e => fejl.push('Scriptfejl: ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load|CORS/.test(m.text()) && fejl.push('Konsol: ' + m.text()));
await p.goto(side);
const gaa = async h => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(40); };
const rolle = r => p.selectOption('#rolle', r);
const klik = (goer, ekstra = '') => p.locator(`#main [data-do="${goer}"]${ekstra}:not([disabled])`).first().click();
const forfra = () => p.evaluate(() => { nulstil(); S.fart = 0; tegn(true); });
await forfra();

// Alle sider på bred, smal og telefonskærm
if (del !== 'forloeb') {
const ruter = await p.evaluate(() => ['overblik', 'wiki', 'arkitektur', 'systemkort', 'flader', ...D.systemer.map(s => s.id), ...Object.keys(DOK)]);
for (const [navn, w] of [['bred', 1440], ['smal', 700], ['telefon', 375]]) {
  await p.setViewportSize({ width: w, height: 900 });
  for (const r of ruter) {
    await gaa(r);
    const s = await p.evaluate(() => ({ bred: document.documentElement.scrollWidth > innerWidth + 1, tekst: main.innerText.length, h1: !!document.querySelector('#main h1'), brudt: /undefined|NaN|\[object/.test(main.innerText) }));
    if (s.bred || s.tekst < 80 || !s.h1 || s.brudt) krav(false, `${navn}/${r}: ${JSON.stringify(s)}`);
    if (billeder && !r.startsWith('d-')) await p.screenshot({ path: `${billeder}/${navn}-${r}.png` });
  }
  krav(true, `${ruter.length} sider åbnet på ${navn} skærm`);
}
await p.setViewportSize({ width: 1440, height: 900 });
for (const f of ['web', 'nyt', 'se', 'lyt', 'pjat']) { await gaa('flader'); await p.click(`[data-navn=flade][data-v=${f}]`); if (billeder) await p.screenshot({ path: `${billeder}/flade-${f}.png`, fullPage: true }); }
}

if (del !== 'sider') {
const forloeb = async (id, fn) => { await forfra(); await gaa('overblik'); await klik('scenarie', `[data-id=${id}]`); await p.waitForTimeout(40); await fn(); krav(/gennemført/.test(await p.innerText('#scen')), 'Forløb: ' + id); };
await forloeb('tip', async () => {
  for (let i = 0; i < 3; i++) await klik('tjekTip'); await klik('godTip'); await gaa('pulten');
  await klik('aaben', ':has-text("kringle")'); await p.fill('#h-tekst', 'Prøvetekst <b>"x"</b>'); await klik('tilGodk'); await klik('godkend');
  krav(await p.evaluate(() => S.historier[0].status === 'godkendelse'), 'Journalisten kan ikke selv godkende');
  await rolle('redaktoer'); await klik('godkend'); await gaa('forsiden'); await klik('udgiv');
  krav(await p.evaluate(() => S.historier[0].status === 'udgivet' && S.klager[0].emne.includes('kringle')), 'Udgivelse når tilbage til Pulten og giver en henvendelse');
  await klik('push'); krav(await p.evaluate(() => S.push.length === 1), 'Push sendt');
});
await forloeb('udloebet', async () => { krav(await p.evaluate(() => konflikter().some(x => x.id === 'gartenhaus')), 'Udløbet serie giver konflikt'); await klik('forlaeng'); await klik('koebVisn'); await gaa('husholdningen'); await klik('betal'); krav(await p.evaluate(() => !konflikter().some(x => x.id === 'gartenhaus')), 'Ny kontrakt fjerner konflikten'); });
await forloeb('saltvand', async () => {
  await klik('job'); await p.evaluate(() => { for (let i = 0; i < 9; i++) minut(); tegn(); }); await klik('lydniveau'); await klik('job'); await p.evaluate(() => { for (let i = 0; i < 9; i++) minut(); tegn(); });
  for (const [i, n] of [[0, 0], [1, 1], [2, 0]]) await p.check(`#u-saltvand-${i}-${n}`); await klik('klarMedie');
  await gaa('tavlen'); await rolle('planlaegger'); await p.evaluate(() => { S.ui.tk = 'et'; S.ui.ti = S.planer.et.findIndex(x => x.s === 1260); tegn(); }); await p.selectOption('#t-skift', 'saltvand'); await klik('skiftProgram');
  krav(await p.evaluate(() => S.mastPlan.et.some(x => x.s === 1260 && x.id === 'saltvand')), 'Ny plan når frem til Masten');
});
await forloeb('nedbrud', async () => {
  await klik('aaben', '[data-v=roerposten]'); await klik('ned'); await rolle('planlaegger'); await gaa('tavlen'); await p.selectOption('#t-skift', 'mosen'); await klik('skiftProgram');
  krav(await p.evaluate(() => JSON.stringify(S.planer) !== JSON.stringify(S.mastPlan)), 'Masten beholder gammel plan under nedbrud');
  await gaa('vagttaarnet'); await klik('op'); krav(await p.evaluate(() => JSON.stringify(S.planer) === JSON.stringify(S.mastPlan) && !S.koe.roerposten), 'Køen leveres efter genopretning');
});
await forloeb('varsel', async () => {
  await p.evaluate(() => { saetDrift('roerposten', true); }); await klik('opretVarsel'); await klik('frigiv'); krav(await p.evaluate(() => !S.beredskab.aktiv), 'Samme person kan ikke frigive');
  await rolle('vagt'); await klik('frigiv'); krav(await p.evaluate(() => D.kanaler.every(k => paaSkaerm(k.id).tilstand === 'varsling')), 'Alle 15 kanaler varsler, selv om Rørposten er nede');
  await gaa('masten'); krav(await p.evaluate(() => !!S.forsideBanner), 'Web og apps varsler også uden Rørposten'); await gaa('sirenen'); await klik('afblaes'); krav(await p.evaluate(() => !S.beredskab), 'Varsling afblæst');
});
await forloeb('vejr', async () => { krav(await p.isDisabled('[data-do=vedtagVejr]'), 'Regn til alle har ikke flertal'); await klik('vejrAlle', '[data-v=let]'); await klik('vedtagVejr'); await rolle('publikum'); await gaa('postkassen'); await klik('besvar'); });

// Tre simulerede døgn uden indgriben, og genindlæsning
await forfra(); const s = await p.evaluate(() => { for (let i = 0; i < 4320; i++) { minut(); if (i % 60 === 0) tegn(); } return { t: S.t, kartoffel: S.log.concat().length, tilstande: [...new Set(D.kanaler.map(k => paaSkaerm(k.id).tilstand))], lang: JSON.stringify(S).length }; });
krav(s.t === 4320 && s.lang < 500000, `Tre døgn simuleret, tilstand fylder ${Math.round(s.lang / 1000)} kB`);
await p.waitForTimeout(500); await p.reload(); krav(await p.evaluate(() => S.t >= 4320), 'Tilstand overlever genindlæsning');
}
await b.close();
if (fejl.length) { console.error('\n' + fejl.join('\n')); process.exit(1); } console.log('\nAlt i orden.');

// Røgtest: åbner alle sider og gennemfører alle 16 forløb i en rigtig browser.
// Kræver Playwright med Chromium. Brug: node tools/roegtest.mjs [sider|forloeb|alt] [mappe til skærmbilleder]
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const rod = resolve(dirname(fileURLToPath(import.meta.url)), '..'),
  side = pathToFileURL(rod + '/simulator/index.html').href,
  del = process.argv[2] || 'alt',
  billeder = process.argv[3];
const fejl = [],
  krav = (ok, t) => {
    console.log((ok ? 'ok    ' : 'FEJL  ') + t);
    if (!ok) fejl.push(t);
  };
const b = await chromium.launch(),
  p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(4000);
p.on('pageerror', e => fejl.push('Scriptfejl: ' + e.message));
p.on(
  'console',
  m =>
    m.type() === 'error' &&
    !/ERR_|Failed to load|CORS|GL Driver/.test(m.text()) &&
    fejl.push('Konsol: ' + m.text())
);
await p.goto(side);
const gaa = async h => {
  await p.evaluate(x => {
    location.hash = x;
  }, h);
  await p.waitForTimeout(40);
};
const rolle = r => p.selectOption('#rolle', r);
const klik = (goer, ekstra = '') =>
  p.locator(`#main [data-do="${goer}"]${ekstra}:not([disabled])`).first().click();
const forfra = () =>
  p.evaluate(() => {
    nulstil();
    S.fart = 0;
    tegn(true);
  });
await forfra();

// Alle sider på bred, smal og telefonskærm
if (del !== 'forloeb') {
  const ruter = await p.evaluate(() => [
    'overblik',
    'wiki',
    'arkitektur',
    'systemkort',
    'flader',
    'organisation',
    'laboratorium',
    'design',
    ...D.systemer.map(s => s.id),
    ...Object.keys(DOK),
  ]);
  for (const [navn, w] of [
    ['bred', 1440],
    ['smal', 700],
    ['telefon', 375],
  ]) {
    await p.setViewportSize({ width: w, height: 900 });
    for (const r of ruter) {
      await gaa(r);
      const s = await p.evaluate(() => ({
        bred: document.documentElement.scrollWidth > innerWidth + 1,
        tekst: main.innerText.length,
        h1: !!document.querySelector('#main h1'),
        brudt: /undefined|NaN|\[object/.test(main.innerText),
      }));
      if (s.bred || s.tekst < 80 || !s.h1 || s.brudt)
        krav(false, `${navn}/${r}: ${JSON.stringify(s)}`);
      if (billeder && !r.startsWith('d-'))
        await p.screenshot({ path: `${billeder}/${navn}-${r}.png` });
    }
    krav(true, `${ruter.length} sider åbnet på ${navn} skærm`);
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  // Alle faner, sider på dps.dk, historier og begivenheder
  const FANER = [
    ['pulten', 'pulten', ['deling', 'koereplan']],
    ['tavlen', 'tavle', ['udgiv']],
    ['masten', 'mast', ['afvikling', 'cont', 'kaede', 'noed']],
    ['tolken', 'tolk', ['daek', 'seer', 'live']],
    ['stroemmen', 'stroem', ['cdn']],
    ['vaerkstedet', 'vaerk', ['trans']],
    ['bavnen', 'bavnf', ['net', 'besked', 'plan']],
    ['bisidderen', 'bis', ['raa', 'proces', 'regler']],
    ['noegleskabet', 'nskab', ['ress']],
    ['organisation', 'org', ['stoerrelse', 'forloeb', 'ejer']],
    ['design', 'dman', ['apps', 'air', 'farver', 'regler']],
    ['flader', 'enhed', ['some', 'app']],
  ];
  const tjekSide = async n => {
    const s = await p.evaluate(() => ({
      bred: document.documentElement.scrollWidth > innerWidth + 1,
      brudt: /undefined|NaN|\[object/.test(main.innerHTML),
    }));
    if (s.bred || s.brudt) krav(false, `${n}: ${JSON.stringify(s)}`);
    if (billeder) await p.screenshot({ path: `${billeder}/${n}.png`, fullPage: true });
  };
  for (const [navn, w] of [
    ['bred', 1440],
    ['telefon', 375],
  ]) {
    await p.setViewportSize({ width: w, height: 900 });
    await forfra();
    await p.evaluate(() => {
      S.rolle = 'redaktoer';
      GOER.godkend({ id: 'h1' });
      GOER.alleUdg({ id: 'h1' });
      for (const t of U.udgavetyper) udgivUdgave('h1', t.id);
      for (const b of U.begivenheder) S.events[b.id].tv ||= '';
      for (let i = 0; i < 100; i++) minut();
    });
    for (const [r, k, l] of FANER)
      for (const v of l) {
        await gaa(r);
        await p.evaluate(
          ([k, v]) => {
            S.ui[k] = v;
            tegn(true);
          },
          [k, v]
        );
        await tjekSide(`fane-${navn}-${r}-${v}`);
      }
    for (const v of ['pokal', 'storm', 'lund', 'valg']) {
      await p.evaluate(v => {
        location.hash = 'noegleskabet';
        S.ui.nskab = 'events';
        S.ui.event = v;
      }, v);
      await gaa('noegleskabet');
      await p.evaluate(() => tegn(true));
      await tjekSide(`event-${navn}-${v}`);
    }
    await gaa('flader');
    for (const v of ['forside', 'nyheder', 'artikel', 'se', 'program', 'guide', 'lyt', 'blog']) {
      await p.evaluate(v => {
        S.ui.enhed = 'web';
        S.ui.side = v;
        S.ui.sideid = { artikel: 'h1', program: S.od[0]?.id, blog: 'pokal' }[v] || '';
        tegn(true);
      }, v);
      await tjekSide(`web-${navn}-${v}`);
    }
    for (const v of ['', ...(await p.evaluate(() => Object.keys(FIG)))]) {
      await p.evaluate(v => {
        S.ui.side = 'pjat';
        S.ui.pjfig = v;
        tegn(true);
      }, v);
      await tjekSide(`pjat-${navn}-${v || 'oe'}`);
    }
    for (const v of ['', 'h1']) {
      await p.evaluate(v => {
        S.ui.side = 'halvstor';
        S.ui.hsid = v;
        tegn(true);
      }, v);
      await tjekSide(`halvstor-${navn}-${v || 'alle'}`);
    }
    krav(true, `Faner, events og websider vist på ${navn} skærm`);
  }
}

if (del !== 'sider') {
  const forloeb = async (id, fn) => {
    await forfra();
    await gaa('overblik');
    await klik('scenarie', `[data-id=${id}]`);
    await p.waitForTimeout(40);
    await fn();
    krav(/gennemført/.test(await p.innerText('#scen')), 'Forløb: ' + id);
  };
  await forloeb('tip', async () => {
    for (let i = 0; i < 3; i++) await klik('tjekTip');
    await klik('godTip');
    await gaa('pulten');
    await klik('aaben', ':has-text("kringle")');
    await p.fill('#h-tekst', 'Prøvetekst <b>"x"</b>');
    await klik('tilGodk');
    await klik('godkend');
    krav(
      await p.evaluate(() => S.historier[0].status === 'godkendelse'),
      'Journalisten kan ikke selv godkende'
    );
    await rolle('redaktoer');
    await klik('godkend');
    await gaa('forsiden');
    await klik('udgiv');
    krav(
      await p.evaluate(
        () => S.historier[0].status === 'udgivet' && S.klager[0].emne.includes('kringle')
      ),
      'Udgivelse når tilbage til Pulten og giver en henvendelse'
    );
    await klik('push');
    krav(await p.evaluate(() => S.push.length === 1), 'Push sendt');
  });
  await forloeb('udloebet', async () => {
    krav(
      await p.evaluate(() => konflikter().some(x => x.id === 'gartenhaus')),
      'Udløbet serie giver konflikt'
    );
    await klik('forlaeng');
    await klik('koebVisn');
    await gaa('husholdningen');
    await klik('betal');
    krav(
      await p.evaluate(() => !konflikter().some(x => x.id === 'gartenhaus')),
      'Ny kontrakt fjerner konflikten'
    );
  });
  await forloeb('saltvand', async () => {
    await klik('job');
    await p.evaluate(() => {
      for (let i = 0; i < 9; i++) minut();
      tegn();
    });
    await klik('lydniveau');
    await klik('job');
    await p.evaluate(() => {
      for (let i = 0; i < 9; i++) minut();
      tegn();
    });
    for (const [i, n] of [
      [0, 0],
      [1, 1],
      [2, 0],
    ])
      await p.check(`#u-saltvand-${i}-${n}`);
    await klik('klarMedie');
    await gaa('tavlen');
    await rolle('planlaegger');
    await p.evaluate(() => {
      S.ui.tk = 'et';
      S.ui.ti = S.planer.et.findIndex(x => x.s === 1260);
      tegn();
    });
    await p.selectOption('#t-skift', 'saltvand');
    await klik('skiftProgram');
    krav(
      await p.evaluate(() => S.mastPlan.et.some(x => x.s === 1260 && x.id === 'saltvand')),
      'Ny plan når frem til Masten'
    );
  });
  await forloeb('nedbrud', async () => {
    await klik('aaben', '[data-v=roerposten]');
    await klik('ned');
    await rolle('planlaegger');
    await gaa('tavlen');
    await p.selectOption('#t-skift', 'mosen');
    await klik('skiftProgram');
    krav(
      await p.evaluate(() => JSON.stringify(S.planer) !== JSON.stringify(S.mastPlan)),
      'Masten beholder gammel plan under nedbrud'
    );
    await gaa('vagttaarnet');
    await klik('op');
    krav(
      await p.evaluate(
        () => JSON.stringify(S.planer) === JSON.stringify(S.mastPlan) && !S.koe.roerposten
      ),
      'Køen leveres efter genopretning'
    );
  });
  await forloeb('varsel', async () => {
    await p.evaluate(() => {
      saetDrift('roerposten', true);
    });
    await klik('opretVarsel');
    krav(await p.evaluate(() => !S.beredskab), 'Journalisten kan ikke oprette et varsel');
    await rolle('vagt');
    await klik('opretVarsel');
    await klik('frigiv');
    krav(await p.evaluate(() => !S.beredskab.aktiv), 'Samme person kan ikke frigive');
    await rolle('redaktoer');
    await klik('frigiv');
    krav(
      await p.evaluate(() => D.kanaler.every(k => paaSkaerm(k.id).tilstand === 'varsling')),
      'Alle 15 kanaler varsler, selv om Rørposten er nede'
    );
    await gaa('masten');
    krav(await p.evaluate(() => !!S.forsideBanner), 'Web og apps varsler også uden Rørposten');
    await gaa('sirenen');
    await rolle('vagt');
    await klik('afblaes');
    krav(await p.evaluate(() => !S.beredskab), 'Varsling afblæst');
  });
  await forloeb('vejr', async () => {
    krav(await p.isDisabled('[data-do=vedtagVejr]'), 'Regn til alle har ikke flertal');
    await klik('vejrAlle', '[data-v=let]');
    await klik('vedtagVejr');
    await rolle('publikum');
    await gaa('postkassen');
    await klik('besvar');
  });

  await forloeb('deling', async () => {
    await rolle('redaktoer');
    await klik('godkend');
    await klik('alleUdg');
    for (const t of ['web', 'kort']) await klik('udgivUdg', `[data-t=${t}]`);
    await klik('udgivUdg', '[data-t=tv]');
    const [f, v] = await p.evaluate(() => kerne(historie('h1')).rettelse);
    await p.fill('#fk-' + f, v);
    await klik('ret', `[data-f=${f}]`);
    krav(
      await p.evaluate(() => S.deling.h1.udg.web.rettet !== undefined && !foraeldet('h1', 'web')),
      'Artiklen retter sig selv, når kernen rettes'
    );
    krav(
      await p.evaluate(() => S.deling.h1.udg.kort.status === 'trukket'),
      'Opslag med gammel oplysning trækkes tilbage'
    );
    krav(
      await p.evaluate(() => S.koereplan.some(x => x.h === 'h1')),
      'Tv-udgaven ligger i køreplanen'
    );
    await gaa('flader');
    await p.evaluate(() => {
      GOER.vis({ side: 'artikel', id: 'h1' });
      tegn(true);
    });
    krav(/Rettelse:/.test(await p.innerText('#main')), 'Artiklen viser rettelsen for publikum');
  });
  await forloeb('ondemand', async () => {
    await rolle('planlaegger');
    const id = await p.evaluate(
      () =>
        document.querySelector('#main .modeller button:not([disabled])[aria-pressed=false]').dataset
          .m
    );
    await klik('model', `[data-m=${id}]`);
    await p.evaluate(() => {
      for (let i = 0; i < 100; i++) minut();
      tegn(true);
    });
    await gaa('stroemmen');
    krav(
      await p.evaluate(() => S.od.some(o => o.prog === 'kvart' && o.web && o.klip.length > 2)),
      'Kvart i Syv er on demand med klip'
    );
  });
  await forloeb('event', async () => {
    await rolle('planlaegger');
    krav(await p.isDisabled('[data-do=godkendEvent]'), 'Ufærdig eventplan kan ikke godkendes');
    const vaelg = async (id, v) => {
      await p.selectOption('#' + id, v);
      await p.waitForTimeout(30);
    };
    await vaelg('e-tv', 'lup');
    await vaelg('e-efter', 'klip');
    for (const t of ['billede', 'signal', 'kontrol'])
      await vaelg(
        'e-' + t,
        await p.evaluate(
          t =>
            U.ressourcer.find(
              r =>
                r.type === t &&
                ((S.events.pokal.res[t] = r.id),
                !eventtjek(EVENT.pokal).some(x => x[1].includes(r.navn))) &&
                !optaget(r.id, 0, 'pokal')
            )?.id || '',
          t
        )
      );
    await klik('estrategi', '[data-v=skub]');
    console.log('      mangler:', JSON.stringify(await p.evaluate(() => eventtjek(EVENT.pokal))));
    await klik('godkendEvent');
    krav(
      await p.evaluate(
        () =>
          S.planer.lup.some(x => x.id === 'pokalfinale') &&
          JSON.stringify(S.planer.lup) === JSON.stringify(S.mastPlan.lup)
      ),
      'Pokalfinalen ligger i planen for DPS Lup og i Masten'
    );
    await gaa('masten');
    await p.evaluate(() => {
      S.ui.mast = 'afvikling';
      S.ui.afvk = 'lup';
      tegn(true);
    });
    await klik(
      'traekUd',
      '[data-m="15"][data-s="' + (await p.evaluate(() => S.events.pokal.start)) + '"]'
    );
    await rolle('vagt');
    await klik('sendTider');
    krav(await p.evaluate(() => guidefejl() === 0), 'Guiden følger med, når live trækker ud');
  });
  await forloeb('lab', async () => {
    await klik('labvalg', '[data-id=integration][data-v=direkte]');
    await klik('koer');
    krav(
      await p.evaluate(() => S.forsoeg[0].m.tabt > 0 && S.forsoeg[0].ref.tabt === 0),
      'Direkte kald taber hændelser under nedbrud'
    );
  });
  await forloeb('tilg', async () => {
    await klik('bestilTilg');
    krav(
      await p.evaluate(() => !S.gjort.tilgbestilt && Object.keys(S.tilg).length === 0),
      'Journalisten kan ikke bestille tilgængelighed'
    );
    await rolle('tilg');
    await klik('bestilTilg', '[data-t=syn]');
    const id = await p.evaluate(() => Object.keys(S.tilg)[0]);
    await p.evaluate(() => {
      for (let i = 0; i < 241; i++) minut();
      tegn();
    });
    krav(
      await p.evaluate(id => tjeneste(id, 'syn') === 'klar', id),
      'Synstolkning bliver klar efter fristen'
    );
    await p.evaluate(() => {
      S.ui.tolk = 'seer';
      tegn(true);
    });
    await klik('seervalg', '[data-k=opl]');
    await klik('seervalg', '[data-k=tegn]').catch(() => {});
    krav(
      /Oplæst undertekst/.test(await p.innerText('#main')),
      'Oplæst undertekst erstatter tale på engelsk'
    );
  });
  await forloeb('raa', async () => {
    await klik('retTale');
    await klik('brugCitat', '[data-i="2"]');
    krav(
      await p.evaluate(() => S.citater.h1?.[0].includes('hund')),
      'Rettet citat når frem til Pulten'
    );
    krav(
      await p.evaluate(() => {
        S.ui.bklip = 'anonym';
        tegn(true);
        return /Spærret/.test(main.innerText) && !main.querySelector('.asp');
      }),
      'Anonym kilde kan ikke analyseres'
    );
    await p.evaluate(() => {
      S.ui.bklip = 'faergen';
    });
  });
  await forloeb('sort', async () => {
    await rolle('vagt');
    await p.evaluate(() => {
      GOER.kaedeKlik({ k: 'conta' });
      tegn(true);
    });
    krav(await p.evaluate(() => kaedeOk()), 'Én fejl slukker ikke');
    await p.evaluate(() => {
      GOER.kaedeKlik({ k: 'kodb' });
      tegn(true);
    });
    krav(
      await p.evaluate(() => {
        const a = kaedeOk();
        S.kaede.kryds = false;
        const b = kaedeOk();
        S.kaede.kryds = true;
        return a && !b;
      }),
      'Krydsforbindelser redder to fejl i hvert sit led'
    );
    await p.evaluate(() => {
      GOER.kaedeKlik({ k: 'contb' });
      tegn(true);
    });
    krav(
      await p.evaluate(() => paaSkaerm('et').tilstand === 'reserve'),
      'To fejl i samme led giver Pausekartoflen'
    );
    await klik('kaedeHel');
    await p.evaluate(() => {
      S.ui.mast = 'noed';
      tegn(true);
    });
    await klik('noedstart');
    krav(
      await p.evaluate(() => D.kanaler.every(k => paaSkaerm(k.id).tilstand === 'noed')),
      'Nødplan N4 samler alle kanaler'
    );
    for (let i = 0; i < 4; i++) await klik('noedtrin');
    await klik('noedslut');
    krav(await p.evaluate(() => !S.noed), 'Nødplan afsluttet');
  });
  await forloeb('bavn', async () => {
    await rolle('vagt');
    await klik('bavnproeve');
    const foer = await p.evaluate(() => S.bavn.proeve.pct);
    await p.check('#bv-fiber');
    await p.check('#bv-mobil');
    await klik('bavnproeve');
    krav(
      await p.evaluate(f => S.bavn.proeve.pct <= f, foer),
      'Dækningen falder, når forbindelser mangler'
    );
    console.log('      prøver:', foer, await p.evaluate(() => S.bavn.proeve.pct));
  });
  await forloeb('boern', async () => {
    await klik('lavUdg', '[data-t=boern]');
    await p.evaluate(() => {
      GOER.udgivUdg({ id: 'h3', t: 'boern' });
    });
    krav(
      await p.evaluate(() => S.deling.h3?.udg.boern?.status !== 'udgivet'),
      'Journalisten kan ikke udgive til børn'
    );
    await rolle('redaktoer');
    await klik('udgivUdg', '[data-t=boern]');
    await gaa('flader');
    await klik('hsaaben', '[data-id=h3]');
    krav(
      /Hvorfor\?/.test(await p.innerText('.hsnyt .aaben')),
      'Børneudgaven kan læses på Halvstor'
    );
  });
  await forloeb('air', async () => {
    for (const e of await p.evaluate(() => DE.elementer.map(x => x.id))) {
      await klik('airvis', `[data-v=${e}]`);
      await p.waitForTimeout(60);
      if (billeder) await p.locator('.luft').screenshot({ path: `${billeder}/air-${e}.png` });
      if (await p.locator('[data-do=airud]').count()) {
        await klik('airud');
        krav((await p.locator('.luft.ud').count()) === 1, 'Udgangen spiller: ' + e);
      }
    }
    await klik('airskift');
    await klik('airstop');
    krav((await p.locator('[data-do=airskift]').count()) === 1, 'Programskiftet kan stoppes');
    await klik('fane', '[data-navn=dman][data-v=apps]');
    await klik('levende', '[data-id=se]');
    krav(
      await p.evaluate(() => document.querySelector('[data-id=se] path').getAnimations().length),
      'Applogoet bevæger sig, når man trykker'
    );
    await p.emulateMedia({ reducedMotion: 'reduce' });
    krav(
      await p.evaluate(
        () => !document.getAnimations().some(a => a.effect.target.closest('.spillere'))
      ),
      'Ingen bevægelse, når den er slået fra på enheden'
    );
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await gaa('flader');
    for (const id of await p.evaluate(() => BO.figurer.map(f => f.id))) {
      await klik('pjbesoeg', `[data-id=${id}]`);
      krav((await p.locator('.pjleg svg, .pjleg button').count()) > 0, 'Figur har en leg: ' + id);
      await klik('pjhjem');
    }
    krav(
      /lege ude/.test(await p.innerText('.pjhjaelp')),
      'Øen foreslår en pause, når alle er besøgt'
    );
    krav(
      await p.evaluate(() => {
        while (sendeminut() < 1200) minut();
        tegn(true);
        return /Øen sover/.test(main.innerText) && !main.querySelector('[data-do=pjbesoeg]');
      }),
      'Øen sover efter kl. 20'
    );
  });
  // Regneregler
  krav(
    await p.evaluate(
      () => Math.abs(lufttid(12, 37) - 1.974) < 0.01 && Math.abs(lufttid(10, 57) - 0.657) < 0.01
    ),
    'Sendetid for LoRa passer med dokumentet'
  );
  krav(
    await p.evaluate(
      () =>
        [-60, 0, 30, 55, 90, 140, 150].every(o => {
          const h = 150 - o,
            r = overgang(h);
          return r.ud.reduce((a, x) => a + x[1], 0) === h;
        }) && overgang(-20).sent === 20
    ),
    'Continuity fylder hullet på sekundet'
  );
  krav(
    await p.evaluate(() => {
      S.cdn.seere = 1400000;
      const a = cdnRegn();
      S.cdn.fejl.a = true;
      const b = cdnRegn();
      S.cdn.skaerm = false;
      const c = cdnRegn();
      return b.kap < a.kap && b.mbit <= a.mbit && c.op > b.op * 30;
    }),
    'CDN: nedbrud sænker kapacitet, og skjoldet aflaster oprindelsen'
  );
  krav(
    await p.evaluate(() => {
      const a = transRegn();
      S.trans.koe = 'faelles';
      const b = transRegn();
      return a.jobs.filter(j => j.ok).length > b.jobs.filter(j => j.ok).length;
    }),
    'Prioriteret kø redder flere frister end fælles kø'
  );
  // Indre vinduer beholder rulning, når skærmen tegnes igen
  await p.setViewportSize({ width: 375, height: 800 });
  await forfra();
  await gaa('tolken');
  krav(
    await p.evaluate(() => {
      const e = main.querySelector('.rul');
      e.scrollLeft = 120;
      tegn();
      return main.querySelector('.rul').scrollLeft === 120;
    }),
    'Rulning i indre vinduer bevares'
  );
  await p.setViewportSize({ width: 1440, height: 900 });
  await gaa('flader');
  krav(
    await p.evaluate(() => {
      S.ui.enhed = 'app';
      tegn(true);
      const e = main.querySelector('.telefoner .sted');
      e.scrollTop = 90;
      tegn();
      return main.querySelector('.telefoner .sted').scrollTop === 90;
    }),
    'Telefoner beholder rulning'
  );
  const lab = await p.evaluate(() =>
    Object.fromEntries(
      [
        ['mål', {}],
        ['kopi', { indhold: 'kopi' }],
        ['direkte', { integration: 'direkte' }],
        ['batch', { integration: 'batch' }],
        ['manuel', { ondemand: 'manuel' }],
        ['adskilt', { plan: 'adskilt' }],
      ].map(([n, v]) => [n, koerAften({ ...MAAL, ...v })])
    )
  );
  console.table(lab);
  krav(
    lab['mål'].forkerte === 0 && lab['mål'].tabt === 0 && lab['mål'].guide === 0,
    'Målarkitekturen taber intet og viser intet forkert'
  );
  krav(
    await p.evaluate(
      l =>
        Object.keys(l).every(
          n =>
            n === 'mål' || Object.keys(l[n]).some(k => labBedre(k, l[n][k], l['mål'][k]) === 'god')
        ),
      lab
    ),
    'Hvert alternativ er bedre end målarkitekturen på mindst én måling'
  );
  krav(
    lab.kopi.forkerte > 0 && lab.kopi.arbejde > lab['mål'].arbejde,
    'Kopier giver fejl og mere arbejde'
  );
  krav(lab.adskilt.guide > 0, 'Adskilte planer giver forkert guide');
  krav(
    lab.manuel.ondemand > lab['mål'].ondemand && lab.manuel.klip < lab['mål'].klip,
    'Manuel on demand er langsommere og giver færre klip'
  );

  // Tre simulerede døgn uden indgriben, og genindlæsning
  await forfra();
  const s = await p.evaluate(() => {
    for (let i = 0; i < 4320; i++) {
      minut();
      if (i % 60 === 0) tegn();
    }
    return {
      t: S.t,
      kartoffel: S.log.concat().length,
      tilstande: [...new Set(D.kanaler.map(k => paaSkaerm(k.id).tilstand))],
      lang: JSON.stringify(S).length,
    };
  });
  krav(
    s.t === 4320 && s.lang < 500000,
    `Tre døgn simuleret, tilstand fylder ${Math.round(s.lang / 1000)} kB`
  );
  await p.waitForTimeout(500);
  await p.reload();
  krav(await p.evaluate(() => S.t >= 4320), 'Tilstand overlever genindlæsning');
}
// Rådhusklokkerne: billedet bygges, og klokkerne starter i den valgte tid
if (del !== 'forloeb') {
  await p.setViewportSize({ width: 480, height: 270 });
  await p.goto(side.replace('index.html', 'raadhusklokker.html') + '?kvalitet=lav&stille');
  await p.waitForSelector('body.klar', { timeout: 60000 });
  krav(await p.evaluate(() => !!KL.app.faa().by), 'Rådhuspladsen er bygget');
  await p.fill('#fritid', '23.59.58');
  await p.click('#fristart button');
  await p.waitForSelector('body.koerer', { timeout: 60000 });
  for (const id of await p.evaluate(() => Object.keys(KL.SKUD)))
    await p.evaluate(n => {
      KL.app.faa().kam.vaelg(n, 5);
      KL.app.billede({ t: 6 });
    }, id);
  await p.waitForTimeout(3000);
  await p.evaluate(() => KL.app.billede({ t: 9 }));
  krav(/^00\.00\./.test(await p.textContent('#ur')), 'Uret er gået over midnat');
  krav(await p.evaluate(() => KL.Lyd.planlagt.size > 0), 'Klokkerne slår');
}
await b.close();
if (fejl.length) {
  console.error('\n' + fejl.join('\n'));
  process.exit(1);
}
console.log('\nAlt i orden.');

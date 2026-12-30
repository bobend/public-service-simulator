// Melodi: hvilke klokker der slår hvornår. Tonerne kan rettes i simulatoren under "Noder".
// Skrivemåde: H, A, G og E er klokkerne. Hver tone varer ét slag. "-" holder tonen et slag mere,
// og "|" er et åndedrag på et slag.
(() => {
  // Tonehøjden er sat efter klokkernes vægt. Den er et skøn og ikke målt.
  const KLOKKER = {
    H: { hz: 493.88, vaegt: 320 },
    A: { hz: 440, vaegt: 450 },
    G: { hz: 392, vaegt: 640 },
    E: { hz: 329.63, vaegt: 1100 },
    T: { hz: 246.94, vaegt: 3000 },
  };
  // Noderne følger originaltrykket i Francis Becketts værk "Københavns Raadhus : opført 1893-1905"
  // (1908, fig. 86, s. 64, Det Kgl. Bibliotek): Thomas Laubs kvarterslag og fuldslag samt
  // P.E. Lange-Müllers vægtersang (kl. 12, 18 og 24).
  const STANDARD = {
    efterproevet: true,
    kvarter: ['E A H G', 'E G A H', 'H A G A', 'A H G E'],
    kvarter1: 'H A G E', // 1. kvarterslag (:15); :30 bruger 1+2, :45 bruger 2+3+4, :00 bruger alle 4
    vaegtersang: 'H A H G A H E - H H A G A - - H G A H E A G E - A G A H G - E -',
    slag: 0.95, // sekunder pr. tone
    timeslag: 3.2, // sekunder mellem de tunge slag
  };
  const laes = tekst => String(tekst).toUpperCase().replace(/B/g, 'H').split(/\s+/).filter(Boolean);
  const gyldig = tekst => laes(tekst).every(x => /^[HAGE|-]$/.test(x));
  const toner = tekst => laes(tekst).filter(x => /[HAGE]/.test(x)).length;
  function frase(tekst, start, slag, vaek) {
    const ud = [];
    let t = start;
    for (const x of laes(tekst)) {
      if (/[HAGE]/.test(x)) ud.push({ t, k: x });
      t += slag;
    }
    return { ud, slut: t + (vaek || 0) };
  }

  // Alle slag for ét kvarter. t er sekunder fra den første klang.
  function slagplan(time, minut, n = STANDARD) {
    const ud = [],
      hel = minut === 0,
      del = hel
        ? n.kvarter
        : minut === 15
          ? [n.kvarter1 || n.kvarter[0]]
          : minut === 30
            ? n.kvarter.slice(0, 2)
            : n.kvarter1
              ? n.kvarter.slice(1, 4)
              : n.kvarter.slice(0, 3);
    let t = 0;
    for (const tekst of del) {
      const f = frase(tekst, t, n.slag, n.slag * 0.85);
      ud.push(...f.ud);
      t = f.slut;
    }
    let timeslag = null;
    if (hel) {
      t += n.slag * 1.4;
      timeslag = t;
      for (let i = 0; i < (time % 12 || 12); i++, t += n.timeslag) ud.push({ t, k: 'T' });
      if (time % 24 === 0 || time === 12 || time === 18) {
        t += n.slag;
        ud.push(...frase(n.vaegtersang, t, n.slag).ud.map(x => ({ ...x, sang: true })));
      }
    }
    return { slag: ud, timeslag, varighed: ud[ud.length - 1].t + 6 };
  }

  // Slagene som tidspunkter. anker 'foerste': den første klang er præcis på kvarteret.
  // anker 'timeslag': det første tunge slag er præcis på timen, og forslaget lyder inden.
  function kvarter(epoke, n, anker) {
    const d = window.KL.Tid.dansk(epoke),
      p = slagplan(d.time, d.minut, n),
      skub = anker === 'timeslag' && p.timeslag ? p.timeslag : 0;
    return {
      id: epoke,
      epoke,
      time: d.time,
      minut: d.minut,
      midnat: d.time === 0 && d.minut === 0,
      start: epoke - skub * 1000,
      slut: epoke + (p.varighed - skub) * 1000,
      timeslag: p.timeslag === null ? null : epoke + (p.timeslag - skub) * 1000,
      slag: p.slag.map(s => ({ ...s, epoke: epoke + (s.t - skub) * 1000 })),
    };
  }
  const KVARTER = 9e5;
  const omkring = (nu, n, anker) => {
    const q = Math.floor(nu / KVARTER) * KVARTER;
    return [q, q + KVARTER].map(e => kvarter(e, n, anker));
  };
  Object.assign(window.KL, {
    Melodi: { KLOKKER, STANDARD, laes, gyldig, toner, slagplan, kvarter, omkring },
  });
})();

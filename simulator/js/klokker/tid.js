// Tid: finder internettiden så præcist, som en browser tillader, og regner om til dansk tid.
// Hvert svar fra en tidskilde giver et interval, som den rigtige tid må ligge i. Intervallerne skæres
// til, til kun den fælles del er tilbage. Det virker også med kilder, der kun svarer i hele sekunder.
window.KL = window.KL || {};
(() => {
  const nuPerf = () => performance.now();

  // Forskellen mellem kildens tid og vores eget stopur ligger mellem lo og hi (millisekunder).
  // t0 og t1 er stopuret før og efter kaldet. trin er kildens opløsning.
  const interval = (server, trin, t0, t1) => ({ lo: server - t1, hi: server + trin - t0 });

  // Fælles del for én kilde. Et svar, der ikke passer med de andre, kasseres.
  function snit(l) {
    let r = null;
    for (const x of [...l].sort((a, b) => a.hi - a.lo - (b.hi - b.lo))) {
      if (!r) r = { ...x };
      else if (x.lo <= r.hi && x.hi >= r.lo)
        r = { lo: Math.max(r.lo, x.lo), hi: Math.min(r.hi, x.hi) };
    }
    return r;
  }

  // Marzullos metode: det område, som flest kilder er enige om.
  function enighed(l) {
    if (!l.length) return null;
    let bedst = null;
    for (const a of l) {
      const med = l.filter(b => b.lo <= a.lo && b.hi >= a.lo),
        r = { lo: a.lo, hi: Math.min(...med.map(b => b.hi)), antal: med.length };
      if (
        !bedst ||
        r.antal > bedst.antal ||
        (r.antal === bedst.antal && r.hi - r.lo < bedst.hi - bedst.lo)
      )
        bedst = r;
    }
    return bedst;
  }

  const KILDER = [
    {
      id: 'egen',
      navn: 'webserveren bag denne side',
      antal: 9,
      trin: 1000,
      brug: () => /^https?:$/.test(location.protocol),
      async hent(signal) {
        const r = await fetch(`${location.pathname}?tid=${Math.random().toString(36).slice(2)}`, {
          method: 'HEAD',
          cache: 'no-store',
          signal,
        });
        if (+(r.headers.get('age') || 0) > 0) throw Error('svar fra mellemlager');
        return Date.parse(r.headers.get('date'));
      },
    },
    {
      id: 'cloudflare',
      navn: 'Cloudflare',
      antal: 9,
      trin: 1000, // tallet har decimaler, men de er altid nul
      brug: () => true,
      async hent(signal) {
        const r = await fetch('https://www.cloudflare.com/cdn-cgi/trace', {
          cache: 'no-store',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal,
        });
        return Math.round(+/^ts=([\d.]+)/m.exec(await r.text())[1] * 1000);
      },
    },
    {
      id: 'timenow',
      navn: 'Time.Now',
      antal: 3,
      trin: 1,
      brug: () => true,
      async hent(signal) {
        const r = await fetch('https://time.now/developer/api/timezone/Etc/UTC', {
          cache: 'no-store',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal,
        });
        return Date.parse((await r.json()).utc_datetime);
      },
    },
  ];

  const vent = ms => new Promise(r => setTimeout(r, ms));
  async function maalKilde(k) {
    const l = [];
    for (let i = 0; i < k.antal; i++) {
      const stop = new AbortController(),
        ur = setTimeout(() => stop.abort(), 4000);
      try {
        const t0 = nuPerf(),
          s = await k.hent(stop.signal),
          t1 = nuPerf();
        if (Number.isFinite(s)) l.push(interval(s, k.trin, t0, t1));
      } catch {
        if (!l.length && i) break; // to fejl i træk uden ét svar: kilden kan ikke nås
      } finally {
        clearTimeout(ur);
      }
      if (i < k.antal - 1) {
        // Kilder i hele sekunder spørges tæt på det sted, hvor sekundet skifter
        const r = k.trin > 1 && snit(l);
        if (r) {
          const midt = (r.lo + r.hi) / 2,
            til = 1000 - ((((nuPerf() + midt) % 1000) + 1000) % 1000);
          await vent(til + (l.length % 2 ? 15 : -15) + (til < 60 ? 1000 : 0));
        } else await vent(120);
      }
    }
    const r = snit(l);
    return r && { ...r, kilde: k };
  }

  const Tid = {
    interval,
    snit,
    enighed,
    // forskel: læg den til performance.now(), og få tiden i millisekunder siden 1970
    forskel: Date.now() - nuPerf(),
    usikkerhed: null,
    kilder: [],
    status: 'venter',
    enhedsfejl: null,
    async synk() {
      Tid.status = Tid.usikkerhed === null ? 'henter' : Tid.status;
      const svar = (await Promise.all(KILDER.filter(k => k.brug()).map(maalKilde))).filter(Boolean),
        r = enighed(svar);
      if (!r) {
        if (Tid.usikkerhed === null) Tid.status = 'enhed';
        return false;
      }
      Tid.forskel = (r.lo + r.hi) / 2;
      Tid.usikkerhed = Math.max(1, (r.hi - r.lo) / 2);
      Tid.kilder = svar.filter(s => s.lo <= r.hi && s.hi >= r.lo).map(s => s.kilde.navn);
      Tid.enhedsfejl = Date.now() - nuPerf() - Tid.forskel;
      Tid.status = 'net';
      return true;
    },
    net: () => nuPerf() + Tid.forskel,
  };

  // Dansk tid. Sommertid klares af browserens egen tidszonetabel.
  const dele = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Copenhagen',
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const gemt = new Map();
  Tid.zone = epoke => {
    const k = Math.floor(epoke / 9e5);
    if (!gemt.has(k)) {
      const p = Object.fromEntries(dele.formatToParts(k * 9e5).map(x => [x.type, +x.value]));
      if (gemt.size > 200) gemt.clear();
      gemt.set(k, Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - k * 9e5);
    }
    return gemt.get(k);
  };
  Tid.dansk = epoke => {
    const d = new Date(epoke + Tid.zone(epoke));
    return {
      aar: d.getUTCFullYear(),
      maaned: d.getUTCMonth() + 1,
      dag: d.getUTCDate(),
      time: d.getUTCHours(),
      minut: d.getUTCMinutes(),
      sekund: d.getUTCSeconds(),
      ms: d.getUTCMilliseconds(),
    };
  };
  Tid.fraDansk = (aar, maaned, dag, time = 0, minut = 0, sekund = 0) => {
    const u = Date.UTC(aar, maaned - 1, dag, time, minut, sekund);
    let e = u - Tid.zone(u);
    e = u - Tid.zone(e);
    return e;
  };

  // Uret, som hele simulatoren går efter: internettid eller en valgt starttid
  const Ur = {
    type: 'net',
    fra: 0,
    ved: 0,
    nu: () => (Ur.type === 'net' ? Tid.net() : Ur.fra + nuPerf() - Ur.ved),
    // stopurets visning, når simulatorens tid er epoke
    perf: epoke => (Ur.type === 'net' ? epoke - Tid.forskel : epoke - Ur.fra + Ur.ved),
    start(epoke) {
      Ur.type = 'fri';
      Ur.fra = epoke;
      Ur.ved = nuPerf();
    },
    foelgNet() {
      Ur.type = 'net';
    },
  };
  Object.assign(window.KL, { Tid, Ur });
})();

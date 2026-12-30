// Lyd: klokker, menneskemængde og fyrværkeri. Alt beregnes i browseren, og ingen lydfiler hentes.
(() => {
  const KL = window.KL;

  // En klokkes deltoner. [forhold til slagtonen, styrke, efterklang i sekunder]
  // Molltertsen (1,2) er det, der får en støbt klokke til at lyde som en klokke.
  const DELTONER = [
    [0.5, 0.42, 13],
    [1, 0.5, 8.5],
    [1.2, 0.46, 6.4],
    [1.5, 0.2, 4.2],
    [2, 0.72, 3.7],
    [2.52, 0.2, 2.1],
    [2.67, 0.18, 1.9],
    [3.01, 0.32, 1.8],
    [4.02, 0.24, 1.15],
    [5.05, 0.14, 0.75],
    [5.42, 0.11, 0.62],
    [6.7, 0.09, 0.45],
    [8.1, 0.06, 0.3],
    [9.8, 0.045, 0.2],
  ];
  function klokkelyd(hz, vaegt, sr) {
    const st = Math.pow(vaegt / 500, 0.24), // tunge klokker klinger længere
      laengde = Math.min(16, 11 * st),
      n = Math.floor(laengde * sr),
      ud = new Float32Array(n),
      r = KL.terning(Math.round(hz));
    for (const [f, a, d] of DELTONER)
      for (const s of [-1, 1]) {
        // To næsten ens toner giver den langsomme svævning
        const F =
          hz * f * (1 + s * (0.00035 + r() * 0.0006)) * (1 + (f > 2.1 ? (r() - 0.5) * 0.006 : 0));
        if (F > sr * 0.45) continue;
        const w = (2 * Math.PI * F) / sr,
          k = 2 * Math.cos(w),
          ned = Math.exp(-6.9 / (d * st * (0.9 + r() * 0.2) * sr)),
          fa = r() * 6.283;
        let y1 = Math.sin(fa - w),
          y2 = Math.sin(fa - 2 * w),
          e = a * 0.5;
        for (let i = 0; i < n; i++) {
          const y = k * y1 - y2;
          y2 = y1;
          y1 = y;
          ud[i] += y * e;
          e *= ned;
        }
      }
    // Hammerens slag mod metallet
    let lp = 0;
    for (let i = 0; i < sr * 0.09; i++) {
      const t = i / sr;
      lp += (r() * 2 - 1 - lp) * 0.32;
      ud[i] +=
        lp * 0.75 * Math.exp(-t * 75) + Math.sin(6.283 * hz * 0.31 * t) * 0.35 * Math.exp(-t * 45);
    }
    const ind = Math.floor(sr * 0.0018),
      slut = Math.floor(sr * 0.6);
    for (let i = 0; i < ind; i++) ud[i] *= i / ind;
    for (let i = 0; i < slut; i++) ud[n - 1 - i] *= i / slut;
    let mx = 0;
    for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(ud[i]));
    for (let i = 0; i < n; i++) ud[i] *= 0.9 / mx;
    return ud;
  }

  // Pladsens rum: tydelige ekkoer fra husene og en blød hale
  function rum(sr, side) {
    const n = Math.floor(sr * 3.6),
      ud = new Float32Array(n),
      r = KL.terning(40 + side);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        a = 0.5 - 0.44 * Math.min(1, t / 1.6);
      lp += (r() * 2 - 1 - lp) * a;
      ud[i] = lp * Math.exp(-t * 2.3) * Math.min(1, t / 0.05) * 0.34;
    }
    for (const [t, a] of [
      [0.071, 0.5],
      [0.118, 0.42],
      [0.187, 0.36],
      [0.262, 0.3],
      [0.371, 0.22],
      [0.522, 0.16],
      [0.71, 0.1],
    ]) {
      const i0 = Math.floor((t + side * 0.006 + r() * 0.012) * sr);
      for (let i = 0; i < sr * 0.012; i++)
        ud[i0 + i] += a * (r() * 2 - 1) * Math.exp(-i / (sr * 0.003));
    }
    return ud;
  }

  // Stemmer: hver har sin egen grundtone, stavelser og vokal. Mange på én gang bliver til en menneskemængde.
  function stemmer(sr, sek, antal, fro, art) {
    const n = Math.floor(sr * sek),
      ud = new Float32Array(n),
      r = KL.terning(fro),
      VOK =
        art === 'jubel'
          ? [
              [620, 1050],
              [720, 1250],
              [440, 900],
              [500, 1750],
            ]
          : [
              [620, 1100],
              [420, 1900],
              [300, 2200],
              [480, 900],
              [350, 800],
              [560, 1500],
            ];
    for (let v = 0; v < antal; v++) {
      const kvinde = r() < 0.5,
        f0 =
          art === 'jubel'
            ? (kvinde ? 420 : 250) * (0.85 + r() * 0.5)
            : (kvinde ? 205 : 115) * (0.85 + r() * 0.3),
        st = (0.35 + r() * r() * 1.2) / Math.sqrt(antal);
      let fase = r(),
        i = Math.floor(art === 'raab' ? r() * sr * 0.045 : r() * sr * 0.7),
        a1 = 0,
        a2 = 0,
        b1 = 0,
        b2 = 0;
      while (i < n) {
        const lang =
            art === 'jubel'
              ? 0.7 + r() * 1.5
              : art === 'raab'
                ? 0.42 + r() * 0.12
                : 0.09 + r() * 0.2,
          m = Math.floor(lang * sr),
          [F1, F2] = VOK[Math.floor(r() * VOK.length)],
          g0 = f0 * (0.9 + r() * 0.25),
          boej = art === 'jubel' ? 0.25 * (r() - 0.2) : (r() - 0.6) * 0.18,
          q1 = Math.exp((-Math.PI * 110) / sr),
          q2 = Math.exp((-Math.PI * 170) / sr),
          c1 = 2 * q1 * Math.cos((6.283 * F1 * (kvinde ? 1.12 : 1)) / sr),
          c2 = 2 * q2 * Math.cos((6.283 * F2 * (kvinde ? 1.12 : 1)) / sr);
        for (let j = 0; j < m && i + j < n; j++) {
          const t = j / m;
          fase += (g0 * (1 + boej * Math.sin(t * 3.14))) / sr;
          fase -= Math.floor(fase);
          const kilde =
              (fase < 0.42 ? Math.sin((fase / 0.42) * 3.1416) ** 2 : 0) - 0.2 + (r() - 0.5) * 0.34,
            x = kilde * Math.min(1, t * 9, (1 - t) * 6);
          const y = x + c1 * a1 - q1 * q1 * a2;
          a2 = a1;
          a1 = y;
          const z = x + c2 * b1 - q2 * q2 * b2;
          b2 = b1;
          b1 = z;
          ud[i + j] += (y * 0.06 + z * 0.045) * st;
        }
        i +=
          m +
          Math.floor(
            (art === 'jubel'
              ? 0.15 + r() * 0.8
              : art === 'raab'
                ? sek
                : r() < 0.14
                  ? 0.5 + r() * 1.8
                  : 0.02 + r() * 0.05) * sr
          );
      }
    }
    // Lad slutningen gå over i begyndelsen, så lyden kan køre i ring
    if (art !== 'raab') {
      const o = Math.floor(sr * 0.8);
      for (let i = 0; i < o; i++) {
        const k = i / o;
        ud[i] = ud[i] * Math.sqrt(k) + ud[n - o + i] * Math.sqrt(1 - k);
      }
      return normal(ud.subarray(0, n - o));
    }
    return normal(ud);
  }
  function normal(a, m = 0.8) {
    let x = 1e-6;
    for (const v of a) x = Math.max(x, Math.abs(v));
    return a.map(v => (v / x) * m);
  }
  function lav(sr, sek, f) {
    const a = new Float32Array(Math.floor(sr * sek));
    for (let i = 0; i < a.length; i++) a[i] = f(i / sr, i);
    return normal(a, 0.95);
  }
  function brag(sr, v) {
    const r = KL.terning(500 + v);
    let a = 0,
      b = 0,
      fa = 0;
    return lav(sr, 2.6, t => {
      const h = r() * 2 - 1;
      a += (h - a) * (0.42 * Math.exp(-t * 16) + 0.035);
      b += (h - b) * 0.012;
      fa += (6.283 * (34 + v * 5 + 75 * Math.exp(-t * 20))) / sr;
      return (
        a * Math.exp(-t * 9) * 1.5 +
        b * 7 * Math.exp(-t * 2.3) +
        Math.sin(fa) * Math.exp(-t * 6.5) * 0.95 +
        h * Math.exp(-t * 260) * 0.8
      );
    });
  }
  function knitren(sr) {
    const r = KL.terning(808),
      n = Math.floor(sr * 2.8),
      a = new Float32Array(n);
    for (let k = 0; k < 330; k++) {
      const i0 = Math.floor(Math.pow(r(), 0.8) * (n - 900)),
        s = 0.2 + r() * 0.8;
      for (let i = 0; i < 700; i++) a[i0 + i] += (r() * 2 - 1) * s * Math.exp(-i / 55);
    }
    return normal(a);
  }

  KL.Lyd = {
    ctx: null,
    lyde: {},
    niveau: { klokker: 1, folk: 0.75, fyr: 0.7 },
    daempet: false,
    anlaeg: 0, // ekstra forsinkelse i tv eller højttaler, som brugeren selv angiver (ms)
    planlagt: new Map(),
    klar: false,
    async start(vis = () => {}) {
      if (this.ctx) return this.ctx.resume();
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      const ctx = (this.ctx = new C({ latencyHint: 'interactive' })),
        sr = ctx.sampleRate;
      ctx.resume();
      const pause = () => new Promise(r => setTimeout(r, 0)),
        buf = (data, rate = sr) => {
          const l = Array.isArray(data) ? data : [data],
            b = ctx.createBuffer(l.length, l[0].length, rate);
          l.forEach((x, i) => b.getChannelData(i).set(x));
          return b;
        },
        gain = (v, til) => {
          const g = ctx.createGain();
          g.gain.value = v;
          if (til) g.connect(til);
          return g;
        };
      this.hoved = gain(this.daempet ? 0 : 0.9);
      const komp = ctx.createDynamicsCompressor();
      komp.threshold.value = -14;
      komp.ratio.value = 3.2;
      komp.attack.value = 0.006;
      komp.release.value = 0.35;
      komp.connect(this.hoved).connect(ctx.destination);
      const conv = ctx.createConvolver();
      conv.buffer = buf([rum(sr, 0), rum(sr, 1)]);
      conv.connect(gain(0.9, komp));
      this.bus = {};
      for (const [k, vaad] of [
        ['klokker', 0.42],
        ['folk', 0.12],
        ['fyr', 0.3],
      ]) {
        const b = gain(this.niveau[k]);
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 16000;
        b.connect(f);
        const toer = gain(1, komp),
          send = gain(vaad, conv);
        f.connect(toer);
        f.connect(send);
        this.bus[k] = { ind: b, filter: f, toer, send, vaad };
      }
      vis('Støber klokkerne');
      for (const [id, k] of Object.entries(KL.Melodi.KLOKKER)) {
        this.lyde[id] = buf(klokkelyd(k.hz, k.vaegt, sr));
        await pause();
      }
      vis('Tænder lunterne');
      this.lyde.brag = [];
      for (let i = 0; i < 5; i++) {
        this.lyde.brag.push(buf(brag(sr, i)));
        await pause();
      }
      this.lyde.knitren = buf(knitren(sr));
      let fa = 0,
        q = KL.terning(3);
      this.lyde.hyl = buf(
        lav(sr, 1.3, t => {
          fa +=
            (6.283 * (1500 + 1900 * Math.sin(Math.min(1, t / 1.1) * 1.9) + 60 * Math.sin(t * 90))) /
            sr;
          return (
            (Math.sin(fa) + 0.3 * (q() - 0.5)) *
            Math.min(1, t * 20) *
            Math.exp(-t * 1.4) *
            Math.min(1, (1.3 - t) * 6)
          );
        })
      );
      let a = 0;
      this.lyde.affyring = buf(
        lav(sr, 0.7, t => {
          a += (q() * 2 - 1 - a) * 0.05;
          return (
            a * 4 * Math.exp(-t * 10) + Math.sin(6.283 * (62 * t - 20 * t * t)) * Math.exp(-t * 14)
          );
        })
      );
      vis('Samler folk på pladsen');
      const vr = 24000,
        st = (sek, antal, fro, art) => [
          stemmer(vr, sek, antal, fro, art),
          stemmer(vr, sek, antal, fro + 1, art),
        ];
      this.lyde.snak = buf(st(9, 34, 10, 'snak'), vr);
      await pause();
      this.lyde.jubel = buf(st(7, 34, 20, 'jubel'), vr);
      await pause();
      this.lyde.raab = buf(st(0.8, 40, 30, 'raab'), vr);
      const ring = (b, v) => {
        const s = ctx.createBufferSource(),
          g = gain(v, this.bus.folk.ind);
        s.buffer = b;
        s.loop = true;
        s.connect(g);
        s.start();
        return g.gain;
      };
      this.snak = ring(this.lyde.snak, 0.3);
      this.jubelstyrke = ring(this.lyde.jubel, 0);
      this.klar = true;
    },
    // Omregner stopur til lydkortets ur. Browseren oplyser, hvad der lige nu kommer ud af højttaleren,
    // så forsinkelsen i lydkortet bliver trukket fra.
    vedPerf(ms) {
      const c = this.ctx,
        o = c.getOutputTimestamp?.();
      const t =
        o && o.performanceTime > 0 && o.contextTime > 0
          ? o.contextTime + (ms - o.performanceTime) / 1000
          : c.currentTime +
            (ms - performance.now()) / 1000 -
            (c.outputLatency || c.baseLatency || 0);
      return t - this.anlaeg / 1000;
    },
    // Lægger de slag i kø, der kommer inden for det næste sekund
    klokker(slag) {
      if (!this.klar || this.ctx.state !== 'running') return;
      const nu = KL.Ur.nu();
      for (const s of slag) {
        const om = s.epoke - nu;
        if (om > 1200 || om < -120) continue;
        const id = s.epoke + s.k;
        if (this.planlagt.has(id)) continue;
        const t = Math.max(this.vedPerf(KL.Ur.perf(s.epoke)), this.ctx.currentTime),
          q = this.ctx.createBufferSource(),
          g = this.ctx.createGain();
        q.buffer = this.lyde[s.k];
        g.gain.value = s.k === 'T' ? 0.95 : 0.62;
        q.connect(g).connect(this.bus.klokker.ind);
        q.start(t);
        this.planlagt.set(id, q);
        q.onended = () => this.planlagt.delete(id);
      }
    },
    stopKlokker() {
      for (const q of this.planlagt.values())
        try {
          q.stop();
        } catch {
          /* var ikke begyndt */
        }
      this.planlagt.clear();
    },
    antalFyr: 0,
    fyr(art, dist, pan, st) {
      if (!this.klar || this.ctx.state !== 'running' || this.antalFyr > 26) return;
      const c = this.ctx,
        q = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain(),
        p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(),
        l = this.lyde[art];
      q.buffer = Array.isArray(l) ? l[Math.floor(Math.random() * l.length)] : l;
      q.playbackRate.value =
        (0.85 + Math.random() * 0.35) * (art === 'brag' ? 1.12 - st * 0.18 : 1);
      f.type = 'lowpass';
      f.frequency.value = Math.max(260, 15000 * Math.exp(-dist / 260));
      const v =
        { brag: 1.25, knitren: 0.5, hyl: 0.16, affyring: 0.5 }[art] *
        st *
        Math.min(1.1, 105 / (dist + 25));
      if (v < 0.02) return;
      g.gain.value = v;
      if (p.pan) p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      q.connect(f).connect(g).connect(p).connect(this.bus.fyr.ind);
      // Lyden er 343 meter i sekundet om at nå frem. Derfor kommer braget efter lyset.
      q.start(c.currentTime + dist / 343 + (art === 'knitren' ? 0.7 : 0));
      this.antalFyr++;
      q.onended = () => this.antalFyr--;
    },
    raab() {
      if (!this.klar) return;
      const q = this.ctx.createBufferSource(),
        g = this.ctx.createGain();
      q.buffer = this.lyde.raab;
      g.gain.value = 0.85;
      q.connect(g).connect(this.bus.folk.ind);
      q.start();
    },
    // naer: 0 langt væk, 1 lige ved klokkerne. folk: 0..1 for nærhed til mængden.
    miljoe(naer, folk, jubel, snak = 1) {
      if (!this.klar) return;
      const t = this.ctx.currentTime,
        s = (p, v) => p.setTargetAtTime(v, t, 0.35);
      const n = this.niveau;
      s(this.bus.klokker.ind.gain, n.klokker * (0.62 + 0.38 * naer));
      s(this.bus.klokker.filter.frequency, 3800 + 13000 * naer);
      s(this.bus.klokker.send.gain, 0.52 - 0.3 * naer);
      s(this.bus.folk.ind.gain, n.folk * (0.16 + 0.84 * folk));
      s(this.bus.folk.filter.frequency, 1500 + 9000 * folk);
      s(this.bus.fyr.ind.gain, n.fyr);
      s(this.snak, 0.42 * snak * (1 - jubel * 0.5));
      s(this.jubelstyrke, jubel * 0.6);
    },
    slukket(v) {
      this.daempet = v;
      if (this.ctx) this.hoved.gain.setTargetAtTime(v ? 0 : 0.9, this.ctx.currentTime, 0.05);
    },
    proev: { klokkelyd, stemmer, brag },
  };
})();

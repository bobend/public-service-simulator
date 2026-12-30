// Kameraer: droner, kran og faste kameraer. Automatikken klipper efter klokkerne, som en billedproducer ville gøre.
(() => {
  const T = window.THREE,
    KL = window.KL;
  const V = (x, y, z) => new T.Vector3(x, y, z),
    bloed = t => t * t * (3 - 2 * t),
    lerp = (a, b, t) => a.clone().lerp(b, t);
  const TX = -31,
    TZ = -48;

  // f(u, t): u går fra 0 til 1 gennem klippet, t er sekunder. Svaret er sted, mål og brændvidde (som synsvinkel).
  const SKUD = {
    plads: {
      navn: 'Drone over pladsen',
      tid: 15,
      f: u => [
        lerp(V(34, 9, 122), V(8, 19, 66), bloed(u)),
        lerp(V(-14, 26, -10), V(-17, 42, -20), u),
        46,
      ],
      folk: 0.8,
      naer: 0.25,
    },
    fugl: {
      navn: 'Højt over byen',
      tid: 15,
      f: u => [
        lerp(V(86, 104, 150), V(40, 62, 136), bloed(u)),
        lerp(V(-12, 34, 0), V(-20, 66, -30), bloed(u)),
        54,
      ],
      folk: 0.25,
      naer: 0.2,
    },
    ur: {
      navn: 'Tårnuret',
      tid: 11,
      f: u => [
        lerp(V(TX + 12.5, 52.8, -14.5), V(TX + 5.8, 56.8, -21.5), bloed(u)),
        V(TX, 56.3, TZ + 5),
        34,
      ],
      folk: 0.12,
      naer: 0.75,
    },
    klokker: {
      navn: 'Klokkestokværket',
      tid: 13,
      f: u => [
        lerp(V(TX - 0.45, 74.3, TZ + 4.02), V(TX + 0.45, 74.08, TZ + 3.72), bloed(u)),
        V(TX, 74.6, TZ - 0.35),
        63,
      ],
      folk: 0.05,
      naer: 1,
    },
    kreds: {
      navn: 'Drone om tårnet',
      tid: 17,
      f: u => {
        const a = 1.05 - u * 1.35;
        return [V(TX + Math.sin(a) * 56, 60 + u * 14, TZ + Math.cos(a) * 56), V(TX, 78, TZ), 56];
      },
      folk: 0.15,
      naer: 0.6,
    },
    folk: {
      navn: 'Midt i mængden',
      tid: 12,
      f: (u, t) => [
        lerp(V(-3, 2.9, 83), V(-7, 3.2, 74), u).add(
          V(Math.sin(t * 1.3) * 0.05, Math.sin(t * 2.1) * 0.03, 0)
        ),
        lerp(V(-17, 23, 0), V(-23, 33, -20), u),
        56,
      ],
      folk: 1,
      naer: 0.15,
    },
    hen: {
      navn: 'Lavt hen over hovederne',
      tid: 13,
      f: u => [
        lerp(V(-34, 4.6, 112), V(-31, 5.6, 32), u),
        lerp(V(-14, 17, 10), V(-20, 27, -10), u),
        54,
      ],
      folk: 1,
      naer: 0.2,
    },
    tag: {
      navn: 'Fra rådhusets tag',
      tid: 14,
      f: u => [
        lerp(V(-13, 34, -9), V(7, 31, 1), bloed(u)),
        lerp(V(-4, 12, 60), V(5, 14, 66), u),
        58,
      ],
      folk: 0.7,
      naer: 0.45,
    },
    trae: {
      navn: 'Juletræet',
      tid: 12,
      f: u => {
        const a = 0.75 - u * 0.55;
        return [
          V(9 + Math.sin(a) * 33, 6.5 + u * 5, 40 + Math.cos(a) * 33),
          V(2, 15 + u * 5, 26),
          52,
        ];
      },
      folk: 0.9,
      naer: 0.2,
    },
  };

  const RUNDE = ['plads', 'kreds', 'folk', 'fugl', 'trae', 'ur', 'tag', 'hen'],
    FEST = ['fugl', 'plads', 'kreds', 'folk', 'tag', 'hen', 'trae', 'fugl', 'ur'];

  KL.Kamera = function Kamera(kamera, laerred) {
    let id = 'plads',
      start = 0,
      laengde = 15,
      auto = true,
      rn = 0,
      fase = '';
    const fri = { p: V(24, 16, 96), gir: 0.3, haeld: 0.12, fart: V(0, 0, 0), fov: 50 },
      taster = new Set(),
      maal = V(0, 0, 0);
    const skift = (n, t, l) => {
      id = n;
      start = t;
      laengde = l || SKUD[n]?.tid || 15;
    };
    // Hvilken del af forløbet er vi i?
    function instruktion(nu, k) {
      const s = (k.start - nu) / 1000;
      if (s > 0 && s < 5.5) return ['ur', 'ur'];
      if (s >= 5.5 && s < 13) return ['optakt', 'folk'];
      if (s >= 13 && s < 26) return ['bred', 'plads'];
      if (nu >= k.start && nu < k.slut) {
        const i = (nu - k.start) / 1000;
        if (k.timeslag === null) return i < 9 ? ['kvart', 'klokker'] : ['runde', null];
        if (nu < k.timeslag)
          return i < 7.5
            ? ['jubel', k.midnat ? 'fugl' : 'klokker']
            : ['forslag', k.midnat ? 'klokker' : 'kreds'];
        const j = (nu - k.timeslag) / 1000;
        if (j < 11) return ['slag1', 'klokker'];
        if (j < 22) return ['slag2', 'plads'];
        const sang = k.slag.find(x => x.sang);
        if (sang && nu > sang.epoke - 1500)
          return nu < sang.epoke + 11000
            ? ['sang1', 'klokker']
            : nu < sang.epoke + 24000
              ? ['sang2', 'kreds']
              : ['sang3', 'fugl'];
        return ['slag3', 'tag'];
      }
      return ['runde', null];
    }
    laerred.addEventListener('pointerdown', e => {
      if (id !== 'fri') return;
      laerred.setPointerCapture(e.pointerId);
      const flyt = q => {
        fri.gir += q.movementX * 0.0035;
        fri.haeld = Math.max(-1.35, Math.min(1.35, fri.haeld + q.movementY * 0.003));
      };
      laerred.addEventListener('pointermove', flyt);
      const slip = () => laerred.removeEventListener('pointermove', flyt);
      laerred.addEventListener('pointerup', slip, { once: true });
      laerred.addEventListener('pointercancel', slip, { once: true });
    });
    laerred.addEventListener(
      'wheel',
      e => id === 'fri' && (fri.fov = Math.max(14, Math.min(80, fri.fov + e.deltaY * 0.02))),
      { passive: true }
    );
    const styr = [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'KeyQ',
      'KeyE',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ShiftLeft',
    ];
    addEventListener('keydown', e => id === 'fri' && styr.includes(e.code) && taster.add(e.code));
    addEventListener('keyup', e => taster.delete(e.code));
    addEventListener('blur', () => taster.clear());

    const ud = {
      SKUD,
      get id() {
        return id;
      },
      get auto() {
        return auto;
      },
      vaelg(n, t) {
        if (n === 'auto') {
          auto = true;
          fase = '';
          return;
        }
        auto = false;
        if (n === 'fri') {
          fri.p.copy(kamera.position);
          const d = maal.clone().sub(kamera.position).normalize();
          fri.gir = Math.atan2(-d.x, -d.z);
          fri.haeld = Math.asin(d.y);
          fri.fov = kamera.fov;
          fri.fart.set(0, 0, 0);
        }
        skift(n, t);
      },
      styrFri: taster,
      koer(t, dt, nu, k) {
        if (auto) {
          const [f, o] = instruktion(nu, k);
          if (f !== fase) {
            fase = f;
            if (o) skift(o, t);
            else skift(RUNDE[rn++ % RUNDE.length], t);
          } else if (t - start > laengde) {
            const l = nu - k.start > 0 && nu - k.start < 9e5 && k.midnat ? FEST : RUNDE;
            if (!o) skift(l[rn++ % l.length], t);
            else start = t - laengde; // bliv i det sidste billede, til fasen skifter
          }
        } else if (id !== 'fri' && t - start > laengde * 2) start = t;
        if (id === 'fri') {
          const s = (taster.has('ShiftLeft') ? 42 : 14) * dt * 3,
            c = Math.cos(fri.gir),
            q = Math.sin(fri.gir),
            h = (a, b) => (taster.has(a) || taster.has(b) ? 1 : 0),
            frem = h('KeyW', 'ArrowUp') - h('KeyS', 'ArrowDown'),
            hoejre = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft'),
            op = h('KeyE') - h('KeyQ');
          fri.fart.x += (-q * frem + c * hoejre) * s;
          fri.fart.z += (-c * frem - q * hoejre) * s;
          fri.fart.y += (op + Math.sin(fri.haeld) * frem) * s;
          fri.fart.multiplyScalar(Math.exp(-dt * 2.4));
          fri.p.addScaledVector(fri.fart, dt);
          fri.p.y = Math.max(2, Math.min(260, fri.p.y));
          fri.p.x = Math.max(-330, Math.min(330, fri.p.x));
          fri.p.z = Math.max(-330, Math.min(330, fri.p.z));
          kamera.position.copy(fri.p);
          maal
            .set(-q * Math.cos(fri.haeld), Math.sin(fri.haeld), -c * Math.cos(fri.haeld))
            .multiplyScalar(40)
            .add(fri.p);
          kamera.fov = fri.fov;
        } else {
          const u0 = (t - start) / laengde,
            // Et fastholdt kamera flyver frem og tilbage, så billedet ikke fryser
            u = auto ? Math.min(1, u0) : 1 - Math.abs(1 - (u0 % 2)),
            [p, m, f] = SKUD[id].f(u, t);
          // Vind i dronen
          const v = id === 'klokker' || id === 'folk' ? 0.02 : 0.16;
          p.x += (Math.sin(t * 0.71) + Math.sin(t * 1.63) * 0.4) * v;
          p.y += (Math.sin(t * 0.53 + 1) + Math.sin(t * 1.37) * 0.4) * v;
          kamera.position.copy(p);
          maal.copy(m);
          kamera.fov = f;
        }
        // Høje, smalle skærme skal stadig se det samme udsnit i bredden
        if (kamera.aspect < 1.35)
          kamera.fov = Math.min(
            92,
            (2 *
              Math.atan(
                Math.tan((kamera.fov * Math.PI) / 360) * Math.min(1.9, 1.35 / kamera.aspect)
              ) *
              180) /
              Math.PI
          );
        kamera.up.set(Math.sin(t * 0.37) * 0.006, 1, 0);
        kamera.lookAt(maal);
        kamera.updateProjectionMatrix();
        const s = SKUD[id];
        if (s) return { naer: s.naer, folk: s.folk };
        const dk = kamera.position.distanceTo(V(TX, 74, TZ));
        return {
          naer: Math.max(0.1, 1 - dk / 130),
          folk: Math.max(0.05, 1 - (kamera.position.y - 2) / 70),
        };
      },
    };
    return ud;
  };
  KL.SKUD = SKUD;
})();

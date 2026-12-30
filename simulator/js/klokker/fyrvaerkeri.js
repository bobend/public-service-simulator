// Fyrværkeri, røg, stjernekastere og konfetti. Hver stjerne er ét bånd, som grafikkortet selv flytter,
// så processoren kun arbejder, når noget bliver tændt.
(() => {
  const T = window.THREE,
    KL = window.KL;
  const LED = 9;

  KL.Fyr = function Fyr(scene, kval, hoer) {
    const N = kval.stjerner,
      r = KL.terning(2027);
    const g = new T.InstancedBufferGeometry(),
      base = [],
      idx = [];
    for (let i = 0; i < LED; i++) base.push(i / (LED - 1), -1, 0, i / (LED - 1), 1, 0);
    for (let i = 0; i < LED - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(base, 3));
    g.setIndex(idx);
    const at = (navn, n) => {
      const a = new T.InstancedBufferAttribute(
        new Float32Array(N * n).fill(navn === 'iTid' ? -999 : 0),
        n
      );
      a.setUsage(T.DynamicDrawUsage);
      g.setAttribute(navn, a);
      return a;
    };
    const aP = at('iPos', 3),
      aV = at('iFart', 3),
      aT = at('iTid', 4), // start, levetid, hale, bredde
      aF = at('iFarve', 3),
      aX = at('iArt', 4); // modstand, tyngde, blink, slutfarve
    g.instanceCount = N;
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      uniforms: { uTid: KL.BLITZ.uTid, uHoejde: { value: 720 } },
      vertexShader: `
        attribute vec3 iPos,iFart,iFarve; attribute vec4 iTid,iArt; uniform float uTid,uHoejde;
        varying vec4 vF; varying float vT;
        vec3 sted(float t){ float k=iArt.x; float e=(1.-exp(-k*t))/k;
          return iPos+iFart*e-vec3(0.,1.,0.)*iArt.y/k*(t-e)+vec3(.9,0.,.25)*max(t-.8,0.)*.8; }
        float hh(float n){ return fract(sin(n)*43758.5453); }
        void main(){
          float al=uTid-iTid.x, liv=al/iTid.y;
          vT=position.y; vF=vec4(0.);
          if(al<0.||liv>1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
          float t=max(al-position.x*min(iTid.z,al),0.);
          vec4 a=projectionMatrix*modelViewMatrix*vec4(sted(t),1.);
          vec4 b=projectionMatrix*modelViewMatrix*vec4(sted(t+.03),1.);
          float asp=projectionMatrix[1][1]/projectionMatrix[0][0];
          vec2 d=(b.xy/max(b.w,.1)-a.xy/max(a.w,.1))*vec2(asp,1.); float l=length(d);
          d=l>1e-6?d/l:vec2(0.,1.);
          float px=iTid.w*projectionMatrix[1][1]*uHoejde/max(a.w,1.); float br=max(px,1.5);
          vec2 q=vec2(-d.y,d.x)*position.y*br/uHoejde; if(position.x==0.) q+=d*br/uHoejde;
          a.xy+=q*vec2(1./asp,1.)*a.w; gl_Position=a;
          float id=dot(iPos,vec3(1.3,7.1,3.7))+dot(iFart,vec3(11.,3.,17.));
          float bl=iArt.z>0.?step(1.-mix(1.,.38,smoothstep(.25,.6,liv)),hh(floor(uTid*22.+hh(id)*9.)+id))*(1.+iArt.z):1.;
          float ned=pow(1.-liv,1.35)*bl*min(1.,px/1.5+.12)*(iTid.z>.45?1.:mix(.05,1.,smoothstep(.04,.38,al)));
          vec3 c=mix(vec3(1.,.93,.8)*1.3,iFarve,smoothstep(0.,.10,liv));
          c=mix(c,vec3(1.,.42,.12)*.5,smoothstep(.55,1.,liv)*iArt.w);
          float hale=position.x; vec3 h=mix(c,mix(iFarve,vec3(1.,.45,.13),.55),hale);
          vF=vec4(h*ned*pow(1.-hale,1.6)*6.5,1.);
        }`,
      fragmentShader: `varying vec4 vF; varying float vT; void main(){ gl_FragColor=vec4(vF.rgb*exp(-vT*vT*3.2),1.); }`,
    });
    const net = new T.Mesh(g, m);
    net.frustumCulled = false;
    net.renderOrder = 6;
    scene.add(net);

    let naeste = 0,
      nyFra = -1,
      nyAntal = 0;
    function stjerne(p, v, t, liv, hale, br, f, k, ty, bl = 0, ember = 1) {
      const i = naeste;
      naeste = (naeste + 1) % N;
      aP.setXYZ(i, p.x, p.y, p.z);
      aV.setXYZ(i, v[0], v[1], v[2]);
      aT.setXYZW(i, t, liv, hale, br);
      aF.setXYZ(i, f[0], f[1], f[2]);
      aX.setXYZW(i, k, ty, bl, ember);
      if (nyFra < 0) nyFra = i;
      nyAntal++;
    }

    // --- Røg ---------------------------------------------------------------------
    const RN = kval.roeg,
      rg = new T.InstancedBufferGeometry();
    rg.setAttribute(
      'position',
      new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)
    );
    rg.setIndex([0, 1, 2, 0, 2, 3]);
    const rP = new T.InstancedBufferAttribute(new Float32Array(RN * 4), 4),
      rT = new T.InstancedBufferAttribute(new Float32Array(RN * 4).fill(-999), 4);
    rg.setAttribute('iPos', rP);
    rg.setAttribute('iTid', rT);
    rg.instanceCount = RN;
    const rm = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { ...KL.BLITZ },
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iPos,iTid; uniform float uTid; varying vec2 vU; varying float vA; varying vec3 vP; varying float vS;
        void main(){ float al=uTid-iTid.x, l=al/iTid.y; vU=position.xy; vS=iTid.z;
          if(al<0.||l>1.){ gl_Position=vec4(2.,2.,2.,1.); return; }
          float s=iPos.w*(.45+1.5*sqrt(l)); vec3 c=iPos.xyz+vec3(2.1,.25,.6)*al;
          float v=iTid.z*6.28+al*.05; vec2 q=mat2(cos(v),-sin(v),sin(v),cos(v))*position.xy*s;
          vec4 p=viewMatrix*vec4(c,1.); vA=smoothstep(0.,.05,l)*pow(1.-l,1.5)*iTid.w*smoothstep(8.,45.,-p.z); vP=c; p.xy+=q; gl_Position=projectionMatrix*p; }`,
      fragmentShader: `varying vec2 vU; varying float vA,vS; varying vec3 vP; uniform float uTid; ${KL.STOEJ}${KL.BLITZGLSL}
        void main(){ float d=length(vU); if(d>1.||vA<=0.) discard;
          vec3 q=vec3(vU*1.9,vS*40.+uTid*.03); float n=ks(q)*.55+ks(q*2.3)*.3+ks(q*5.1)*.15;
          float a=smoothstep(1.,.15,d+(1.-n)*.75-.2)*vA;
          vec3 l=blitz(vP,normalize(vec3(vU,.6)))*.30+vec3(.026,.018,.014);
          gl_FragColor=vec4(l*a,a*.62); }`,
    });
    const roeg = new T.Mesh(rg, rm);
    roeg.frustumCulled = false;
    roeg.renderOrder = 5;
    scene.add(roeg);
    let rn = 0;
    function puf(p, str, t, liv, taet) {
      rP.setXYZW(rn, p.x, p.y, p.z, str);
      rT.setXYZW(rn, t, liv, r(), taet);
      rn = (rn + 1) % RN;
      rP.needsUpdate = rT.needsUpdate = true;
    }

    // --- Skæret fra sprængningerne --------------------------------------------------
    const blitz = Array.from({ length: 5 }, () => ({
      p: new T.Vector3(),
      f: [0, 0, 0],
      t: -99,
      liv: 1,
      s: 0,
    }));
    let bn = 0;
    function glimt(p, f, t, liv, s) {
      const svag = blitz.reduce(
        (a, b, i) => {
          const l = b.s * Math.max(0, 1 - (t - b.t) / b.liv);
          return l < a[1] ? [i, l] : a;
        },
        [bn, Infinity]
      );
      bn = svag[0];
      Object.assign(blitz[bn], { t, liv, s, f });
      blitz[bn].p.copy(p);
    }

    const FARVER = {
      guld: [1, 0.6, 0.2],
      hvid: [1, 0.92, 0.82],
      roed: [1, 0.13, 0.09],
      groen: [0.2, 1, 0.28],
      blaa: [0.2, 0.38, 1],
      violet: [0.68, 0.22, 1],
      rosa: [1, 0.28, 0.5],
      cyan: [0.2, 0.85, 1],
      citron: [0.85, 1, 0.22],
    };
    const FN = Object.keys(FARVER),
      kug = () => {
        const z = r() * 2 - 1,
          a = r() * 6.283,
          q = Math.sqrt(1 - z * z);
        return [q * Math.cos(a), z, q * Math.sin(a)];
      };
    const p0 = new T.Vector3();

    // Et bombeskud springer. st er størrelsen: 1 er en almindelig bombe med 45 meters radius.
    function spraeng(p, type, st, t, stille) {
      const f1 = FARVER[FN[Math.floor(r() * FN.length)]],
        f2 = FARVER[FN[Math.floor(r() * FN.length)]],
        n =
          Math.round(
            kval.taethed *
              (stille ? 0.3 : 1) *
              { pil: 210, palme: 26, ring: 70, knitre: 130, strobe: 90, dobbelt: 200 }[type] || 0
          ) || Math.round(kval.taethed * (stille ? 0.3 : 1) * 170);
      const s = (a, b = 0) => {
        const d = kug(),
          v = (a + r() * b) * st;
        return [d[0] * v, d[1] * v, d[2] * v];
      };
      const br = 0.17 * Math.sqrt(st);
      let lys = f1,
        varighed = 1.1;
      if (type === 'pil') {
        lys = FARVER.guld;
        varighed = 2.4;
        for (let i = 0; i < n; i++)
          stjerne(p, s(46, 9), t, 3.4 + r() * 1.5, 1.35, br, [1, 0.55, 0.17], 1.25, 7.5, 0, 0.4);
      } else if (type === 'palme') {
        lys = FARVER.guld;
        for (let i = 0; i < n; i++)
          stjerne(p, s(58, 10), t, 2.3 + r() * 0.6, 0.85, br * 2, [1, 0.62, 0.22], 1.1, 9, 0, 0.8);
      } else if (type === 'ring') {
        const a = kug(),
          ax = new T.Vector3(...a),
          u = new T.Vector3(a[1], -a[0], 0.01).normalize(),
          w = ax.clone().cross(u);
        for (let i = 0; i < n; i++) {
          const v = (i / n) * 6.283,
            q = 58 * st;
          stjerne(
            p,
            [0, 1, 2].map(
              j => (u.getComponent(j) * Math.cos(v) + w.getComponent(j) * Math.sin(v)) * q
            ),
            t,
            1.7 + r() * 0.3,
            0.2,
            br * 1.2,
            f1,
            1.5,
            6
          );
        }
        for (let i = 0; i < n / 2; i++) stjerne(p, s(24, 6), t, 1.5, 0.12, br, f2, 1.5, 6);
      } else if (type === 'knitre') {
        lys = FARVER.hvid;
        varighed = 2;
        for (let i = 0; i < n; i++)
          stjerne(p, s(20, 44), t, 1.6 + r() * 1.6, 0.1, br * 1.1, [1, 0.8, 0.5], 1.5, 5, 2.4);
      } else if (type === 'strobe') {
        lys = FARVER.hvid;
        varighed = 2.4;
        for (let i = 0; i < n; i++)
          stjerne(p, s(14, 40), t, 2.6 + r() * 1.4, 0.02, br * 1.7, FARVER.hvid, 1.6, 3.2, 3.5, 0);
      } else if (type === 'dobbelt') {
        for (let i = 0; i < n; i++)
          i % 3
            ? stjerne(p, s(66, 4), t, 1.9 + r() * 0.5, 0.26, br, f1, 1.6, 6.5)
            : stjerne(p, s(33, 3), t, 1.7 + r() * 0.4, 0.14, br * 1.25, f2, 1.6, 6.5);
      } else {
        // krysantemum og pæon
        const hale = type === 'krys' ? 0.55 : 0.16;
        for (let i = 0; i < n; i++)
          stjerne(
            p,
            s(62, 5),
            t,
            1.8 + r() * 0.7,
            hale,
            br * 1.1,
            f1,
            1.5,
            6.5,
            0,
            type === 'krys' ? 1 : 0.7
          );
      }
      glimt(
        p,
        [lys[0] + 0.25, lys[1] + 0.2, lys[2] + 0.15],
        t,
        varighed,
        (stille ? 0.25 : 1) * st * st * 1.5
      );
      if (!stille || r() < 0.3) puf(p, 24 * st, t, 22, stille ? 0.3 : 0.55);
      hoer('brag', p, st * (stille ? 0.8 : 1), type);
      if (type === 'knitre') hoer('knitren', p, st, type);
    }

    const koe = [];
    // Send en raket fra p op i højden h
    function raket(x, y, z, h, type, st, t, stille) {
      const tid = 1.35 + h / 190,
        k = 0.55,
        gr = 9.8,
        e = (1 - Math.exp(-k * tid)) / k,
        vy = (h + (gr / k) * (tid - e)) / e,
        vx = (r() - 0.5) * 14,
        vz = (r() - 0.5) * 14;
      p0.set(x, y, z);
      stjerne(p0, [vx, vy, vz], t, tid * 1.04, 0.5, 0.16, [1, 0.62, 0.28], k, gr, 0.3);
      if (!stille) hoer('affyring', p0, st, type);
      if (r() < 0.16 && !stille) hoer('hyl', p0, st, type);
      koe.push({ t: t + tid, p: new T.Vector3(x + vx * e, y + h, z + vz * e), type, st, stille });
    }
    // Springvand af guld fra tagkanten
    function vifte(x, y, z, t, antal, f = FARVER.guld, bred = 1) {
      p0.set(x, y, z);
      for (let i = 0; i < antal; i++) {
        const a = ((i / (antal - 1)) * 2 - 1) * 0.6 * bred,
          v = 34 + r() * 5;
        stjerne(
          p0,
          [Math.sin(a) * v, Math.cos(a) * v, (r() - 0.5) * 4],
          t + Math.abs(a) * 0.12,
          1.7 + r() * 0.4,
          0.4,
          0.13,
          f,
          0.7,
          9.8,
          0.4
        );
      }
      glimt(p0, f, t, 0.9, 0.25);
      hoer('affyring', p0, 0.8);
    }

    const TYPER = [
        'krys',
        'krys',
        'paeon',
        'paeon',
        'dobbelt',
        'dobbelt',
        'pil',
        'pil',
        'palme',
        'ring',
        'knitre',
        'strobe',
      ],
      STEDER = [
        [-95, -150],
        [-40, -165],
        [20, -160],
        [70, -140],
        [130, -70],
        [-120, -60],
        [120, 10],
      ];
    let tNaer = 0,
      tFjern = 0,
      tVifte = 0,
      sidstT = 0;
    const lysP = Array.from({ length: 3 }, () => {
      const l = new T.PointLight('#fff', 0, 0, 1.1);
      scene.add(l);
      return l;
    });

    return {
      raket,
      spraeng,
      vifte,
      materiale: m,
      // styrke 0..1. salut er sand i minutterne efter midnat.
      koer(t, styrke, salut) {
        const dt = Math.min(0.1, Math.max(0, t - sidstT));
        sidstT = t;
        if (styrke > 0) {
          tNaer -= dt * (salut ? 1.9 : 0.16 + styrke * 0.75) * styrke;
          if (tNaer <= 0) {
            tNaer = 0.25 + r() * 0.55;
            const antal = salut ? 1 + Math.floor(r() * 3) : 1,
              ty = TYPER[Math.floor(r() * TYPER.length)],
              s = STEDER[Math.floor(r() * STEDER.length)];
            for (let i = 0; i < antal; i++)
              raket(
                s[0] + (r() - 0.5) * 60,
                4,
                s[1] + (r() - 0.5) * 30,
                95 + r() * 105,
                r() < 0.6 ? ty : TYPER[Math.floor(r() * TYPER.length)],
                0.62 + r() * 0.6,
                t + r() * 0.7
              );
          }
          tFjern -= dt * (0.5 + styrke * (salut ? 4 : 1.7));
          if (tFjern <= 0) {
            tFjern = 0.12 + r() * 0.5;
            const a = r() * 6.283,
              q = 260 + r() * 620;
            raket(
              Math.cos(a) * q,
              14,
              Math.sin(a) * q,
              45 + r() * 75,
              TYPER[Math.floor(r() * TYPER.length)],
              0.34 + r() * 0.36,
              t,
              true
            );
          }
          if (salut) {
            tVifte -= dt;
            if (tVifte <= 0) {
              tVifte = 7 + r() * 7;
              const f = r() < 0.5 ? FARVER.guld : FARVER.hvid;
              [-27, -14, 0, 14, 27].forEach((x, i) =>
                vifte(x, 25, -3, t + i * 0.13, Math.round(15 * kval.taethed) + 4, f)
              );
            }
          }
        }
        for (let i = koe.length - 1; i >= 0; i--)
          if (koe[i].t <= t) {
            const k = koe.splice(i, 1)[0];
            spraeng(k.p, k.type, k.st, t, k.stille);
          }
        if (nyAntal) {
          for (const a of [aP, aV, aT, aF, aX]) {
            const rundt = nyFra + nyAntal > N; // bufferen er begyndt forfra
            a.addUpdateRange(
              rundt ? 0 : nyFra * a.itemSize,
              Math.min(N, rundt ? N : nyAntal) * a.itemSize
            );
            a.needsUpdate = true;
          }
          nyFra = -1;
          nyAntal = 0;
        }
        // Skær på huse, mennesker og røg
        let gr = 0,
          gg = 0,
          gb = 0;
        blitz.forEach((b, i) => {
          const l = Math.min(1, Math.max(0, (t - b.t) / b.liv)),
            v = b.s * Math.pow(1 - l, 1.8) * (0.86 + 0.14 * Math.sin(t * 47 + i * 9));
          KL.BLITZ.uBlitzP.value[i].set(b.p.x, b.p.y, b.p.z, v * 0.85);
          KL.BLITZ.uBlitzF.value[i].set(...b.f);
          gr += b.f[0] * v;
          gg += b.f[1] * v;
          gb += b.f[2] * v;
          if (lysP[i]) {
            lysP[i].position.copy(b.p);
            lysP[i].color.setRGB(...b.f);
            lysP[i].intensity = v * 190;
          }
        });
        KL.BLITZ.uGloed.value.set(gr * 0.026, gg * 0.026, gb * 0.026);
      },
      puf,
    };
  };

  // Konfetti over pladsen ved midnat
  KL.Konfetti = function Konfetti(scene, antal) {
    const g = new T.InstancedBufferGeometry(),
      q = new T.PlaneGeometry(0.11, 0.2);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    const r = KL.terning(99),
      a = new Float32Array(antal * 4),
      f = new Float32Array(antal * 3),
      F = [
        [1, 0.66, 0.2],
        [1, 0.95, 0.86],
        [0.72, 0.06, 0.14],
        [1, 0.8, 0.42],
      ];
    for (let i = 0; i < antal; i++) {
      a.set([(r() - 0.5) * 96, r() * 34, 8 + r() * 104, r()], i * 4);
      f.set(F[Math.floor(r() * 4)], i * 3);
    }
    g.setAttribute('iPos', new T.InstancedBufferAttribute(a, 4));
    g.setAttribute('iFarve', new T.InstancedBufferAttribute(f, 3));
    g.instanceCount = antal;
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { ...KL.BLITZ, uStart: { value: -999 } },
      vertexShader: `attribute vec4 iPos; attribute vec3 iFarve; uniform float uTid,uStart; varying vec3 vF; varying vec3 vP; varying vec3 vN;
        void main(){ float t=uTid-uStart-iPos.w*3.; float y=24.+iPos.y-t*(1.2+iPos.w*1.1);
          if(t<0.||y<.02||t>60.){ gl_Position=vec4(2.,2.,2.,1.); return; }
          float a=t*(3.+iPos.w*5.)+iPos.w*40., b=t*(2.+iPos.w*3.);
          mat3 R=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));
          vec3 p=vec3(iPos.x+sin(t*.9+iPos.w*30.)*1.4+t*.35,y,iPos.z+cos(t*.7+iPos.w*20.)*1.2)+R*position;
          vP=p; vN=R*vec3(0.,0.,1.); vF=iFarve; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec3 vF,vP,vN; ${KL.BLITZGLSL} void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vP);
          float gl=pow(abs(dot(n,normalize(v+vec3(.2,.9,.3)))),18.);
          gl_FragColor=vec4(vF*(vec3(.20,.13,.08)+blitz(vP,n)+gl*vec3(1.3,.95,.6)),1.); }`,
    });
    const net = new T.Mesh(g, m);
    net.frustumCulled = false;
    scene.add(net);
    return {
      start: t => {
        m.uniforms.uStart.value = t;
      },
    };
  };
})();

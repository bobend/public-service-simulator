// Samler tid, billede, lyd og betjening i rådhusklokke-simulatoren.
(() => {
  const T = window.THREE,
    KL = window.KL,
    { Tid, Ur, Melodi, Lyd } = KL,
    $ = id => document.getElementById(id),
    to = n => String(n).padStart(2, '0');

  // --- Valg ----------------------------------------------------------------------
  const NOEGLE = 'dps-klokker',
    STD = {
      kvalitet: 'auto',
      fyr: 'auto',
      anker: 'foerste',
      logo: true,
      tid: true,
      skilte: true,
      tekst: false,
      daemp: matchMedia('(prefers-reduced-motion: reduce)').matches,
      klokker: 100,
      folk: 75,
      fyrlyd: 70,
      anlaeg: 0,
      noder: null,
    };
  let gemt = {};
  try {
    gemt = JSON.parse(localStorage.getItem(NOEGLE)) || {};
  } catch {
    /* privat vindue */
  }
  const valg = { ...STD, ...gemt },
    gem = () => {
      try {
        localStorage.setItem(NOEGLE, JSON.stringify(valg));
      } catch {
        /* privat vindue */
      }
    },
    param = new URLSearchParams(location.search);
  const noder = () => (valg.noder ? { ...Melodi.STANDARD, ...valg.noder } : Melodi.STANDARD);

  const KVAL = {
    lav: {
      folk: 2400,
      finefolk: false,
      stjerner: 5000,
      taethed: 0.45,
      roeg: 40,
      by: 430,
      gran: 3000,
      px: 0.8,
      msaa: 0,
      spejl: 0,
      konfetti: 900,
    },
    mellem: {
      folk: 6500,
      finefolk: true,
      stjerner: 10000,
      taethed: 0.8,
      roeg: 90,
      by: 640,
      gran: 7000,
      px: 1,
      msaa: 2,
      spejl: 0.4,
      konfetti: 2200,
    },
    hoej: {
      folk: 11000,
      finefolk: true,
      stjerner: 18000,
      taethed: 1.2,
      roeg: 170,
      by: 900,
      gran: 12000,
      px: 1.6,
      msaa: 4,
      spejl: 0.5,
      konfetti: 4000,
    },
  };

  // --- Billede ---------------------------------------------------------------------
  const laerred = $('billede');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: laerred,
      antialias: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch {
    $('byg').textContent =
      'Din browser kan ikke vise 3D-billedet, fordi WebGL er slået fra. Klokkerne kan stadig spille.';
  }
  const kort = (() => {
    const gl = renderer?.getContext(),
      e = gl?.getExtension('WEBGL_debug_renderer_info');
    return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
  })();
  const oensket = param.get('kvalitet') || valg.kvalitet,
    niveau = KVAL[oensket]
      ? oensket
      : /swiftshader|llvmpipe|software/i.test(kort) || matchMedia('(pointer: coarse)').matches
        ? 'lav'
        : /apple m|nvidia|geforce|radeon (rx|pro)|rtx/i.test(kort)
          ? 'hoej'
          : 'mellem',
    kval = KVAL[niveau];

  let by, fyr, folk, konfetti, kam, kamera, komp, slutpas, spejlRT, spejlKam;
  let skala = 1;
  function maalSkaerm() {
    const b = innerWidth,
      h = innerHeight,
      px =
        Math.min(devicePixelRatio || 1, kval.px * (kval.px < 1 ? 1 : 1.0)) *
        (kval.px < 1 ? kval.px : 1) *
        skala;
    renderer.setPixelRatio(px);
    renderer.setSize(b, h, false);
    komp.setPixelRatio(px);
    komp.setSize(b, h);
    kamera.aspect = b / h;
    fyr.materiale.uniforms.uHoejde.value = (h * px) / 2;
    if (spejlRT) spejlRT.setSize(Math.round(b * px * kval.spejl), Math.round(h * px * kval.spejl));
  }
  function bygBillede() {
    renderer.toneMapping = T.NoToneMapping;
    kamera = new T.PerspectiveCamera(46, innerWidth / innerHeight, 0.5, 4000);
    by = KL.byg(kval);
    fyr = KL.Fyr(by.scene, kval, hoerFyr);
    folk = KL.Folk(by.scene, kval, by.optaget);
    konfetti = KL.Konfetti(by.scene, kval.konfetti);
    kam = KL.Kamera(kamera, laerred);

    // Omgivelser til spejling i guld, klokkebronze og ruder: midnatsblå himmel, varme projektørglimt og bylys
    const m = new T.Scene();
    m.add(
      new T.Mesh(
        new T.SphereGeometry(50, 32, 16),
        new T.ShaderMaterial({
          side: T.BackSide,
          vertexShader:
            'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: `varying vec3 v; void main(){ vec3 d=normalize(v); float a=atan(d.x,d.z);
            vec3 c=mix(vec3(.24,.13,.055),vec3(.025,.045,.095),smoothstep(-.15,.5,d.y));
            float l=pow(max(0.,sin(a*6.)*.5+.5),10.)*exp(-pow((d.y+.04)*7.5,2.)); c+=vec3(1.,.68,.34)*l*4.6;
            float l2=pow(max(0.,cos(a*3.+.6)*.5+.5),14.)*exp(-pow((d.y+.32)*5.,2.)); c+=vec3(1.,.74,.38)*l2*3.4;
            c+=vec3(.45,.62,1.)*pow(max(0.,dot(d,normalize(vec3(.25,.85,.45)))),5.)*.75;
            gl_FragColor=vec4(c,1.); }`,
        })
      )
    );
    const pm = new T.PMREMGenerator(renderer);
    by.scene.environment = pm.fromScene(m, 0.02).texture;
    by.scene.environmentIntensity = 0.85;

    const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: kval.msaa });
    komp = new T.EffectComposer(renderer, rt);
    komp.addPass(new T.RenderPass(by.scene, kamera));
    komp.addPass(new T.UnrealBloomPass(new T.Vector2(256, 256), 0.42, 0.72, 1.0));
    slutpas = new T.ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uTid: { value: 0 },
        uAsp: { value: 1.7 },
        uLys: { value: 1 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      // Filmkurve efter Stephen Hills tilnærmelse af ACES, vignet, let farvebrydning og korn
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uTid,uAsp,uLys; varying vec2 vUv;
        vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
          vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;
          return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
        float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uTid)*43758.5453); }
        void main(){ vec2 d=vUv-.5; float r=dot(d*vec2(uAsp/1.78,1.),d*vec2(uAsp/1.78,1.));
          vec2 k=d*r*.006; vec3 c=vec3(texture2D(tDiffuse,vUv+k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-k).b);
          c=aces(c*1.9*uLys*(1.-r*.85)); c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
          float l=dot(c,vec3(.3,.6,.1)); c+=(h(vUv*913.)-.5)*mix(.035,.014,l); gl_FragColor=vec4(c,1.); }`,
    });
    komp.addPass(slutpas);

    if (kval.spejl) {
      spejlRT = new T.WebGLRenderTarget(4, 4, {
        type: T.HalfFloatType,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      });
      spejlKam = new T.PerspectiveCamera();
      spejlKam.matrixAutoUpdate = false;
      by.spejl.uSpejl.value = spejlRT.texture;
    }
    maalSkaerm();
    addEventListener('resize', maalSkaerm);
  }
  const spejlvend = new T.Matrix4().makeScale(1, -1, 1),
    halv = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1),
    jordplan = new T.Plane(new T.Vector3(0, 1, 0), -0.05);
  function tegnSpejling() {
    // Våde fliser: byen tegnes én gang til, set nedefra. Kun når kameraet er lavt nok til, at det kan ses.
    if (!spejlRT || kamera.position.y > 90 || kam.id === 'klokker') {
      by.spejl.uSpejlS.value = 0;
      return;
    }
    kamera.updateMatrixWorld();
    spejlKam.projectionMatrix.copy(kamera.projectionMatrix);
    // Spejling vender billedet på hovedet. Den ekstra vending holder trekanterne rigtigt orienteret.
    const vend = new T.Matrix4().makeScale(1, -1, 1);
    spejlKam.matrixWorld.multiplyMatrices(spejlvend, kamera.matrixWorld).multiply(vend);
    spejlKam.matrixWorldInverse.copy(spejlKam.matrixWorld).invert();
    spejlKam.matrixWorldAutoUpdate = false;
    // kameraets y er vendt, så teksturen læses med omvendt lodret akse
    const vt = new T.Matrix4().makeScale(1, 1, 1);
    by.spejl.uSpejlM.value
      .copy(halv)
      .multiply(spejlKam.projectionMatrix)
      .multiply(vt)
      .multiply(spejlKam.matrixWorldInverse);
    by.jord.visible = false;
    folk.net.visible = false;
    renderer.clippingPlanes = [jordplan];
    renderer.setRenderTarget(spejlRT);
    renderer.clear();
    renderer.render(by.scene, spejlKam);
    renderer.setRenderTarget(null);
    renderer.clippingPlanes = [];
    by.jord.visible = true;
    folk.net.visible = true;
    by.spejl.uSpejlS.value = 0.9;
  }

  const hoejre = new T.Vector3();
  function hoerFyr(art, p, st) {
    if (!kamera) return;
    const d = p.distanceTo(kamera.position);
    hoejre.set(1, 0, 0).applyQuaternion(kamera.quaternion);
    Lyd.fyr(art, d, p.clone().sub(kamera.position).normalize().dot(hoejre) * 0.9, st);
  }

  // --- Forløb --------------------------------------------------------------------------
  let koerer = false,
    k = null,
    plan = [],
    planEpoke = 0,
    planNoegle = '';
  function opdaterPlan(nu) {
    const n = Math.floor(nu / 9e5) + valg.anker + JSON.stringify(valg.noder);
    if (n !== planNoegle) {
      planNoegle = n;
      planEpoke = nu;
      plan = Melodi.omkring(nu, noder(), valg.anker);
    }
    k = nu < plan[0].slut ? plan[0] : plan[1];
  }
  // Nærmeste midnat (dansk tid) og hvor mange sekunder der er til den. Negativ betyder, at den er passeret.
  function midnat(nu) {
    const d = Tid.dansk(nu),
      siden = d.time * 3600 + d.minut * 60 + d.sekund + d.ms / 1000;
    return siden < 3600 * 6 ? -siden : 86400 - siden;
  }

  let sidstRaab = 0,
    fejret = false,
    jubel = 0,
    sidstSek = -1;
  const t0 = performance.now(),
    minde = {};
  const saet = (id, v, f) => {
    if (minde[id] === v) return;
    minde[id] = v;
    f(v);
  };

  function skaermbillede(d, til) {
    by.skaerm((g, B, H) => {
      g.fillStyle = '#1c0a12';
      g.fillRect(0, 0, B, H);
      const fest = til <= 0 && til > -600,
        tael = til > 0 && til <= 60;
      g.fillStyle = '#8e1230';
      g.beginPath();
      g.arc(0, H / 2, H * 0.62, 0, 7);
      g.fill();
      g.fillStyle = '#fff6e8';
      g.save();
      g.translate(B - 210, 44);
      g.scale(0.68, 0.68);
      for (const x of [
        'M0 0H18A60 60 0 0 1 18 120H0Z',
        'M86 0H114A38 38 0 0 1 114 76V120H86Z',
        'M236 0V56H190A28 28 0 0 1 190 0Z',
        'M160 64H206A28 28 0 0 1 206 120H160Z',
      ])
        g.fill(new Path2D(x));
      g.restore();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 220px "Familjen Grotesk", sans-serif';
      if (tael) {
        g.font = '700 400px "Familjen Grotesk", sans-serif';
        g.fillText(String(Math.ceil(til)), B / 2, H * 0.56);
      } else if (fest) {
        g.font = '700 170px "Familjen Grotesk", sans-serif';
        g.fillText('Godt nytår', B / 2, H * 0.56);
      } else g.fillText(`${to(d.time)}.${to(d.minut)}.${to(d.sekund)}`, B / 2, H * 0.56);
    });
  }

  function grafik(nu, d, til) {
    const tekst = `${to(d.time)}.${to(d.minut)}.${to(d.sekund)}`;
    saet('ur', tekst, v => ($('ur').textContent = v));
    const tael = til > 0 && til <= 10 ? String(Math.ceil(til)) : '';
    saet('tael', tael, v => {
      const e = $('tael');
      e.hidden = !v || !valg.skilte;
      e.textContent = v;
    });
    // Skiltet nederst: nytår, vægtersang eller det, klokkerne gør lige nu
    let s = '';
    const sang = k.slag.find(x => x.sang);
    if (nu >= k.start && nu < k.slut) {
      if (sang && nu >= sang.epoke && nu < sang.epoke + 9000)
        s = `Vægtersang|${valg.noder || Melodi.STANDARD.efterproevet ? 'P.E. Lange-Müller' : 'Foreløbige noder'}`;
      else if (k.midnat && nu < k.epoke + 7000 && nu >= k.epoke)
        s = `Godt nytår|${d.dag === 1 && d.maaned === 1 ? d.aar : 'Klokken 24 er det altid nytår her'}`;
    } else if (k.start - nu < 6 * 60000 && k.start - nu > 5.8 * 60000)
      s = `Rådhusklokkerne|Slår kl. ${to(Tid.dansk(k.epoke).time)}.${to(Tid.dansk(k.epoke).minut)}`;
    saet('skilt', valg.skilte ? s : '', v => {
      const e = $('skilt');
      e.classList.toggle('vis', !!v);
      if (v) {
        const [a, b] = v.split('|');
        e.querySelector('b').textContent = a;
        e.querySelector('span').textContent = b;
      }
    });
    let u = '';
    if (valg.tekst && nu >= k.start && nu < k.slut) {
      const slaaet = k.slag.filter(x => x.epoke <= nu),
        t = k.slag.filter(x => x.k === 'T').length,
        sidste = slaaet[slaaet.length - 1];
      if (sidste?.k === 'T')
        u = `[Den store klokke slår: ${slaaet.filter(x => x.k === 'T').length} af ${t}]`;
      else if (sidste?.sang) u = '[Klokkerne spiller Vægtersang]';
      else if (sidste) u = '[Klokkerne spiller kvarterslaget]';
    } else if (valg.tekst && til < 0 && til > -300) u = '[Jubel og fyrværkeri]';
    saet('undertekst', u, v => {
      $('undertekst').hidden = !v;
      $('undertekst').textContent = v;
    });
    // Næste slag i betjeningen
    const om = Math.ceil((plan.map(x => x.start).find(x => x > nu) - nu) / 1000);
    saet(
      'naeste',
      om,
      v =>
        ($('naeste').textContent =
          `Næste slag om ${v >= 60 ? Math.floor(v / 60) + ' min. ' : ''}${v % 60} sek.`)
    );
  }

  let sidst = 0,
    langsom = 0,
    hurtig = 0;
  function billede(tving) {
    const p = performance.now(),
      t = tving?.t ?? (p - t0) / 1000,
      dt = Math.min(0.1, Math.max(0.001, t - sidst)),
      raaDt = t - sidst;
    sidst = t;
    const nu = Ur.nu();
    opdaterPlan(nu);
    const d = Tid.dansk(nu),
      til = midnat(nu);
    grafik(nu, d, til);

    // Jubel og fyrværkeri følger uret
    const siden = -til;
    let maal = 0.04;
    if (til > 0 && til < 12) maal = 0.2 + (12 - til) * 0.035;
    if (siden >= 0 && siden < 14) maal = 1;
    else if (siden >= 14 && siden < 600)
      maal = 0.3 + 0.5 * Math.exp(-(siden - 14) / 30) + 0.12 * Math.sin(t * 0.21);
    else if (nu > k.start && nu < k.start + 5000) maal = 0.35;
    jubel += (maal - jubel) * (1 - Math.exp(-dt * (maal > jubel ? 5 : 0.7)));
    if (koerer && til > 0 && til < 10.02) {
      const s = Math.ceil(til);
      if (s !== sidstRaab) {
        sidstRaab = s;
        Lyd.raab();
      }
    } else sidstRaab = 0;
    const skydes = siden >= 0 && siden < 480;
    if (skydes && !fejret && siden < 30) {
      fejret = true;
      konfetti?.start(t - Math.min(siden, 20));
    }
    if (!skydes) fejret = false;
    let styrke = { sluk: 0, lidt: 0.22, fuld: 1 }[valg.fyr];
    if (styrke === undefined)
      styrke = skydes
        ? 1
        : siden >= 480 && siden < 3600
          ? 0.5
          : til > 0 && til < 12
            ? 0.12
            : til > 0 && til < 900
              ? 0.6
              : 0.34;

    if (by) {
      KL.BLITZ.uTid.value = t;
      fyr.koer(t, styrke, valg.fyr === 'fuld' || (valg.fyr === 'auto' && skydes));
      folk.jubel(jubel);
      const m = kam.koer(t, dt, nu, k);
      // Visere. Timeviseren går jævnt, og minutviseren springer ikke.
      const mi = d.minut + (d.sekund + d.ms / 1000) / 60,
        ti = (d.time % 12) + mi / 60;
      for (const [a, b] of by.visere) {
        a.rotation.z = (-ti * Math.PI) / 6;
        b.rotation.z = (-mi * Math.PI) / 30;
      }
      // Hammerne trækkes tilbage før slaget og rammer på slaget
      for (const [id, kl] of Object.entries(by.klokker)) {
        let foer = 9,
          efter = 99;
        for (const s of k.slag) {
          if (s.k !== id) continue;
          const x = (s.epoke - nu) / 1000;
          if (x > 0) foer = Math.min(foer, x);
          else efter = Math.min(efter, -x);
        }
        const traek =
            foer < 0.5
              ? Math.sin(Math.min(1, (0.5 - foer) / 0.36) * Math.PI * 0.5) *
                (foer < 0.14 ? foer / 0.14 : 1)
              : 0,
          hvil = efter < 0.35 ? 0.18 * Math.sin((efter / 0.35) * Math.PI) : 0;
        kl.arm.rotation.x =
          -(0.04 + 0.44 * Math.max(traek, hvil)) + 0.04 * (foer < 0.02 || efter < 0.03 ? 1 : 0);
        kl.klokke.rotation.x =
          efter < 4 ? Math.sin(efter * 8.5) * 0.008 * Math.exp(-efter * 1.3) : 0;
        if (kl.knebel)
          kl.knebel.rotation.x =
            efter < 5 ? -Math.sin(efter * 5.2) * 0.055 * Math.exp(-efter * 0.9) : 0;
      }
      const sek = Math.floor(nu / 1000);
      if (sek !== sidstSek) {
        sidstSek = sek;
        skaermbillede(d, til);
      }
      by.blinker.forEach((b, i) => {
        const v =
          i === 1
            ? Math.sin(t * 1.7) > -0.75
              ? 1.6
              : 0.25
            : i === 5
              ? 1.2 + 0.5 * Math.sin(t * 2.2)
              : 1.5 + 0.05 * Math.sin(t * 60 + i);
        b.material.color.setScalar(v);
      });
      if (valg.daemp) KL.BLITZ.uBlitzP.value.forEach(b => (b.w *= 0.3));
      if (Lyd.klar)
        Lyd.miljoe(m.naer, m.folk, Math.max(0, jubel - 0.05), til > 0 && til < 1.5 ? 0.3 : 1);

      for (const u of KL.punktstr)
        u.value = renderer.domElement.height * kamera.projectionMatrix.elements[5] * 0.5;
      slutpas.uniforms.uTid.value = t % 10;
      slutpas.uniforms.uAsp.value = kamera.aspect;
      tegnSpejling();
      komp.render(dt);
      // Sænk opløsningen, hvis maskinen ikke kan følge med, og hæv den forsigtigt igen
      if (!tving && koerer && !document.hidden) {
        if (raaDt > 0.036) langsom++;
        else langsom = Math.max(0, langsom - 1);
        hurtig = raaDt < 0.0185 ? hurtig + 1 : 0;
        if (langsom > 45 && skala > 0.5) {
          skala *= 0.85;
          langsom = 0;
          maalSkaerm();
        } else if (hurtig > 900 && skala < 1) {
          skala = Math.min(1, skala * 1.1);
          hurtig = 0;
          maalSkaerm();
        }
      }
    }
  }
  function sloejfe() {
    billede();
    requestAnimationFrame(sloejfe);
  }

  // --- Start og betjening ------------------------------------------------------------------
  const besked = (t, ms = 4500) => {
    const e = $('besked');
    e.textContent = t;
    e.classList.add('vis');
    clearTimeout(besked.ur);
    besked.ur = setTimeout(() => e.classList.remove('vis'), ms);
  };
  const tal = (n, d = 0) =>
    n.toLocaleString('da-DK', { minimumFractionDigits: d, maximumFractionDigits: d });
  function visTid() {
    const e = $('netstatus');
    if (Tid.status === 'net') {
      const f = Tid.enhedsfejl;
      e.className = 'god';
      e.textContent = `Internettiden er hentet fra ${Tid.kilder.join(', ').replace(/, ([^,]*)$/, ' og $1')} og er præcis inden for ${tal(Tid.usikkerhed)} ms. Uret i din enhed ${Math.abs(f) < 20 ? 'går rigtigt' : `går ${tal(Math.abs(f) / 1000, 2)} sek. ${f > 0 ? 'foran' : 'bagud'}`}.`;
    } else if (Tid.status === 'enhed') {
      e.className = 'obs';
      e.textContent =
        'Internettiden kan ikke hentes her. Simulatoren bruger uret i din enhed, som ikke er kontrolleret.';
    } else {
      e.className = '';
      e.textContent = 'Henter internettid';
    }
    $('kilde').textContent =
      Ur.type === 'fri'
        ? 'Valgt starttid'
        : Tid.status === 'net'
          ? `Internettid ± ${tal(Tid.usikkerhed)} ms`
          : 'Enhedens ur';
  }
  const synk = async () => {
    await Tid.synk();
    planNoegle = '';
    visTid();
  };

  const NYTAAR = () => {
    const d = Tid.dansk(Tid.net());
    return Tid.fraDansk(d.maaned === 1 && d.dag === 1 && d.time < 6 ? d.aar : d.aar + 1, 1, 1);
  };
  // Starttider skrives som kl. på nytårsaften. Efter midnat hører de til nytårsdag.
  function epokeFra(tekst) {
    const m = /^(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?$/.exec(String(tekst).trim());
    if (!m || +m[1] > 23 || +m[2] > 59 || +(m[3] || 0) > 59) return null;
    const n = Tid.dansk(NYTAAR() - 3600e3);
    return +m[1] < 6
      ? Tid.fraDansk(n.aar + 1, 1, 1, +m[1], +m[2], +(m[3] || 0))
      : Tid.fraDansk(n.aar, 12, 31, +m[1], +m[2], +(m[3] || 0));
  }
  async function begynd(type, start) {
    const lyd = Lyd.start(t => ($('byg').textContent = t));
    $('start').classList.add('arbejder');
    $('byg').textContent = 'Gør lyden klar';
    // En fejl i lyden må ikke stoppe billedet
    await Promise.resolve(lyd).catch(() =>
      besked('Lyden kunne ikke startes. Billedet kører videre.')
    );
    lydniveau();
    Lyd.stopKlokker();
    if (type === 'fri') Ur.start(start);
    else Ur.foelgNet();
    planNoegle = '';
    fejret = false;
    koerer = true;
    visTid();
    kam?.vaelg('auto');
    $('start').classList.remove('arbejder');
    document.body.classList.add('koerer');
    $('byg').textContent = '';
    vaagn();
    roer();
  }
  let vaagen;
  async function vaagn() {
    try {
      vaagen = await navigator.wakeLock?.request('screen');
    } catch {
      vaagen = null;
    }
  }
  addEventListener(
    'visibilitychange',
    () => document.visibilityState === 'visible' && koerer && vaagn()
  );
  const lydniveau = () => {
    Lyd.niveau = { klokker: valg.klokker / 100, folk: valg.folk / 100, fyr: valg.fyrlyd / 100 };
    Lyd.anlaeg = +valg.anlaeg || 0;
  };
  async function fuld() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    } catch {
      besked('Fuld skærm er ikke tilladt her. Åbn simulatoren i sit eget vindue, og prøv igen.');
    }
  }
  const stille = () => {
    Lyd.slukket(!Lyd.daempet);
    $('lydknap').setAttribute('aria-pressed', String(Lyd.daempet));
    $('lydknap').textContent = Lyd.daempet ? 'Lyd til' : 'Lyd fra';
  };
  // Betjeningen forsvinder, når der ikke røres ved noget
  let roUr;
  function roer() {
    document.body.classList.add('aktiv');
    clearTimeout(roUr);
    roUr = setTimeout(
      () =>
        !$('panel').open &&
        !document.querySelector('#bar :focus-visible') &&
        document.body.classList.remove('aktiv'),
      3200
    );
  }
  ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(e => addEventListener(e, roer));

  function visKamera() {
    document
      .querySelectorAll('#kameraer button')
      .forEach(b =>
        b.setAttribute(
          'aria-pressed',
          String(kam?.auto ? b.dataset.k === 'auto' : b.dataset.k === kam?.id)
        )
      );
  }
  function vaelgKamera(n) {
    if (!kam) return;
    kam.vaelg(n, sidst);
    visKamera();
    if (n === 'fri')
      besked(
        'Styr dronen med W, A, S og D. Q og E går ned og op, Skift giver fart. Træk i billedet for at se dig om.',
        7000
      );
  }

  function opsaetBetjening() {
    const navne = [
      ['auto', 'Automatisk'],
      ...Object.entries(KL.SKUD).map(([a, b]) => [a, b.navn]),
      ['fri', 'Styr dronen selv'],
    ];
    $('kameraer').innerHTML = navne
      .map(
        ([a, b], i) =>
          `<button type="button" data-k="${a}" aria-pressed="false">${b}<kbd>${i ? (i < 10 ? i : 'D') : 'A'}</kbd></button>`
      )
      .join('');
    $('kameraer').onclick = e => {
      const b = e.target.closest('button');
      if (b) vaelgKamera(b.dataset.k);
    };
    visKamera();
    $('synkstart').onclick = () => begynd('net');
    document
      .querySelectorAll('[data-start]')
      .forEach(b => (b.onclick = () => begynd('fri', epokeFra(b.dataset.start))));
    $('fristart').onsubmit = e => {
      e.preventDefault();
      const x = epokeFra($('fritid').value);
      $('fritid').setCustomValidity(x === null ? 'Skriv et klokkeslæt som 23.59.30' : '');
      if (x === null) $('fritid').reportValidity();
      else begynd('fri', x);
    };
    $('fritid').oninput = () => $('fritid').setCustomValidity('');
    $('fuldknap').onclick = fuld;
    $('lydknap').onclick = stille;
    $('panelknap').onclick = () => ($('panel').open ? $('panel').close() : $('panel').show());
    $('lukpanel').onclick = () => $('panel').close();
    $('panel').addEventListener('close', roer);
    $('forfra').onclick = () => {
      koerer = false;
      Lyd.stopKlokker();
      $('panel').close();
      document.body.classList.remove('koerer');
    };
    document.addEventListener(
      'fullscreenchange',
      () =>
        ($('fuldknap').textContent = document.fullscreenElement
          ? 'Forlad fuld skærm'
          : 'Fuld skærm')
    );

    // Alle felter med data-valg er bundet til et valg
    const anvend = () => {
      document.body.classList.toggle('udenlogo', !valg.logo);
      document.body.classList.toggle('udentid', !valg.tid);
      lydniveau();
      gem();
    };
    document.querySelectorAll('[data-valg]').forEach(e => {
      const n = e.dataset.valg,
        flueben = e.type === 'checkbox',
        udl = e.parentElement.querySelector('output'),
        vis = () => udl && (udl.textContent = tal(+e.value) + (udl.dataset.enhed || ''));
      if (flueben) e.checked = !!valg[n];
      else e.value = valg[n];
      vis();
      e.oninput = () => {
        valg[n] = flueben ? e.checked : e.type === 'range' ? +e.value : e.value;
        if (flueben)
          document.querySelectorAll(`[data-valg=${n}]`).forEach(x => (x.checked = e.checked));
        vis();
        anvend();
        if (n === 'anker') Lyd.stopKlokker();
        if (n === 'kvalitet') besked('Billedkvaliteten skifter, næste gang siden åbnes.');
      };
    });
    anvend();

    const felter = ['k0', 'k1', 'k2', 'k3', 'sang', 'slag', 'timeslag'].map(x => $('n-' + x)),
      fyld = () => {
        const n = noder();
        [...n.kvarter, n.vaegtersang, tal(n.slag, 2), tal(n.timeslag, 1)].forEach(
          (v, i) => (felter[i].value = v)
        );
        taelToner();
      },
      taelToner = () => {
        $('n-tal').textContent =
          `${felter.slice(0, 4).reduce((a, f) => a + Melodi.toner(f.value), 0)} toner i heltimeslaget og ${Melodi.toner(felter[4].value)} i vægtersangen`;
      };
    felter.forEach(f => (f.oninput = taelToner));
    fyld();
    $('noder').onsubmit = e => {
      e.preventDefault();
      const t = felter.map(f => f.value.trim()),
        tl = t.slice(5).map(x => +x.replace(',', '.'));
      if (!t.slice(0, 5).every(x => x && Melodi.gyldig(x) && Melodi.toner(x)))
        return besked('Brug kun tonerne H, A, G og E samt tegnene - og |.');
      if (!(tl[0] >= 0.3 && tl[0] <= 4 && tl[1] >= 1 && tl[1] <= 10))
        return besked(
          'En tone skal vare mellem 0,3 og 4 sekunder, og timeslagene skal have mellem 1 og 10 sekunder.'
        );
      valg.noder = {
        kvarter: t.slice(0, 4),
        kvarter1: null,
        vaegtersang: t[4],
        slag: tl[0],
        timeslag: tl[1],
      };
      gem();
      Lyd.stopKlokker();
      besked('Noderne er gemt i din browser.');
    };
    $('n-std').onclick = () => {
      valg.noder = null;
      gem();
      Lyd.stopKlokker();
      fyld();
    };
    addEventListener('keydown', e => {
      if (
        e.target.matches('input,select,textarea') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !koerer
      )
        return;
      const n = Object.keys(KL.SKUD);
      if (e.key === 'f' || e.key === 'F') fuld();
      else if (e.key === 'm' || e.key === 'M') stille();
      else if (e.key === 'g' || e.key === 'G') {
        const til = !(valg.logo || valg.tid || valg.skilte);
        for (const x of ['logo', 'tid', 'skilte']) {
          valg[x] = til;
          document.querySelector(`[data-valg=${x}]`).checked = til;
        }
        anvend();
      } else if (kam?.id === 'fri' && !kam.auto && 'wasdqe'.includes(e.key.toLowerCase())) return;
      else if (e.key === 'a' || e.key === 'A') vaelgKamera('auto');
      else if (e.key === 'd' || e.key === 'D') vaelgKamera('fri');
      else if (n[+e.key - 1]) vaelgKamera(n[+e.key - 1]);
      else return;
      e.preventDefault();
    });
  }

  opsaetBetjening();
  visTid();
  synk();
  setInterval(() => {
    const nu = Ur.nu();
    // Hent ikke ny tid midt i et slag
    if (Ur.type === 'net' && !(nu > k.start - 60000 && nu < k.slut)) synk();
  }, 6 * 60000);
  // Klokkerne lægges i kø uafhængigt af billedet, så de også slår, når fanen ligger bagved
  setInterval(() => {
    if (!koerer) return;
    opdaterPlan(Ur.nu());
    plan.forEach(x => Lyd.klokker(x.slag));
  }, 200);

  KL.app = {
    valg,
    billede,
    begynd,
    epokeFra,
    noder,
    midnat,
    faa: () => ({ kam, by, fyr, folk, kamera, renderer, k, plan, koerer, niveau, skala }),
  };
  (document.fonts?.load
    ? Promise.race([
        document.fonts.load('700 40px "Familjen Grotesk"'),
        new Promise(r => setTimeout(r, 1500)),
      ])
    : Promise.resolve()
  ).then(() =>
    setTimeout(() => {
      if (renderer) bygBillede();
      if (renderer) $('byg').textContent = '';
      document.body.classList.add('klar');
      const s = param.get('start'),
        e = s && epokeFra(s);
      if (e) Ur.start(e); // Lyden kræver et klik, men billedet kan vise tiden med det samme
      if (!param.has('stille')) sloejfe();
      else opdaterPlan(Ur.nu());
    }, 30)
  );
})();

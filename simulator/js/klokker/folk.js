// Menneskemængden: tusindvis af personer i vintertøj. Én figur tegnes mange gange med hver sin højde, farve og rytme.
(() => {
  const T = window.THREE,
    KL = window.KL;

  // del: 0 jakke, 1 bukser/støvler, 2 hud/hoved, 3 hue, 4 venstre arm, 5 højre arm,
  // 6 telefon, 7 stjernekaster, 8 halstørklæde, 9 champagneglas, 10 kvast, 11 nytårshat, 12 langt hår
  function figur(fin) {
    const l = [],
      s = fin ? 9 : 6,
      til = (g, del, albue = 0) => {
        const x = g.index ? g.toNonIndexed() : g;
        x.deleteAttribute('uv');
        const n = x.attributes.position.count;
        x.setAttribute('del', new T.Float32BufferAttribute(new Float32Array(n).fill(del), 1));
        x.setAttribute('haand', new T.Float32BufferAttribute(new Float32Array(n).fill(albue), 1));
        l.push(x);
      };
    const lat = (pk, seg = s) =>
      new T.LatheGeometry(
        pk.map(q => new T.Vector2(...q)),
        seg
      );
    // Krop / frakke med skulderrunding, talje og bund der kan strækkes til kort jakke eller lang frakke i shaderen
    til(
      lat([
        [0.192, 0.58],
        [0.224, 0.74],
        [0.204, 0.98],
        [0.22, 1.24],
        [0.214, 1.37],
        [0.155, 1.445],
        [0.072, 1.495],
      ]).scale(1.04, 1, 0.75),
      0
    );
    // Ben og støvler
    for (const x of [-0.088, 0.088]) {
      til(new T.CylinderGeometry(0.086, 0.062, 0.66, s, 1, true).translate(x, 0.34, 0), 1);
      til(new T.BoxGeometry(0.105, 0.085, 0.195).translate(x, 0.044, 0.035), 1);
    }
    // Hals og hoved
    til(new T.CylinderGeometry(0.05, 0.06, 0.12, s, 1).translate(0, 1.51, 0.005), 2);
    til(
      new T.SphereGeometry(0.104, s, fin ? 8 : 5).scale(0.92, 1.13, 0.98).translate(0, 1.635, 0.01),
      2
    );
    // Hue (øvre del af hovedet)
    til(
      new T.SphereGeometry(0.118, s, fin ? 6 : 4, 0, 6.3, 0, 1.6)
        .scale(0.96, 1.13, 1.04)
        .translate(0, 1.65, -0.008),
      3
    );
    // Langt hår / page (vises kun for udvalgte personer uden hue, slutter blødt til baghovedet)
    til(
      new T.CylinderGeometry(0.106, 0.124, 0.24, s, 1, true, Math.PI * 0.34, Math.PI * 1.32)
        .scale(0.94, 1, 1.0)
        .translate(0, 1.555, -0.014),
      12
    );
    // Nytårshat (festlig keglehat, vises kun for udvalgte personer)
    til(new T.ConeGeometry(0.092, 0.25, s).rotateX(-0.08).translate(0, 1.835, -0.015), 11);
    if (fin) {
      til(
        new T.TorusGeometry(0.092, 0.042, 5, 9).rotateX(Math.PI / 2).translate(0, 1.485, 0.008),
        8
      );
      til(new T.SphereGeometry(0.034, 6, 4).translate(0, 1.792, -0.01), 10);
    }
    // Leddelte arme integreret blødt i skulderen med albueled, så ærmet følger kroppen naturligt
    for (const [sd, d] of [
      [-1, 4],
      [1, 5],
    ]) {
      const sx = sd * 0.184,
        ax = sd * 0.198;
      // Skulderled indlejret i frakkeskulderen
      til(new T.SphereGeometry(0.064, s, 5).scale(0.92, 1.04, 0.92).translate(sx, 1.355, 0), d, 0);
      // Overarm
      til(
        new T.CylinderGeometry(0.059, 0.05, 0.32, s, 1)
          .rotateZ(sd * 0.03)
          .translate((sx + ax) * 0.5, 1.2, 0),
        d,
        0
      );
      // Albueled
      til(new T.SphereGeometry(0.05, s, 5).translate(ax, 1.045, 0), d, 0.5);
      // Underarm
      til(new T.CylinderGeometry(0.049, 0.04, 0.285, s, 1).translate(ax, 0.9, 0), d, 1);
      // Hånd / vante
      til(
        new T.SphereGeometry(0.041, 6, 5).scale(0.86, 1.12, 0.95).translate(ax, 0.748, 0.008),
        d,
        1.5
      );
    }
    // Mobiltelefon i højre hånd (peger frem og opad, når personen filmer)
    til(new T.BoxGeometry(0.078, 0.15, 0.012).rotateX(-0.35).translate(0.198, 0.71, 0.052), 6, 1);
    // Stjernekaster i venstre hånd (stikker opad ud af hånden)
    til(
      new T.CylinderGeometry(0.006, 0.006, 0.28, 4).rotateX(0.35).translate(-0.198, 0.63, 0.06),
      7,
      1
    );
    // Champagneglas / bæger i højre hånd (til skål)
    til(
      new T.CylinderGeometry(0.035, 0.021, 0.12, 6).rotateX(-0.45).translate(0.198, 0.69, 0.055),
      9,
      1
    );
    return T.mergeGeometries(l);
  }

  KL.Folk = function Folk(scene, kval, optaget) {
    const r = KL.terning(3112),
      g0 = figur(kval.finefolk),
      g = new T.InstancedBufferGeometry();
    for (const k of Object.keys(g0.attributes)) g.setAttribute(k, g0.attributes[k]);
    const N = kval.folk,
      A = new Float32Array(N * 4),
      B = new Float32Array(N * 4),
      C = new Float32Array(N * 4),
      J = new Float32Array(N * 3),
      H = new Float32Array(N * 3),
      kast = [];
    const jakker = [
        '#1a1d26',
        '#101114',
        '#23262b',
        '#2d2a26',
        '#3b2f28',
        '#1d2b45',
        '#5c1a20',
        '#264034',
        '#6b6660',
        '#8a7a63',
        '#a03028',
        '#274e78',
        '#c7bfb0',
        '#7a5a1e',
        '#4a2f55',
        '#202020',
        '#3e4f47',
        '#6d3c2c',
        '#9c8974',
        '#1d3540',
        '#7d2438',
        '#47433d',
        '#b89c6d',
        '#2e233b',
      ],
      huer = [
        '#121212',
        '#2b1c12',
        '#3d2817',
        '#6b4a28',
        '#a8834e',
        '#5d2226',
        '#a9a294',
        '#24344f',
        '#6e2a24',
        '#1b1b1f',
        '#6f6b63',
        '#15161a',
        '#241a14',
        '#8b2234',
        '#2c5749',
        '#c9a24b',
        '#3b4e70',
        '#c46438',
      ],
      c = new T.Color();
    // Tæt foran rådhuset og ved træet, mere luft bagtil. Et gitter holder folk fra at stå i hinanden.
    const celle = 0.62,
      brugt = new Set();
    let n = 0,
      forsoeg = 0;
    while (n < N && forsoeg++ < N * 40) {
      const x = -47 + r() * 97,
        z = 5 + Math.pow(r(), 1.25) * 124,
        k = Math.floor(x / celle) + '_' + Math.floor(z / celle);
      if (brugt.has(k) || optaget(x, z)) continue;
      const gang = Math.abs(x + 30 - z * 0.06) < 1.4 || Math.abs(z - 78 + x * 0.12) < 1.2;
      if (gang && r() < 0.86) continue;
      const klump = Math.sin(x * 0.42 + 2) * Math.cos(z * 0.37) + Math.sin(x * 0.13 - z * 0.19);
      if (r() > 0.72 + klump * 0.3) continue;
      brugt.add(k);
      const til = Math.atan2(-31 - x, -48 - z), // mod tårnet
        ry = til + (r() < 0.82 ? (r() - 0.5) * 1.05 : (r() - 0.5) * 6);
      // Varierede højder inkl. børn/unge (~9 %) og voksne af forskellig statur
      const barn = r() < 0.09,
        hoejde = barn ? 0.66 + r() * 0.15 : 0.87 + r() * 0.24;
      A.set([x, z, ry, hoejde], n * 4);
      const tlf = !barn && r() < 0.12 ? 1 : 0,
        glas = !barn && !tlf && r() < 0.19 ? 2 : 0,
        stj = !tlf && r() < 0.015 ? 1 : 0;
      B.set([r(), tlf || glas, stj, r()], n * 4);
      // Hovedbeklædning: 0 hue, 1 hue m. kvast, 2 kort hår, 3 langt hår, 4 nytårshat
      const hr = r(),
        hoved = hr < 0.26 ? 0 : hr < 0.48 ? 1 : hr < 0.66 ? 2 : hr < 0.84 ? 3 : 4;
      const bredde = barn ? 0.92 + r() * 0.14 : 0.86 + r() * 0.32;
      C.set([r(), hoved, bredde, r()], n * 4);
      if (stj && kast.length < 64) kast.push([x, z, ry, hoejde, r()]);
      c.set(jakker[Math.floor(r() * jakker.length)])
        .offsetHSL((r() - 0.5) * 0.04, -0.08, (r() - 0.5) * 0.04)
        .multiplyScalar(0.58 + r() * 0.56);
      J.set([c.r, c.g, c.b], n * 3);
      c.set(huer[Math.floor(r() * huer.length)]);
      H.set([c.r, c.g, c.b], n * 3);
      n++;
    }
    g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4));
    g.setAttribute('iB', new T.InstancedBufferAttribute(B, 4));
    g.setAttribute('iC', new T.InstancedBufferAttribute(C, 4));
    g.setAttribute('iJ', new T.InstancedBufferAttribute(J, 3));
    g.setAttribute('iH', new T.InstancedBufferAttribute(H, 3));
    g.instanceCount = n;
    const u = {
      ...KL.BLITZ,
      uJubel: { value: 0 },
      uLamper: { value: KL.LAMPER.slice(0, 12) },
      uTraeP: { value: new T.Vector3(9, 7, 40) },
    };
    const m = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `
        attribute float del,haand; attribute vec4 iA,iB,iC; attribute vec3 iJ,iH; uniform float uTid,uJubel;
        varying vec3 vP,vN,vF; varying float vL,vAo,vSk;
        mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0.,0.,c,s,0.,-s,c); }
        mat3 ryM(float a){ float c=cos(a),s=sin(a); return mat3(c,0.,-s,0.,1.,0.,s,0.,c); }
        mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0.,-s,c,0.,0.,0.,1.); }
        void main(){
          vec3 p=position,n=normal; float f=iB.x*6.283; vL=0.; vSk=iB.w;
          float ivrig=smoothstep(iB.w*.85,iB.w*.85+.28,uJubel*1.15);
          vAo=mix(.18,1.,smoothstep(.45,1.65,p.y));
          // Frakkelængde: kort dunjakke, mellem parka eller lang uldfrakke
          if(del<.5 && p.y<.86){
            float fLaengde=mix(.13,-.18,iC.x);
            p.y+=fLaengde*(1.-smoothstep(.58,.86,p.y));
            if(iC.x>.66) p.xz*=1.06;
          }
          vec3 hud=mix(vec3(.74,.52,.40),vec3(.28,.17,.11),smoothstep(.70,.96,fract(iB.x*7.3)))*mix(.86,1.1,iB.w);
          vec3 haar=mix(vec3(.02,.014,.01),vec3(.26,.17,.08),fract(iB.x*13.7)*fract(iB.w*5.1));
          vec3 buks=mix(vec3(.02,.026,.044),vec3(.075,.062,.052),iC.w);
          if(del>.5 && del<1.5 && p.y<.14) buks=vec3(.018,.015,.014);
          vec3 toerklaede=mix(iH.bgr*.85+.06,vec3(.55,.12,.14),step(.72,iC.w));
          vec3 festhat=iC.x<.35?vec3(.72,.56,.18):iC.x<.68?vec3(.65,.68,.74):vec3(.52,.10,.18);
          vF=del<.5?iJ:del<1.5?buks:del<2.5?hud:del<3.5?iH:del<5.5?iJ:del<6.5?vec3(.015):del<7.5?vec3(.22):del<8.5?toerklaede:del<9.5?vec3(.78,.72,.52):del<10.5?iH:del<11.5?festhat:haar;

          // Hovedbeklædning og hår: 0 hue, 1 hue+kvast, 2 kort hår, 3 langt hår, 4 nytårshat
          float hType=iC.y;
          if(del>1.5 && del<2.5 && p.z<.032 && p.y>1.57) vF=haar;
          if(del>2.5 && del<3.5 && hType>1.5) vF=haar;
          if(del>7.5 && del<8.5 && iC.w>.66) p*=0.;
          if(del>9.5 && del<10.5 && abs(hType-1.)>.4) p*=0.;
          if(del>10.5 && del<11.5 && hType<3.5) p*=0.;
          if(del>11.5 && del<12.5 && abs(hType-3.)>.4) p*=0.;

          // Let hovedbevægelse (kigger op mod tårnet og nikker i takt)
          if(del>1.5 && (del<3.5 || del>9.5)){
            vec3 hp=vec3(0.,1.54,0.);
            float kig=-(.12+.08*sin(uTid*.6+f)+ivrig*.14);
            float drej=sin(uTid*.45+f*1.7)*.14;
            mat3 HR=ryM(drej)*rx(kig);
            p=hp+HR*(p-hp); n=HR*n;
          }

          // Leddelte arme med naturlige hvilestillinger (lommer, løse arme, kryds, film, skål, jubel)
          bool erArm=(del>3.5 && del<7.5) || (del>8.5 && del<9.5);
          if(erArm){
            bool hoejre=(del>4.5 && del<6.5) || (del>8.5 && del<9.5);
            float sd=hoejre?1.:-1.;
            bool harTlf=iB.y>.5 && iB.y<1.5;
            bool harGlas=iB.y>1.5;
            bool harStj=iB.z>.5;
            if(haand>1.2 && del<5.5) vF=mix(hud,vec3(.028,.026,.028),step(.42,iB.w));
            if(del>5.5 && del<6.5 && !harTlf) p*=0.;
            if(del>6.5 && del<7.5 && !harStj) p*=0.;
            if(del>8.5 && del<9.5 && !harGlas) p*=0.;

            float sving=sin(uTid*(4.8+iB.w*2.2)+f+(hoejre?0.:1.15));
            float ro=sin(uTid*(1.1+iB.w*.6)+f+(hoejre?0.:2.1));
            float loeft=.08+.06*ro;
            float alb=.22+.18*iB.w;
            float ind=.10;
            float nedUd=.07;

            // Naturlige hvilestillinger, når man ikke jubler (tæt på kroppen, ingen stive zombie-arme)
            if(iC.w<.36){
              // Hænder i jakkelommerne
              loeft=-.05+.025*ro; alb=.42; ind=.30; nedUd=-.02;
            } else if(iC.w<.62){
              // Arme foldet / varme hænder tæt foran maven og brystet
              loeft=.06+.03*ro; alb=1.22; ind=1.06; nedUd=-.035;
            } else {
              // Afslappet langs siden med let asymmetri
              loeft=(hoejre?.06:.02)+.03*ro; alb=.18+.16*iB.w; ind=.14; nedUd=.015;
            }

            // Jubel ved midnat og slag: arme løftes i naturligt V med let side-sving
            float jubArm=ivrig*(hoejre?(2.15+.26*sving):(2.05+.28*sving));
            if(jubArm>loeft){
              loeft=jubArm;
              alb=mix(alb,.24+.18*abs(sving),ivrig);
              ind=mix(ind,.06,ivrig);
            }

            // Specielle rekvisitter
            if(hoejre && harTlf){
              loeft=.74+.08*sin(uTid*.9+f); alb=1.18; ind=.46; nedUd=.01;
            } else if(hoejre && harGlas){
              loeft=mix(.12,1.92+.18*sving,ivrig); alb=mix(1.18,.36,ivrig); ind=mix(.48,.08,ivrig); nedUd=.01;
            }
            if(!hoejre && harStj){
              loeft=2.05+.20*sin(uTid*2.8+f); alb=.32; ind=.08;
            }

            vec3 al=vec3(sd*.198,1.045,0.), sk=vec3(sd*.184,1.355,0.);
            if(haand>.75){
              mat3 R=ryM(-sd*ind)*rx(-alb);
              p=al+R*(p-al); n=R*n;
            }
            // Udadbøjning skifter fortegn, når armen løftes over skulderhøjde, så jublende arme åbner i V-form
            float splay=mix(sd*nedUd,-sd*(.19+.11*sving),smoothstep(.95,1.85,loeft));
            mat3 S=rz(splay)*rx(-loeft);
            p=sk+S*(p-sk); n=S*n;
            if(del>5.5 && del<6.5) vL=1.;
          }

          float hop=ivrig*abs(sin(uTid*(4.3+iB.w)+f))*.12;
          float vip=sin(uTid*(.7+iB.w*.6)+f)*.02;
          p.x+=vip*p.y; p.y+=hop; p.z+=sin(uTid*.5+f*2.)*.012*p.y;
          p*=iA.w; p.xz*=iC.z;
          float c=cos(iA.z),s=sin(iA.z); mat3 Y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
          p=Y*p; vN=Y*n; p.xz+=iA.xy; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec3 vP,vN,vF; varying float vL,vAo,vSk; uniform vec3 uLamper[12]; uniform vec3 uTraeP; uniform float uTid; ${KL.STOEJ}${KL.BLITZGLSL}${KL.HORISONTGLSL}
        void main(){ vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
          if(vL>.5&&n.y<.5){
            vec3 skF=mix(vec3(.95,.78,.58),vec3(.56,.74,1.),vSk);
            gl_FragColor=vec4(skF*(.65+.55*fract(vSk*5.7)),1.); return;
          }
          vec3 l=vec3(.034,.034,.044)*(.6+.4*n.y);
          for(int i=0;i<12;i++){ vec3 L=uLamper[i]-vP; float r2=dot(L,L); if(r2<1400.) l+=vec3(1.,.64,.34)*max(dot(n,L)/sqrt(r2)*.8+.2,0.)*24./(14.+r2)*(1.-r2/1400.); }
          vec3 J=uTraeP-vP; float j2=dot(J,J); l+=vec3(1.,.66,.3)*max(dot(n,J)/sqrt(j2)*.7+.3,0.)*13./(30.+j2);
          l+=vec3(1.,.55,.28)*(max(-n.z,0.)*.10+.02)*exp(-vP.z*.022);
          l+=blitz(vP,n)*1.0;
          float kant=pow(1.-max(dot(n,v),0.),3.);
          vec3 c=vF*l*vAo*2.1+kant*l*vAo*.16;
          c*=.86+.28*ks(vP*19.);
          gl_FragColor=vec4(dis(c,vP),1.); }`,
    });
    const net = new T.Mesh(g, m);
    net.frustumCulled = false;
    scene.add(net);

    // Stjernekastere
    const S = 34,
      p = new Float32Array(kast.length * S * 4),
      s = new Float32Array(kast.length * S * 3);
    kast.forEach((k, i) => {
      const c = Math.cos(k[2]),
        q = Math.sin(k[2]),
        lx = -0.34,
        lz = 0.44;
      for (let j = 0; j < S; j++) {
        p.set([k[0] + lx * c + lz * q, 2.02 * k[3], k[1] - lx * q + lz * c, k[4]], (i * S + j) * 4);
        s.set([r(), r(), r()], (i * S + j) * 3);
      }
    });
    const kg = new T.BufferGeometry();
    kg.setAttribute(
      'position',
      new T.BufferAttribute(
        p.filter((_, i) => i % 4 < 3),
        3
      )
    );
    kg.setAttribute('fro', new T.BufferAttribute(s, 3));
    const km = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { uTid: KL.BLITZ.uTid, uPx: { value: 800 } },
      vertexShader: `attribute vec3 fro; uniform float uTid,uPx; varying float vL; float hh(float n){return fract(sin(n)*43758.5453);}
        void main(){ float c=uTid*(3.+fro.z*2.)+fro.x*9.; float t=fract(c),i=floor(c)+fro.y*77.;
          float a=hh(i)*6.283,z=hh(i+3.)*2.-1.,q=sqrt(1.-z*z); vec3 p=position+vec3(q*cos(a),z,q*sin(a))*(.06+t*.5)-vec3(0.,t*t*.3,0.);
          vL=1.-t; vec4 e=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*e; gl_PointSize=clamp(uPx*.03/-e.z,1.2,10.); }`,
      fragmentShader: `varying float vL; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vec3(1.,.8,.5)*vL*exp(-d*d*4.)*7.,1.); }`,
    });
    const kp = new T.Points(kg, km);
    kp.frustumCulled = false;
    scene.add(kp);
    KL.punktstr.push(km.uniforms.uPx);
    return { antal: n, jubel: v => (u.uJubel.value = v), net };
  };
})();

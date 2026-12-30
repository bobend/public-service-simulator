// Menneskemængden: tusindvis af personer i vintertøj. Én figur tegnes mange gange med hver sin højde, farve og rytme.
(() => {
  const T = window.THREE,
    KL = window.KL;

  // del: 0 jakke, 1 bukser, 2 hud, 3 hue eller hår, 4 venstre arm, 5 højre arm, 6 telefon, 7 stjernekaster, 8 halstørklæde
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
    til(
      lat([
        [0.2, 0.62],
        [0.235, 0.78],
        [0.215, 1.02],
        [0.235, 1.26],
        [0.2, 1.42],
        [0.09, 1.5],
      ]).scale(1.08, 1, 0.76),
      0
    );
    for (const x of [-0.095, 0.095])
      til(new T.CylinderGeometry(0.095, 0.068, 0.68, s, 1, true).translate(x, 0.34, 0), 1);
    til(
      new T.SphereGeometry(0.108, s, fin ? 8 : 5).scale(0.92, 1.15, 1).translate(0, 1.625, 0.01),
      2
    );
    til(
      new T.SphereGeometry(0.123, s, fin ? 6 : 4, 0, 6.3, 0, 1.55)
        .scale(0.96, 1.16, 1.06)
        .translate(0, 1.645, -0.012),
      3
    );
    if (fin) {
      til(
        new T.TorusGeometry(0.095, 0.045, 5, 9).rotateX(Math.PI / 2).translate(0, 1.485, 0.01),
        8
      );
      til(new T.SphereGeometry(0.035, 6, 4).translate(0, 1.79, -0.01), 3);
    }
    for (const [x, d] of [
      [-0.262, 4],
      [0.262, 5],
    ]) {
      til(new T.CylinderGeometry(0.07, 0.056, 0.34, s, 1).translate(x, 1.21, 0), d);
      til(new T.CylinderGeometry(0.057, 0.045, 0.3, s, 1).translate(x, 0.92, 0), d, 1);
      til(new T.SphereGeometry(0.045, 6, 4).translate(x, 0.755, 0), d, 1.5);
    }
    til(new T.BoxGeometry(0.085, 0.165, 0.012).translate(0.262, 0.68, 0.03), 6, 1);
    til(new T.CylinderGeometry(0.006, 0.006, 0.26, 4).translate(-0.262, 0.62, 0.02), 7, 1);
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
      ],
      hud = [
        [0.72, 0.5, 0.39],
        [0.62, 0.41, 0.3],
        [0.78, 0.57, 0.46],
        [0.42, 0.27, 0.19],
        [0.27, 0.17, 0.12],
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
        ry = til + (r() < 0.82 ? (r() - 0.5) * 1.1 : (r() - 0.5) * 6);
      A.set([x, z, ry, 0.88 + r() * 0.2], n * 4);
      const tlf = r() < 0.11 ? 1 : 0,
        stj = !tlf && r() < 0.014 ? 1 : 0;
      B.set([r(), tlf, stj, r()], n * 4);
      if (stj && kast.length < 60) kast.push([x, z, ry, A[n * 4 + 3], r()]);
      c.set(jakker[Math.floor(r() * jakker.length)])
        .offsetHSL(0, -0.12, 0)
        .multiplyScalar(0.55 + r() * 0.6);
      J.set([c.r, c.g, c.b], n * 3);
      c.set(huer[Math.floor(r() * huer.length)]);
      H.set([c.r, c.g, c.b], n * 3);
      n++;
    }
    g.setAttribute('iA', new T.InstancedBufferAttribute(A, 4));
    g.setAttribute('iB', new T.InstancedBufferAttribute(B, 4));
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
        attribute float del,haand; attribute vec4 iA,iB; attribute vec3 iJ,iH; uniform float uTid,uJubel;
        varying vec3 vP,vN,vF; varying float vL,vAo,vSk;
        mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1.,0.,0.,0.,c,s,0.,-s,c); }
        mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0.,-s,c,0.,0.,0.,1.); }
        void main(){
          vec3 p=position,n=normal; float f=iB.x*6.283; vL=0.; vSk=iB.w;
          float ivrig=smoothstep(iB.w,iB.w+.25,uJubel*1.15);
          vAo=mix(.16,1.,smoothstep(.5,1.65,p.y));
          vec3 hud=mix(vec3(.72,.5,.39),vec3(.30,.19,.13),smoothstep(.72,.95,fract(iB.x*7.3)))*mix(.85,1.1,iB.w);
          vF=del<.5?iJ:del<1.5?mix(vec3(.02,.025,.04),vec3(.06,.05,.045),iB.w):del<2.5?hud:del<3.5?iH:del<5.5?iJ:del<6.5?vec3(.01):del<7.5?vec3(.2):iH.bgr*.8+.05;
          // Nakkehår, og cirka hver tredje går uden hue
          vec3 haar=mix(vec3(.018,.012,.009),vec3(.17,.10,.05),fract(iB.x*13.7)*fract(iB.w*5.1));
          if(del>1.5&&del<2.5&&p.z<.035&&p.y>1.56) vF=haar; if(del>2.5&&del<3.5&&fract(iB.x*3.1)<.36) vF=haar;
          if(del>3.5&&del<7.5){
            bool hoejre=del>4.5&&del<6.5; float sd=hoejre?1.:-1.;
            if(haand>1.2) vF=mix(hud,vec3(.03),step(.45,iB.w));
            if(del>5.5&&del<6.5&&iB.y<.5) p*=0.; if(del>6.5&&iB.z<.5) p*=0.;
            float sving=sin(uTid*(5.+iB.w*2.)+f);
            float loeft=ivrig*(2.35+.3*sving); float alb=.35+.25*iB.w;
            if(hoejre&&iB.y>.5){ loeft=1.75+.12*sin(uTid*.8+f); alb=1.05; }
            if(!hoejre&&iB.z>.5){ loeft=2.2+.25*sin(uTid*3.+f); alb=.25; }
            if(iB.y<.5&&iB.z<.5) loeft=max(loeft,.12+.25*step(.6,iB.w)); if(iB.y<.5&&iB.z<.5&&ivrig<.1) alb=1.6*step(.6,iB.w)+.25;
            vec3 al=vec3(sd*.262,1.04,0.), sk=vec3(sd*.23,1.36,0.);
            if(haand>.5){ mat3 R=rx(-alb); p=al+R*(p-al); n=R*n; }
            mat3 S=rz(sd*(.12+ivrig*.22))*rx(-loeft); p=sk+S*(p-sk); n=S*n;
            if(del>5.5&&del<6.5){ vL=1.; }
          }
          float hop=ivrig*abs(sin(uTid*(4.3+iB.w)+f))*.13; float vip=sin(uTid*(.7+iB.w*.6)+f)*.022;
          p.x+=vip*p.y; p.y+=hop; p.z+=sin(uTid*.5+f*2.)*.012*p.y;
          p*=iA.w; p.xz*=mix(1.,1.16,iB.w);
          float c=cos(iA.z),s=sin(iA.z); mat3 Y=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
          p=Y*p; vN=Y*n; p.xz+=iA.xy; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec3 vP,vN,vF; varying float vL,vAo,vSk; uniform vec3 uLamper[12]; uniform vec3 uTraeP; uniform float uTid; ${KL.STOEJ}${KL.BLITZGLSL}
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
          float t=1.-exp(-length(cameraPosition-vP)*.0011); gl_FragColor=vec4(mix(c,vec3(.02,.012,.01),t),1.); }`,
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
        lx = -0.36,
        lz = 0.52;
      for (let j = 0; j < S; j++) {
        p.set([k[0] + lx * c + lz * q, 1.98 * k[3], k[1] - lx * q + lz * c, k[4]], (i * S + j) * 4);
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

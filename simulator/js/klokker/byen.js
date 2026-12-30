// Byen: rådhuset, pladsen, husene omkring, juletræet og klokkerne. Alt er bygget af kode, ingen modeller hentes.
// Mål er i meter. Rådhusets facade ligger i z = 0 og vender mod +z, hvor pladsen er.
(() => {
  const T = window.THREE;
  const KL = window.KL;

  // Fast tilfældighed, så byen er den samme hver gang
  function terning(fro) {
    let a = fro >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  KL.terning = terning;

  // --- Teksturer ------------------------------------------------------------
  function laerred(b, h, tegn) {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    tegn(c.getContext('2d', { willReadFrequently: true }), b, h);
    return c;
  }
  function tekstur(c, farve = true, gentag = true) {
    const t = new T.CanvasTexture(c);
    if (farve) t.colorSpace = T.SRGBColorSpace;
    if (gentag) t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  // Normalkort ud fra et højdekort i gråtoner
  function normalkort(c, styrke) {
    const { width: b, height: h } = c,
      d = c.getContext('2d').getImageData(0, 0, b, h).data,
      ud = laerred(b, h, g => {
        const im = g.createImageData(b, h),
          H = (x, y) => d[(((y + h) % h) * b + ((x + b) % b)) * 4] / 255;
        for (let y = 0; y < h; y++)
          for (let x = 0; x < b; x++) {
            const dx = (H(x - 1, y) - H(x + 1, y)) * styrke,
              dy = (H(x, y + 1) - H(x, y - 1)) * styrke,
              l = 1 / Math.hypot(dx, dy, 1),
              i = (y * b + x) * 4;
            im.data[i] = (dx * l * 0.5 + 0.5) * 255;
            im.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
            im.data[i + 2] = (l * 0.5 + 0.5) * 255;
            im.data[i + 3] = 255;
          }
        g.putImageData(im, 0, 0);
      });
    return tekstur(ud, false);
  }
  const korn = (g, b, h, r, m) => {
    const im = g.getImageData(0, 0, b, h);
    for (let i = 0; i < im.data.length; i += 4) {
      const n = (r() - 0.5) * m;
      im.data[i] += n;
      im.data[i + 1] += n;
      im.data[i + 2] += n;
    }
    g.putImageData(im, 0, 0);
  };

  // Munkesten i krydsskifte. 2,4 x 2,4 meter.
  function murvaerk() {
    const S = 1024,
      r = terning(7),
      sten = [],
      raekker = 30,
      rh = S / raekker,
      sb = S / 8;
    for (let y = 0; y < raekker; y++) {
      const kop = y % 2;
      for (let x = 0; x < (kop ? 16 : 8); x++) {
        const w = kop ? sb / 2 : sb,
          t = r();
        sten.push([x * w + (kop ? sb / 4 : 0), y * rh, w, t, r()]);
      }
    }
    const tegnSten = (g, fuge, fyld) => {
      g.fillStyle = fuge;
      g.fillRect(0, 0, S, S);
      for (const [x, y, w, a, b] of sten)
        for (const ox of [0, -S]) {
          g.fillStyle = fyld(a, b);
          g.beginPath();
          g.roundRect(x + ox + 3, y + 3, w - 6, rh - 7, 4);
          g.fill();
        }
    };
    const farve = laerred(S, S, g => {
      tegnSten(g, '#8d7b6c', (a, b) =>
        a < 0.09
          ? `hsl(${355 + b * 12} 32% ${17 + b * 7}%)`
          : `hsl(${8 + a * 9} ${33 + b * 13}% ${23 + a * 11}%)`
      );
      korn(g, S, S, r, 26);
    });
    const hoejde = laerred(S, S, g => {
      tegnSten(g, '#303030', (a, b) => `hsl(0 0% ${62 + b * 22}%)`);
      korn(g, S, S, r, 34);
    });
    return { map: tekstur(farve), normalMap: normalkort(hoejde, 2.4) };
  }
  function stenflade(fro, grund, plet, m = 40) {
    const S = 512,
      r = terning(fro),
      c = laerred(S, S, g => {
        g.fillStyle = grund;
        g.fillRect(0, 0, S, S);
        for (let i = 0; i < 2600; i++) {
          g.fillStyle = plet[Math.floor(r() * plet.length)];
          g.globalAlpha = 0.12 + r() * 0.3;
          g.beginPath();
          g.ellipse(r() * S, r() * S, 1 + r() * 7, 1 + r() * 4, r() * 3, 0, 7);
          g.fill();
        }
        g.globalAlpha = 1;
        korn(g, S, S, r, m);
      });
    return { map: tekstur(c), normalMap: normalkort(c, 1.2) };
  }
  function skifer() {
    const S = 512,
      r = terning(21),
      l = [];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 13; x++) l.push([x, y, r(), r()]);
    const mal = (g, f) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, S, S);
      for (const [x, y, a, b] of l) {
        g.fillStyle = f(a, b);
        g.fillRect(((x + (y % 2) / 2) * S) / 12 - S / 12, (y * S) / 16, S / 12 - 2, S / 16 - 3);
      }
    };
    const c = laerred(S, S, g => {
        mal(g, (a, b) => `hsl(${215 + a * 20} ${8 + b * 6}% ${15 + a * 11}%)`);
        korn(g, S, S, r, 18);
      }),
      h = laerred(S, S, g => mal(g, a => `hsl(0 0% ${50 + a * 40}%)`));
    return { map: tekstur(c), normalMap: normalkort(h, 1.6) };
  }
  // Pladsens belægning. 9,6 x 9,6 meter.
  function belaegning() {
    const S = 1024,
      r = terning(33),
      l = [];
    for (let y = 0; y < 16; y++) {
      let x = -r() * 90;
      while (x < S) {
        const w = 70 + r() * 75;
        l.push([x, (y * S) / 16, w, r(), r()]);
        x += w;
      }
    }
    const mal = (g, fuge, f) => {
      g.fillStyle = fuge;
      g.fillRect(0, 0, S, S);
      for (const [x, y, w, a, b] of l) {
        g.fillStyle = f(a, b);
        g.fillRect(x + 1.5, y + 1.5, w - 3, S / 16 - 3);
      }
    };
    const c = laerred(S, S, g => {
        mal(g, '#26231f', (a, b) => `hsl(${28 + b * 14} ${5 + b * 6}% ${27 + a * 15}%)`);
        korn(g, S, S, r, 24);
      }),
      h = laerred(S, S, g => {
        mal(g, '#202020', a => `hsl(0 0% ${60 + a * 18}%)`);
        korn(g, S, S, r, 22);
      });
    return { map: tekstur(c), normalMap: normalkort(h, 1.3) };
  }
  // Facader til resten af byen. Fire fag på 3 meter og fem etager på 3,4 meter.
  function byfacade(fro, grund, lyst, buet) {
    const B = 768,
      H = 1088,
      r = terning(fro),
      fag = B / 4,
      et = H / 5,
      ruder = [];
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 4; x++) ruder.push([x, y, r() < lyst, r(), r()]);
    const rude = (g, x, y, k) => {
      const w = fag * 0.44,
        h = et * 0.62,
        X = x * fag + (fag - w) / 2 - k,
        Y = y * et + et * 0.2 - k;
      g.beginPath();
      if (buet) g.roundRect(X, Y, w + 2 * k, h + 2 * k, [w / 2, w / 2, 0, 0]);
      else g.rect(X, Y, w + 2 * k, h + 2 * k);
      return [X, Y, w + 2 * k, h + 2 * k];
    };
    const sprosser = (g, [X, Y, w, h], f) => {
      g.fillStyle = f;
      g.fillRect(X + w / 2 - 3, Y, 6, h);
      g.fillRect(X, Y + h * 0.36, w, 6);
      g.fillRect(X, Y + h * 0.7, w, 4);
    };
    const map = laerred(B, H, g => {
      g.fillStyle = grund;
      g.fillRect(0, 0, B, H);
      for (let i = 0; i < 260; i++) {
        g.fillStyle = r() < 0.5 ? '#0002' : '#fff1';
        g.fillRect(r() * B, r() * H, 20 + r() * 120, 3 + r() * 12);
      }
      for (let y = 0; y < 5; y++) {
        g.fillStyle = '#fff3';
        g.fillRect(0, y * et + et * 0.93, B, 9);
        g.fillStyle = '#0006';
        g.fillRect(0, y * et + et * 0.93 + 9, B, 8);
      }
      for (const [x, y] of ruder) {
        g.fillStyle = '#0005';
        rude(g, x, y, 16);
        g.fill();
        g.fillStyle = '#c9bca4';
        rude(g, x, y, 9);
        g.fill();
        g.fillStyle = '#0b0d12';
        const f = rude(g, x, y, 0);
        g.fill();
        sprosser(g, f, '#b9ae9b');
      }
      korn(g, B, H, r, 18);
    });
    const lys = laerred(B, H, g => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, B, H);
      for (const [x, y, t, a, b] of ruder) {
        if (!t) continue;
        const f = rude(g, x, y, 0),
          v = g.createLinearGradient(0, f[1], 0, f[1] + f[3]),
          h = 24 + a * 22;
        v.addColorStop(0, `hsl(${h} 80% ${60 + b * 14}%)`);
        v.addColorStop(1, `hsl(${h - 6} 70% ${22 + b * 16}%)`);
        g.fillStyle = v;
        g.fill();
        g.fillStyle = `hsl(${h} 45% 20% / .75)`;
        g.fillRect(f[0], f[1], f[2] * (0.1 + b * 0.2), f[3]);
        g.fillRect(f[0] + f[2] * (0.75 + a * 0.12), f[1], f[2] * 0.25, f[3]);
        sprosser(g, f, '#000');
      }
    });
    return { map: tekstur(map), emissiveMap: tekstur(lys) };
  }
  // Rådhusets blyindfattede ruder
  function blyruder() {
    const c = laerred(256, 512, (g, B, H) => {
      const r = terning(5),
        v = g.createLinearGradient(0, 0, 0, H);
      v.addColorStop(0, '#ffcf86');
      v.addColorStop(0.45, '#f0a552');
      v.addColorStop(1, '#8a4c1c');
      g.fillStyle = v;
      g.fillRect(0, 0, B, H);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 8; x++) {
          g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.28})` : `rgba(255,240,205,${r() * 0.22})`;
          g.fillRect(x * 32, y * 32, 32, 32);
        }
      g.strokeStyle = '#120a05';
      g.lineWidth = 3;
      for (let i = 0; i <= 8; i++) g.strokeRect(i * 32, -2, 0.1, H + 4);
      for (let i = 0; i <= 16; i++) g.strokeRect(-2, i * 32, B + 4, 0.1);
      const s = g.createLinearGradient(0, 0, B, 0);
      s.addColorStop(0, '#000a');
      s.addColorStop(0.22, '#0000');
      s.addColorStop(0.78, '#0000');
      s.addColorStop(1, '#000a');
      g.fillStyle = s;
      g.fillRect(0, 0, B, H);
    });
    return tekstur(c, true, false);
  }
  function urskive() {
    const S = 1024,
      rom = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    return laerred(S, S, g => {
      g.translate(S / 2, S / 2);
      const v = g.createRadialGradient(0, 0, 40, 0, 0, S / 2);
      v.addColorStop(0, '#fff3d4');
      v.addColorStop(0.7, '#ffe3ae');
      v.addColorStop(1, '#d9a866');
      g.fillStyle = v;
      g.beginPath();
      g.arc(0, 0, S / 2, 0, 7);
      g.fill();
      // blyindfatning
      g.strokeStyle = '#5b3d1d55';
      g.lineWidth = 3;
      for (const q of [110, 205, 300]) {
        g.beginPath();
        g.arc(0, 0, q, 0, 7);
        g.stroke();
      }
      for (let i = 0; i < 24; i++) {
        g.beginPath();
        g.moveTo(Math.cos((i * Math.PI) / 12) * 60, Math.sin((i * Math.PI) / 12) * 60);
        g.lineTo(Math.cos((i * Math.PI) / 12) * 500, Math.sin((i * Math.PI) / 12) * 500);
        g.stroke();
      }
      g.strokeStyle = '#3a2410';
      g.lineWidth = 9;
      for (const q of [312, 452, 500]) {
        g.beginPath();
        g.arc(0, 0, q, 0, 7);
        g.stroke();
      }
      for (let i = 0; i < 60; i++) {
        g.save();
        g.rotate((i * Math.PI) / 30);
        g.fillStyle = '#3a2410';
        g.fillRect(i % 5 ? -3 : -9, -496, i % 5 ? 6 : 18, 42);
        g.restore();
      }
      g.fillStyle = '#331e0c';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 104px Georgia, "Times New Roman", serif';
      rom.forEach((t, i) => {
        g.save();
        g.rotate((i * Math.PI) / 6);
        g.translate(0, -381);
        g.scale(t.length > 3 ? 0.7 : 0.86, 1.12);
        g.fillText(t, 0, 6);
        g.restore();
      });
    });
  }

  // --- Lys i skyggeprogrammet -------------------------------------------------
  // Alle materialer får samme tillæg: projektører langs facadefoden, gadelygter og en ujævn overflade,
  // så store flader ikke ligner tapet. Fyrværkeriets skær kommer fra BLITZ.
  const BLITZ = {
    uBlitzP: { value: Array.from({ length: 5 }, () => new T.Vector4(0, 100, 0, 0)) },
    uBlitzF: { value: Array.from({ length: 5 }, () => new T.Vector3()) },
    uTid: { value: 0 },
    uGloed: { value: new T.Vector3() }, // himlens skær lige nu
  };
  const LAMPER = [];
  const STOEJ = `
    float kh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ks(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const BLITZGLSL = `
    uniform vec4 uBlitzP[5]; uniform vec3 uBlitzF[5]; uniform vec3 uGloed;
    vec3 blitz(vec3 p, vec3 n){ vec3 s=uGloed*(.2+.45*max(n.y,0.));
      for(int i=0;i<5;i++){ vec3 d=uBlitzP[i].xyz-p; float r2=dot(d,d);
        s+=uBlitzF[i]*uBlitzP[i].w*(max(dot(n,d)/sqrt(r2),0.)*.85+.15)/(1.+r2*.00012); }
      return s; }`;
  function opsaet(
    m,
    { fod = 0, styrke = 0, afstand = 6, farve = [1, 0.62, 0.3], snavs = 0.35, ud = 1.3 } = {}
  ) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, BLITZ, {
        uLamper: { value: LAMPER },
        uVask: { value: new T.Vector4(fod, styrke, afstand, ud) },
        uVaskF: { value: new T.Vector3(...farve) },
      });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vVerd; varying vec3 vVN;')
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 vp=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            vp=instanceMatrix*vp;
          #endif
          vVerd=(modelMatrix*vp).xyz; vVN=normalize(mat3(modelMatrix)*objectNormal);`
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vVerd; varying vec3 vVN;
          uniform vec4 uVask; uniform vec3 uVaskF; uniform vec3 uLamper[${LAMPER.length}];
          ${STOEJ}${BLITZGLSL}`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float gr=ks(vVerd*vec3(.35,.09,.35))*.6+ks(vVerd*vec3(1.7,.5,1.7))*.4;
          diffuseColor.rgb*=mix(1.,.45+gr*1.05,${snavs.toFixed(2)});`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          vec3 vn=inverseTransformDirection(normal,viewMatrix);
          vec3 till=blitz(vVerd,vn);
          if(uVask.y>0.){
            vec3 an=abs(vVN); float s=an.x>an.z?vVerd.z:vVerd.x;
            vec3 tg=an.x>an.z?vec3(0,0,1):vec3(1,0,0); vec3 udn=normalize(vec3(vVN.x,0.,vVN.z)+1e-4);
            float hj=vVerd.y-uVask.x; float c=floor(s/uVask.z);
            if(hj>-1.) for(int i=-1;i<=1;i++){ float ls=(c+float(i)+.5)*uVask.z;
              vec3 L=tg*(ls-s)+udn*uVask.w+vec3(0.,-1.-hj,0.); float r=length(L);
              float ds=(ls-s)/(.75+hj*.17);
              till+=uVaskF*uVask.y*max(dot(vn,L/r)+.10,0.)*exp(-ds*ds)*3.6/pow(r,.8)*(1.-smoothstep(16.,56.,hj)*.8); } }
          for(int i=0;i<${LAMPER.length};i++){ vec3 L=uLamper[i]-vVerd; float r2=dot(L,L);
            if(r2<1600.) till+=vec3(1.,.66,.36)*max(dot(vn,L)/sqrt(r2),0.)*16./(6.+r2)*(1.-r2/1600.); }
          totalEmissiveRadiance+=diffuseColor.rgb*till;`
        );
    };
    m.customProgramCacheKey = () => `kl${snavs}`;
    return m;
  }

  // --- Former -----------------------------------------------------------------
  const M4 = new T.Matrix4();
  // Kasse med teksturmål i meter. Bunden udelades.
  function kasse(b, h, d, u = 1, v = 1) {
    const p = [],
      n = [],
      uv = [],
      side = (a, B, C, D, N, w, hh) => {
        p.push(...a, ...B, ...C, ...a, ...C, ...D);
        for (let i = 0; i < 6; i++) n.push(...N);
        uv.push(0, 0, w / u, 0, w / u, hh / v, 0, 0, w / u, hh / v, 0, hh / v);
      },
      x = b / 2,
      z = d / 2;
    side([-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1], b, h);
    side([x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [0, 0, -1], b, h);
    side([x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z], [1, 0, 0], d, h);
    side([-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z], [-1, 0, 0], d, h);
    side([-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [0, 1, 0], b, d);
    return geo(p, n, uv);
  }
  function geo(p, n, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  // Flade af punkter i rækkefølge mod uret. Bruges til tage.
  function flade(pk, u = 1) {
    const a = new T.Vector3(...pk[0]),
      e1 = new T.Vector3(...pk[1]).sub(a),
      n = e1
        .clone()
        .cross(new T.Vector3(...pk[2]).sub(a))
        .normalize(),
      tx = e1.clone().normalize(),
      ty = n.clone().cross(tx),
      p = [],
      N = [],
      uv = [];
    for (let i = 1; i < pk.length - 1; i++)
      for (const q of [pk[0], pk[i], pk[i + 1]]) {
        const d = new T.Vector3(...q).sub(a);
        p.push(...q);
        N.push(n.x, n.y, n.z);
        uv.push(d.dot(tx) / u, d.dot(ty) / u);
      }
    return geo(p, N, uv);
  }
  // Valmet tag: b x d ved foden, r er rygningens længde langs den længste side
  function tag(b, d, h, u = 2, stejl = 0.5) {
    const x = b / 2,
      z = d / 2,
      lx = b >= d ? Math.max(0, x - z * 2 * stejl) : 0,
      lz = b >= d ? 0 : Math.max(0, z - x * 2 * stejl),
      A = [-x, 0, z],
      B = [x, 0, z],
      C = [x, 0, -z],
      D = [-x, 0, -z];
    const P = [-lx, h, lz],
      Q = [lx, h, lz],
      R = [lx, h, -lz],
      S = [-lx, h, -lz];
    return KL.saml(
      b >= d
        ? [flade([A, B, Q, P], u), flade([B, C, Q], u), flade([C, D, P, Q], u), flade([D, A, P], u)]
        : [flade([A, B, P], u), flade([B, C, R, P], u), flade([C, D, R], u), flade([D, A, P, R], u)]
    );
  }
  KL.saml = l =>
    T.mergeGeometries(
      l.map(g => {
        const x = g.index ? g.toNonIndexed() : g;
        for (const k of Object.keys(x.attributes))
          if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k);
        x.morphAttributes = {};
        return x;
      })
    );

  const bue = (x, y, b, h, n = 10) => {
    // Rundbuet hul: b bred, h høj i alt
    const s = new T.Path(),
      r = b / 2;
    s.moveTo(x - r, y);
    s.lineTo(x + r, y);
    s.lineTo(x + r, y + h - r);
    for (let i = 1; i <= n; i++) {
      const a = (i / n) * Math.PI;
      s.lineTo(x + Math.cos(a) * r, y + h - r + Math.sin(a) * r);
    }
    s.lineTo(x - r, y);
    return s;
  };

  KL.byg = function byg(kval) {
    const scene = new T.Scene(),
      r = terning(1905),
      bunker = new Map(),
      mat = {};
    // Gadelygter og klokkernes lamper skal kendes, før materialerne laves
    for (const x of [-42, -14, 16, 42])
      for (const z of [28, 66, 104]) LAMPER.push(new T.Vector3(x, 8.2, z));
    LAMPER.push(
      new T.Vector3(-34.2, 72.6, -44.4),
      new T.Vector3(-27.8, 72.6, -44.4),
      new T.Vector3(-31, 72.4, -51.6)
    );

    const std = o => new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
    const sten = murvaerk();
    for (const t of Object.values(sten)) t.repeat.set(1 / 2.4, 1 / 2.4);
    mat.mur = opsaet(std({ ...sten, normalScale: new T.Vector2(1.3, 1.3) }), {
      styrke: 3.6,
      afstand: 4.75,
    });
    mat.taarnmur = opsaet(std({ ...sten, normalScale: new T.Vector2(1.1, 1.1) }), {
      fod: 21,
      styrke: 3.4,
      afstand: 4,
      ud: 2.4,
    });
    const kalk = stenflade(11, '#bfb29a', ['#fff', '#7d6f58', '#d8cbb2']),
      gran = stenflade(12, '#6d6864', ['#222', '#b8aaa5', '#8d7772', '#403c3a'], 60);
    for (const t of [...Object.values(kalk), ...Object.values(gran)]) t.repeat.set(0.5, 0.5);
    mat.kalk = opsaet(std(kalk), { styrke: 2.3, afstand: 4.75 });
    mat.taarnkalk = opsaet(std(kalk), { fod: 21, styrke: 3.2, afstand: 4, ud: 2.4 });
    mat.granit = opsaet(std({ ...gran, roughness: 0.6 }), { styrke: 1.8, afstand: 4.75 });
    mat.skifer = opsaet(std({ ...skifer(), roughness: 0.42 }), {});
    const ir = stenflade(13, '#51695f', ['#7f9e92', '#2b3d37', '#668378', '#3a4a42'], 24);
    mat.kobber = opsaet(std({ ...ir, roughness: 0.55, metalness: 0.25 }), {
      fod: 60,
      styrke: 0.9,
      afstand: 5,
      ud: 3,
      farve: [1, 0.8, 0.55],
    });
    mat.guld = opsaet(
      std({
        color: '#ffc04d',
        metalness: 1,
        roughness: 0.28,
        envMapIntensity: 1,
        emissive: '#5a3200',
        emissiveIntensity: 0.9,
      }),
      { styrke: 2, snavs: 0.1 }
    );
    mat.bronze = opsaet(std({ color: '#6b4a2c', metalness: 0.9, roughness: 0.42 }), {
      styrke: 1.2,
      snavs: 0.5,
    });
    mat.trae = opsaet(std({ color: '#4d3320', roughness: 0.8 }), { snavs: 0.6 });
    const tegl = stenflade(15, '#5b3127', ['#7a4132', '#33201b', '#6b3a2c'], 40);
    mat.tegl = opsaet(std({ ...tegl, roughness: 0.85 }), {});
    mat.sort = opsaet(std({ color: '#14161a', roughness: 0.5, metalness: 0.6 }), {});
    mat.moerk = new T.MeshBasicMaterial({ color: '#040405' });
    const bly = blyruder();
    mat.rude = std({
      map: bly,
      color: '#1a1a22',
      emissiveMap: bly,
      emissive: '#ffffff',
      emissiveIntensity: 1.5,
      roughness: 0.18,
      metalness: 0.2,
    });
    mat.rudeslukket = opsaet(std({ color: '#0c1118', roughness: 0.12, metalness: 0.5 }), {
      snavs: 0,
    });
    const lampe = (f, s) => new T.MeshBasicMaterial({ color: new T.Color(f).multiplyScalar(s) });
    mat.lampe = lampe('#ffc98a', 4.5);

    const til = (m, g, x = 0, y = 0, z = 0, ry = 0, sk = 1) => {
      M4.makeRotationY(ry);
      M4.scale(typeof sk === 'number' ? new T.Vector3(sk, sk, sk) : sk);
      M4.setPosition(x, y, z);
      g.applyMatrix4(M4);
      if (!bunker.has(m)) bunker.set(m, []);
      bunker.get(m).push(g);
      return g;
    };

    // En mur med huller. Den ligger i xy-planet, vender mod +z og drejes på plads.
    function mur(m, b, h, huller, X, Y, Z, ry, tyk = 0.7) {
      const s = new T.Shape();
      s.moveTo(-b / 2, 0);
      s.lineTo(b / 2, 0);
      s.lineTo(b / 2, h);
      s.lineTo(-b / 2, h);
      s.lineTo(-b / 2, 0);
      const ramme = m === 'taarnmur' ? 'taarnkalk' : 'kalk';
      for (const w of huller) {
        const [x, y, bb, hh, art] = w;
        s.holes.push(bue(x, y, bb, hh));
        const plads = (mm, g, px, py, pz) => {
          g.translate(px, py, pz);
          til(mm, g, X, Y, Z, ry);
        };
        if (art === 'aaben') continue;
        const taendt = art === 'taendt' || (art !== 'slukket' && r() < 0.72);
        plads(
          taendt ? 'rude' : 'rudeslukket',
          new T.PlaneGeometry(bb, hh),
          x,
          y + hh / 2,
          -tyk + 0.18
        );
        // Sålbænk, buesten og sprosser
        plads(ramme, kasse(bb + 0.5, 0.22, 0.4), x, y - 0.22, 0.05);
        const ring = new T.Shape(),
          R = bb / 2;
        ring.absarc(0, 0, R + 0.24, 0, Math.PI, false);
        ring.absarc(0, 0, R, Math.PI, 0, true);
        plads(
          ramme,
          new T.ExtrudeGeometry(ring, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }),
          x,
          y + hh - R,
          0
        );
        if (bb > 1.3) {
          plads(ramme, kasse(0.13, hh - 0.12, 0.2), x, y, -tyk + 0.3);
          plads(ramme, kasse(bb, 0.13, 0.2), x, y + (hh - R) * 0.98, -tyk + 0.3);
          if (hh > 3.4) plads(ramme, kasse(bb, 0.11, 0.18), x, y + hh * 0.38, -tyk + 0.3);
        }
      }
      const g = new T.ExtrudeGeometry(s, { depth: tyk, bevelEnabled: false });
      g.translate(0, 0, -tyk);
      til(m, g, X, Y, Z, ry);
    }
    const baand = (m, b, y, h, ud, X, Z, ry) => {
      const g = kasse(b, h, ud * 2);
      til(m, g, X, y, Z, ry);
    };
    // Murkrone med svalehaleformede tinder
    function krone(m, b, X, Y, Z, ry, trin = 2.1, sk = 1) {
      const n = Math.max(2, Math.round(b / trin));
      for (let i = 0; i < n; i++) {
        const w = 0.62 * sk,
          s = new T.Shape();
        s.moveTo(-w, 0);
        s.lineTo(w, 0);
        s.lineTo(w, 1.75 * sk);
        s.lineTo(0, 1.15 * sk);
        s.lineTo(-w, 1.75 * sk);
        s.lineTo(-w, 0);
        const g = new T.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false });
        g.translate(-b / 2 + (i + 0.5) * (b / n), 0, -0.4);
        til(m, g, X, Y, Z, ry);
      }
    }
    // Tandsnit under gesimsen
    function tandsnit(m, b, X, Y, Z, ry, trin = 0.9) {
      const n = Math.round(b / trin);
      for (let i = 0; i < n; i++) {
        const g = kasse(0.42, 0.7, 0.5);
        g.translate(-b / 2 + (i + 0.5) * (b / n), 0, 0.2);
        til(m, g, X, Y, Z, ry);
      }
    }

    // --- Rådhuset ---------------------------------------------------------------
    const huller = (b, midt, side) => {
      const l = [],
        n = Math.floor((b - 3) / side);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * side;
        if (Math.abs(x) < midt) continue;
        l.push([x - 0.85, 2.6, 1.1, 2.5], [x + 0.85, 2.6, 1.1, 2.5]);
        l.push([x - 0.95, 7.6, 1.25, 3], [x + 0.95, 7.6, 1.25, 3]);
        l.push([x, 13.2, 2.7, 4.7]);
      }
      return l;
    };
    const FB = 68,
      GH = 20.4; // gesims
    // Forfacaden: to fløje om et midterparti, der springer frem
    for (const s of [-1, 1]) {
      const b = 24.5,
        x = s * (9.5 + b / 2);
      mur('mur', b, GH, huller(b, 0, 4.75), x, 0, 0, 0);
      baand('granit', b, 0, 1.7, 0.35, x, 0, 0);
      baand('kalk', b, 6.4, 0.32, 0.2, x, 0, 0);
      baand('kalk', b, 11.9, 0.45, 0.28, x, 0, 0);
      baand('kalk', b, 9.2, 0.14, 0.07, x, 0, 0);
      baand('kalk', b, 15.2, 0.14, 0.07, x, 0, 0);
      baand('kalk', b, 4.2, 0.14, 0.07, x, 0, 0);
      tandsnit('kalk', b, x, GH - 1.1, 0, 0);
      baand('kalk', b, GH - 0.35, 0.4, 0.75, x, 0, 0);
      krone('mur', b, x, GH, 0.25, 0);
      til('mur', kasse(b, 0.9, 0.5), x, GH, 0);
    }
    {
      const b = 19,
        z = 1.5,
        H = 24.6;
      mur(
        'mur',
        b,
        H,
        [
          [0, 0.4, 3.6, 5.6, 'slukket'],
          [-6.4, 2.6, 1.3, 2.8],
          [6.4, 2.6, 1.3, 2.8],
          [-6.4, 7.6, 1.6, 3.2],
          [-3.4, 7.6, 1.6, 3.2],
          [3.4, 7.6, 1.6, 3.2],
          [6.4, 7.6, 1.6, 3.2],
          [0, 13.6, 2.6, 5.6, 'aaben'],
          [-6, 13.2, 2.9, 5.2, 'taendt'],
          [6, 13.2, 2.9, 5.2, 'taendt'],
        ],
        0,
        0,
        z,
        0,
        1.1
      );
      for (const s of [-1, 1]) {
        const g = mur; // siderne på fremspringet
        g('mur', 1.6, H, [], s * 9.5, 0, 0.75, (s * Math.PI) / 2, 0.4);
      }
      baand('granit', b, 0, 1.7, 0.4, 0, z, 0);
      baand('kalk', b, 6.6, 0.35, 0.25, 0, z, 0);
      baand('kalk', b, 11.9, 0.45, 0.3, 0, z, 0);
      tandsnit('kalk', b, 0, H - 1.1, z, 0);
      baand('kalk', b, H - 0.35, 0.4, 0.75, 0, z, 0);
      krone('mur', b, 0, H, z + 0.2, 0);
      til('mur', kasse(b, 0.9, 0.5), 0, H, z);
      til('mur', kasse(b, H - GH + 0.6, 6), 0, GH - 0.6, -2.3);
      // Byvåben i guld mellem to tårne på kronen
      til('mur', kasse(4.6, 3.4, 0.6), 0, H + 0.6, z);
      til('guld', kasse(3.4, 2.3, 0.3), 0, H + 1.1, z + 0.35);
      // Portal, trappe og balkon
      for (let i = 0; i < 5; i++)
        til('granit', kasse(9 - i * 0.9, 0.16, 3.4 - i * 0.6), 0, i * 0.16, z + 1);
      for (const s of [-1, 1]) {
        til('granit', new T.CylinderGeometry(0.34, 0.4, 4.4, 14), s * 2.5, 2.9, z + 0.5);
        til('granit', kasse(1, 0.5, 1), s * 2.5, 5.1, z + 0.5);
        til('lampe', new T.SphereGeometry(0.28, 12, 8), s * 3.6, 4.6, z + 0.9);
      }
      til('granit', kasse(7, 0.45, 2.2), 0, 12.1, z + 1);
      for (let i = -5; i <= 5; i++) til('granit', kasse(0.22, 0.95, 0.22), i * 0.64, 12.5, z + 1.9);
      til('granit', kasse(7, 0.2, 0.35), 0, 13.4, z + 1.9);
      for (const s of [-1, 1]) til('granit', kasse(0.6, 1.1, 1.5), s * 2.6, 11, z + 0.7);
      // Den forgyldte biskop i nichen
      til('taarnmur', kasse(3, 6, 0.2), 0, 13.4, z - 1.05);
      const st = [];
      st.push(
        new T.LatheGeometry(
          [
            [0.95, 0],
            [0.8, 0.5],
            [0.62, 1.6],
            [0.72, 2.5],
            [0.5, 3.1],
            [0.16, 3.25],
          ].map(q => new T.Vector2(...q)),
          14
        )
      );
      st.push(new T.SphereGeometry(0.33, 12, 10).translate(0, 3.55, 0));
      st.push(new T.ConeGeometry(0.34, 0.75, 10).translate(0, 4.1, 0));
      st.push(new T.CylinderGeometry(0.05, 0.05, 4.4, 6).translate(0.95, 2.2, 0.3));
      st.push(new T.TorusGeometry(0.28, 0.05, 6, 14).translate(0.95, 4.5, 0.3));
      st.push(new T.CylinderGeometry(0.16, 0.2, 1.3, 8).rotateZ(1.0).translate(0.6, 2.5, 0.2));
      til('guld', KL.saml(st), 0, 13.7, z - 0.25);
    }
    // Hjørnekarnapper med halvkegler i kobber
    for (const s of [-1, 1]) {
      const x = s * FB * 0.5;
      til('mur', new T.CylinderGeometry(2.9, 2.9, 15.4, 20, 1), x, 6.9 + 7.7, -0.6);
      til('kalk', new T.CylinderGeometry(3.05, 1.2, 2.2, 20), x, 5.9, -0.6);
      for (const y of [7, 11.9, 17.9, 21.8])
        til('kalk', new T.CylinderGeometry(3.1, 3.1, 0.35, 20), x, y, -0.6);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + ((i - 3) * Math.PI) / 5.2,
          ry = Math.PI / 2 - -a;
        for (const [y, h] of [
          [8.2, 2.6],
          [13.2, 3.8],
        ])
          til(
            r() < 0.7 ? 'rude' : 'rudeslukket',
            new T.PlaneGeometry(1, h),
            x + Math.sin(ry - Math.PI) * -2.93 * -1,
            y + h / 2,
            -0.6 + Math.cos(ry - Math.PI) * 2.93,
            ry - Math.PI
          );
      }
      til('skifer', new T.ConeGeometry(3.3, 7.4, 20), x, 25.8, -0.6);
      til('guld', new T.SphereGeometry(0.35, 12, 8), x, 29.7, -0.6);
      til('guld', new T.ConeGeometry(0.12, 2, 8), x, 30.8, -0.6);
    }
    // Seks vægtere på murkronen
    for (const x of [-29, -20.5, -12.5, 12.5, 20.5, 29]) {
      const v = [
        new T.LatheGeometry(
          [
            [0.75, 0],
            [0.62, 0.8],
            [0.46, 1.7],
            [0.5, 2.2],
            [0.14, 2.5],
          ].map(q => new T.Vector2(...q)),
          12
        ),
        new T.SphereGeometry(0.25, 10, 8).translate(0, 2.68, 0),
        new T.CylinderGeometry(0.3, 0.42, 0.18, 12).translate(0, 2.88, 0),
        new T.CylinderGeometry(0.04, 0.04, 4, 6).translate(0.62, 2, 0.2),
        new T.IcosahedronGeometry(0.2, 0).translate(0.62, 4.05, 0.2),
      ];
      til('kalk', kasse(1.6, 1.3, 1), x, GH + 0.6, 0.2);
      til('bronze', KL.saml(v), x, GH + 1.9, 0.2);
    }
    // Længdefløjene og tagene. Rådhuset er 105 meter dybt med to gårde.
    const DYB = 105;
    for (const s of [-1, 1]) {
      const l = [];
      for (let i = 0; i < 20; i++) {
        const x = (i - 9.5) * 5;
        l.push([x - 0.9, 2.6, 1.2, 2.4], [x + 0.9, 2.6, 1.2, 2.4]);
        l.push([x - 0.9, 7.6, 1.2, 2.8], [x + 0.9, 7.6, 1.2, 2.8]);
        l.push([x, 13.4, 2.2, 3.8]);
      }
      mur('mur', DYB, GH, l, s * FB * 0.5, 0, -DYB / 2, (s * Math.PI) / 2);
      const ry = (s * Math.PI) / 2;
      for (const [y, h, u] of [
        [6.4, 0.3, 0.2],
        [11.9, 0.4, 0.25],
        [GH - 0.35, 0.4, 0.7],
      ])
        baand('kalk', DYB, y, h, u, s * FB * 0.5, -DYB / 2, ry);
      baand('granit', DYB, 0, 1.6, 0.3, s * FB * 0.5, -DYB / 2, ry);
      krone('mur', DYB, s * FB * 0.5, GH, -DYB / 2, ry, 2.8);
      til('skifer', tag(15, DYB, 8.5), s * (FB / 2 - 7.8), GH + 0.2, -DYB / 2);
    }
    for (const z of [-8, -49, -DYB + 7]) til('skifer', tag(FB - 1, 14.5, 9), 0, GH + 0.2, z);
    til('mur', kasse(FB, GH, 0.6), 0, 0, -DYB);
    til('skifer', kasse(FB - 2, 0.4, DYB - 2), 0, GH - 3, -DYB / 2);
    // Glastaget over hallen er lyst indefra
    til('rudeslukket', tag(36, 24, 4), 0, GH - 1, -28.5);
    for (let i = 0; i < 26; i++) {
      const x = -30 + r() * 60,
        z = [-8, -49, -98][i % 3];
      til('mur', kasse(1.2, 3.4 + r() * 2, 1), x, GH + 6.5, z + (r() - 0.5) * 4);
    }
    // Duetårnet
    til('mur', kasse(8, 34, 8), 30, 0, -48);
    krone('mur', 8, 30, 34, -44, 0, 1.6, 0.8);
    til('kobber', new T.ConeGeometry(5.3, 11, 4).rotateY(Math.PI / 4), 30, 39.6, -48);

    // --- Rådhustårnet: 105,6 meter ------------------------------------------------
    const TX = -31,
      TZ = -48,
      TB = 11,
      UR = 57;
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2,
        X = TX + (Math.sin(ry) * TB) / 2,
        Z = TZ + (Math.cos(ry) * TB) / 2,
        l = [];
      for (const y of [28, 36, 44])
        l.push([-1.7, y, 0.75, 2.5, 'slukket'], [1.7, y, 0.75, 2.5, 'slukket']);
      for (let i = -2; i <= 2; i++) l.push([i * 1.9, 64.6, 1.25, 4.6, 'aaben']);
      mur('taarnmur', TB, 71, l, X, 0, Z, ry, 0.9);
      // Lisener på hjørnerne og blændinger giver den lange mur liv
      for (const s of [-1, 1]) {
        const g = kasse(1.5, 62, 0.36);
        g.translate((s * (TB - 1.4)) / 2, 0, 0.1);
        til('taarnmur', g, X, 0, Z, ry);
      }
      for (const [y, h, u] of [
        [24, 0.4, 0.25],
        [50.4, 0.45, 0.4],
        [62.6, 0.5, 0.55],
        [70.4, 0.55, 0.9],
      ])
        baand('taarnkalk', TB + 0.6, y, h, u, X, Z, ry);
      tandsnit('taarnkalk', TB + 0.4, X, 61.9, Z, ry, 0.8);
      tandsnit('taarnmur', TB + 0.8, X, 69.6, Z, ry, 0.8);
      krone(
        'taarnmur',
        TB + 1.2,
        X + Math.sin(ry) * 0.55,
        71,
        Z + Math.cos(ry) * 0.55,
        ry,
        1.55,
        0.85
      );
      for (let i = -2; i <= 3; i++)
        til(
          'taarnkalk',
          new T.CylinderGeometry(0.16, 0.16, 3.6, 8),
          X + Math.cos(ry) * (i - 0.5) * 1.9,
          66.4,
          Z - Math.sin(ry) * (i - 0.5) * 1.9
        );
      // Urskivens ramme
      const kr = new T.RingGeometry(3.28, 3.85, 56);
      til('taarnkalk', kr, X + Math.sin(ry) * 0.22, UR - 0.6, Z + Math.cos(ry) * 0.22, ry);
      til(
        'guld',
        new T.TorusGeometry(3.3, 0.13, 10, 64),
        X + Math.sin(ry) * 0.3,
        UR - 0.6,
        Z + Math.cos(ry) * 0.3,
        ry
      );
      til(
        'guld',
        new T.TorusGeometry(3.82, 0.07, 8, 64),
        X + Math.sin(ry) * 0.26,
        UR - 0.6,
        Z + Math.cos(ry) * 0.26,
        ry
      );
      // Hjørnetårne
      const hx = TX + ((k < 2 ? 1 : -1) * (TB + 0.6)) / 2,
        hz = TZ + ((k % 3 ? -1 : 1) * (TB + 0.6)) / 2;
      til('taarnmur', new T.CylinderGeometry(1.05, 1.05, 5.4, 8), hx, 72.6, hz);
      til('taarnkalk', new T.CylinderGeometry(1.2, 0.4, 1.4, 8), hx, 69.4, hz);
      til('kobber', new T.ConeGeometry(1.25, 3.6, 8), hx, 77.1, hz);
      til('guld', new T.SphereGeometry(0.16, 8, 6), hx, 79, hz);
    }
    til('skifer', kasse(TB - 0.4, 0.4, TB - 0.4), TX, 63.4, TZ);
    // Åbent klokkestokværk i kobber, spir, forgyldt krone og hane
    til('kobber', kasse(TB - 1.4, 0.8, TB - 1.4), TX, 71, TZ);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        til('kobber', kasse(1.1, 8, 1.1), TX + sx * 4.1, 71.4, TZ + sz * 4.1);
        til('kobber', kasse(0.35, 8, 0.35), TX + sx * 1.35, 71.4, TZ + sz * 4.2);
        til('kobber', kasse(0.35, 8, 0.35), TX + sx * 4.2, 71.4, TZ + sz * 1.35);
      }
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2;
      for (const i of [-1, 0, 1]) {
        const s = new T.Shape();
        s.moveTo(-1.3, 0);
        s.lineTo(1.3, 0);
        s.lineTo(1.3, 1.7);
        s.lineTo(-1.3, 1.7);
        s.holes.push(
          (() => {
            const q = new T.Path();
            q.moveTo(-1.15, 0);
            q.lineTo(1.15, 0);
            q.absarc(0, 0, 1.15, 0, Math.PI, false);
            return q;
          })()
        );
        const g = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
        g.translate(i * 2.7, 0, 4.15);
        til('kobber', g, TX, 78, TZ, ry);
      }
    }
    til('kobber', kasse(10, 0.7, 10), TX, 79.6, TZ);
    const spir = (y0, y1, a, b) =>
      til(
        'kobber',
        new T.CylinderGeometry(b, a, y1 - y0, 4, 1).rotateY(Math.PI / 4),
        TX,
        (y0 + y1) / 2,
        TZ
      );
    spir(80.3, 83.6, 7, 4.5);
    spir(83.6, 97.5, 4.5, 0.95);
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2,
        g = new T.ConeGeometry(0.8, 2.6, 4).rotateY(Math.PI / 4).translate(0, 85.6, 2.9);
      til('kobber', g, TX, 0, TZ, ry);
      const f = new T.CylinderGeometry(0.09, 0.09, 15, 6);
      f.rotateX(-0.243).translate(0, 90.3, 1.9);
      til('kobber', f, TX, 0, TZ, ry + Math.PI / 4);
    }
    til('kobber', new T.CylinderGeometry(1.1, 0.9, 0.5, 12), TX, 97.6, TZ);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      til(
        'guld',
        new T.TorusGeometry(0.9, 0.08, 6, 12, Math.PI).rotateZ(-Math.PI / 2),
        TX,
        98.8,
        TZ,
        a
      );
      til(
        'guld',
        new T.ConeGeometry(0.12, 0.7, 6),
        TX + Math.cos(a) * 1.05,
        98.3,
        TZ + Math.sin(a) * 1.05
      );
    }
    til('guld', new T.CylinderGeometry(0.09, 0.14, 5, 8), TX, 101.6, TZ);
    til('guld', new T.SphereGeometry(0.42, 14, 10), TX, 100.6, TZ);
    {
      // Vejrhanen
      const s = new T.Shape();
      s.moveTo(-1, 0.3);
      s.quadraticCurveTo(-1.35, 1, -0.9, 1.35);
      s.quadraticCurveTo(-0.6, 0.7, 0, 0.65);
      s.quadraticCurveTo(0.35, 0.8, 0.5, 1.4);
      s.lineTo(0.72, 1.5);
      s.lineTo(1.05, 1.22);
      s.lineTo(0.75, 1.15);
      s.quadraticCurveTo(0.8, 0.2, 0.1, 0);
      s.quadraticCurveTo(-0.5, -0.1, -1, 0.3);
      til(
        'guld',
        new T.ExtrudeGeometry(s, {
          depth: 0.12,
          bevelEnabled: true,
          bevelSize: 0.03,
          bevelThickness: 0.03,
        }),
        TX,
        104.05,
        TZ,
        0.5
      );
    }

    // --- Ure: fire lysende skiver med visere, der følger simulatorens tid ----------
    const skive = tekstur(urskive(), true, false),
      visere = [],
      visermat = std({ color: '#2b1808', roughness: 0.4, metalness: 0.5 });
    const viser = (l, b, hale) => {
      const s = new T.Shape();
      s.moveTo(-b * 0.5, -hale);
      s.lineTo(b * 0.5, -hale);
      s.lineTo(b * 0.42, l * 0.55);
      s.lineTo(b * 1.05, l * 0.68);
      s.lineTo(0, l);
      s.lineTo(-b * 1.05, l * 0.68);
      s.lineTo(-b * 0.42, l * 0.55);
      return new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
    };
    const vt = viser(2.05, 0.3, 0.55),
      vm = viser(3.0, 0.2, 0.75);
    for (let k = 0; k < 4; k++) {
      const g = new T.Group(),
        ry = (k * Math.PI) / 2;
      g.position.set(
        TX + Math.sin(ry) * (TB / 2 + 0.24),
        UR - 0.6,
        TZ + Math.cos(ry) * (TB / 2 + 0.24)
      );
      g.rotation.y = ry;
      const d = new T.Mesh(
        new T.CircleGeometry(3.28, 64),
        new T.MeshBasicMaterial({ map: skive, color: new T.Color(0.8, 0.72, 0.58) })
      );
      const a = new T.Mesh(vt, visermat),
        b = new T.Mesh(vm, visermat),
        c = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.3, 16).rotateX(Math.PI / 2), mat.guld);
      a.position.z = 0.1;
      b.position.z = 0.2;
      c.position.z = 0.2;
      g.add(d, a, b, c);
      scene.add(g);
      visere.push([a, b]);
    }

    // --- Klokkerne -------------------------------------------------------------------
    const klokker = {};
    const profil = [
      [0, 1],
      [0.18, 0.99],
      [0.3, 0.95],
      [0.35, 0.86],
      [0.38, 0.66],
      [0.42, 0.44],
      [0.5, 0.26],
      [0.6, 0.12],
      [0.645, 0.05],
      [0.63, 0],
      [0.58, 0.02],
      [0.5, 0.14],
      [0.4, 0.34],
      [0.33, 0.6],
      [0.28, 0.88],
      [0, 0.92],
    ].map(q => new T.Vector2(...q));
    const klokkemat = opsaet(
      std({
        color: '#8f6b3e',
        metalness: 1,
        roughness: 0.34,
        ...{
          normalMap: stenflade(14, '#808080', ['#fff', '#000'], 30).normalMap,
          normalScale: new T.Vector2(0.35, 0.35),
        },
      }),
      { snavs: 0.55 }
    );
    klokkemat.side = T.DoubleSide;
    const haeng = (id, x, y, z, h) => {
      const g = new T.Group();
      g.position.set(TX + x, y, TZ + z);
      g.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; // hammeren ses fra siden
      const k = new T.Mesh(new T.LatheGeometry(profil, 48), klokkemat);
      k.scale.setScalar(h);
      k.position.y = -h;
      const ring = y2 => {
        const t = new T.Mesh(
          new T.TorusGeometry(0.392 * h, 0.012 * h, 6, 48).rotateX(Math.PI / 2),
          klokkemat
        );
        t.position.y = y2;
        t.scale.set(y2 > -0.4 * h ? 0.93 : 1.2, 1, y2 > -0.4 * h ? 0.93 : 1.2);
        g.add(t);
      };
      ring(-0.18 * h);
      ring(-0.235 * h);
      ring(-0.7 * h);
      const aag = new T.Mesh(kasse(h * 1.25, h * 0.24, h * 0.24), mat.trae);
      aag.position.y = 0.05;
      const arm = new T.Group(),
        skaft = new T.Mesh(
          new T.CylinderGeometry(0.03, 0.03, h * 0.8, 8).translate(0, -h * 0.4, 0),
          mat.sort
        ),
        hoved = new T.Mesh(
          new T.CylinderGeometry(h * 0.085, h * 0.085, h * 0.26, 16).rotateX(Math.PI / 2),
          mat.sort
        );
      hoved.position.y = -h * 0.86;
      arm.add(skaft, hoved);
      arm.position.set(0, -0.05 * h, h * 0.82);
      g.add(k, aag, arm);
      scene.add(g);
      klokker[id] = { gruppe: g, arm, klokke: k, slag: -99 };
    };
    haeng('T', 0, 75.7, 0, 1.95);
    haeng('H', -2.35, 75.7, 1.5, 0.92);
    haeng('A', 2.35, 75.7, 1.5, 1.04);
    haeng('G', -2.6, 75.7, -1.9, 1.17);
    haeng('E', 2.6, 75.7, -1.9, 1.38);
    for (const z of [-1.9, 0, 1.5]) til('trae', kasse(9, 0.38, 0.34), TX, 75.85, TZ + z);
    for (const x of [-4, 4]) til('trae', kasse(0.34, 0.4, 8.6), TX + x, 76.1, TZ);
    for (const [x, z] of [
      [-3.2, 3.6],
      [3.2, 3.6],
      [0, -3.6],
    ])
      til('lampe', new T.SphereGeometry(0.1, 8, 6), TX + x, 72.6, TZ + z);

    // --- Byen omkring pladsen ----------------------------------------------------------
    const stile = [
      byfacade(101, '#6a4338', 0.34, false),
      byfacade(102, '#9a8f79', 0.3, false),
      byfacade(103, '#7d7b76', 0.4, true),
      byfacade(104, '#8f755b', 0.32, true),
      byfacade(105, '#50555d', 0.5, false),
      byfacade(106, '#57302a', 0.28, true),
    ];
    stile.forEach((s, i) => {
      mat['by' + i] = opsaet(
        std({ ...s, emissive: '#fff', emissiveIntensity: 0.95, roughness: 0.8 }),
        {
          styrke: 2.6,
          afstand: 9,
          snavs: 0.5,
          ud: 3,
        }
      );
    });
    mat.butik = new T.MeshBasicMaterial({
      map: tekstur(
        laerred(512, 128, (g, B, H) => {
          const q = terning(77);
          for (let i = 0; i < 8; i++) {
            const h = [36, 40, 200, 30, 345, 45, 28, 180][i];
            const v = g.createLinearGradient(0, 0, 0, H);
            v.addColorStop(0, `hsl(${h} 60% 78%)`);
            v.addColorStop(1, `hsl(${h} 45% 34%)`);
            g.fillStyle = v;
            g.fillRect(i * 64, 0, 64, H);
            g.fillStyle = `hsl(${h} 40% 22%)`;
            for (let j = 0; j < 5; j++)
              g.fillRect(i * 64 + q() * 56, H - 20 - q() * 50, 4 + q() * 9, 80);
            g.fillStyle = '#060606';
            g.fillRect(i * 64, 0, 5, H);
            g.fillRect(i * 64, 0, 64, 9);
          }
        })
      ),
    });
    const hus = (x, z, b, d, h, stil, th = 5 + r() * 3, butik = false) => {
      const y = butik ? 4.4 : 0;
      if (butik) {
        til('butik', kasse(b - 0.3, 4.4, d - 0.3, 24, 4.4), x, 0, z);
        til('sort', kasse(b + 1.2, 0.3, d + 1.2), x, 4.3, z);
      }
      til('by' + stil, kasse(b, h - y, d, 12, 17), x, y, z);
      til('kalk', kasse(b + 0.7, 0.5, d + 0.7), x, h, z);
      til(r() < 0.3 ? 'kobber' : 'skifer', tag(b + 0.2, d + 0.2, th, 2.4, 0.7), x, h + 0.5, z);
      for (let i = 0; i < b / 11; i++)
        til(
          'mur',
          kasse(1.1, 2 + r() * 1.6, 0.8),
          x + (r() - 0.5) * (b - 6),
          h + th * 0.75,
          z + (r() - 0.5) * 3
        );
    };
    // Øst for pladsen: hotel med tårn
    hus(-78, 26, 26, 44, 25, 0, 6, true);
    til('by5', kasse(9, 46, 9, 12, 17), -69, 0, 16);
    krone('kalk', 9, -69, 46, 20.5, 0, 1.6, 0.7);
    til('kobber', new T.CylinderGeometry(3.4, 5, 5, 8), -69, 49, 16);
    til('kobber', new T.CylinderGeometry(0.1, 3.4, 12, 8), -69, 57.5, 16);
    til('guld', new T.SphereGeometry(0.6, 12, 8), -69, 64, 16);
    hus(-78, 66, 26, 32, 23, 1, 6, true);
    hus(-78, 101, 26, 34, 27, 3, 6, true);
    // Nord: avis- og kontorhuse med lysreklamer
    hus(-42, 154, 38, 24, 28, 2, 5, true);
    hus(-1, 156, 40, 26, 24, 1, 6, true);
    hus(38, 154, 34, 24, 30, 5, 5, true);
    // Vest: på den anden side af boulevarden
    hus(98, 46, 34, 60, 26, 4, 2, true);
    hus(98, 112, 34, 52, 24, 2, 6, true);
    // Resten af byen ud til horisonten: karréer med gårdrum, hvor hvert hus har sin egen farve og højde
    const R = kval.by,
      haven = (x, z) => x > 78 && x < 330 && z < 4 && z > -240,
      frit = (x0, x1, z0, z1) => x1 < -94 || x0 > 118 || z1 < -112 || z0 > 171;
    const raekke = (x, z, l, ry) => {
      // En husrække langs en gade. Længderetningen er x, før den drejes.
      const c = Math.cos(ry),
        q = Math.sin(ry);
      for (let a = -l / 2; a < l / 2 - 6;) {
        const b = Math.min(l / 2 - a, 13 + r() * 13),
          m = a + b / 2,
          h = 15.5 + r() * 6.5,
          th = 3.6 + r() * 2.6,
          X = x + m * c,
          Z = z - m * q,
          d = 11.5;
        til('by' + Math.floor(r() * 6), kasse(b, h, d, 12, 17), X, 0, Z, ry);
        const t = KL.saml([
          flade(
            [
              [-b / 2, 0, d / 2 + 0.4],
              [b / 2, 0, d / 2 + 0.4],
              [b / 2, th, 0],
              [-b / 2, th, 0],
            ],
            2.4
          ),
          flade(
            [
              [b / 2, 0, -d / 2 - 0.4],
              [-b / 2, 0, -d / 2 - 0.4],
              [-b / 2, th, 0],
              [b / 2, th, 0],
            ],
            2.4
          ),
          flade(
            [
              [b / 2, 0, d / 2],
              [b / 2, 0, -d / 2],
              [b / 2, th, 0],
            ],
            2.4
          ),
          flade(
            [
              [-b / 2, 0, -d / 2],
              [-b / 2, 0, d / 2],
              [-b / 2, th, 0],
            ],
            2.4
          ),
        ]);
        til(r() < 0.07 ? 'kobber' : r() < 0.5 ? 'tegl' : 'skifer', t, X, h, Z, ry);
        til('kalk', kasse(b, 0.45, d + 0.9), X, h - 0.4, Z, ry);
        if (Math.hypot(X, Z) < 420) {
          til('mur', kasse(1.3, 2.2, 0.8), X, h + th - 1, Z, ry);
          // Kviste mod gaden
          for (let i = 1; i < b / 5; i++)
            til(
              r() < 0.35 ? 'rude' : 'rudeslukket',
              new T.PlaneGeometry(1.1, 1.3),
              ...[-b / 2 + i * 5].flatMap(k => [
                X + k * c + 4.6 * q,
                h + 1.35,
                Z - k * q + 4.6 * c,
              ]),
              ry
            );
        }
        a += b;
      }
    };
    const KB = 84,
      KD = 100,
      GADE = 15;
    for (let gx = -Math.ceil(R / KB); gx <= R / KB; gx++)
      for (let gz = -Math.ceil(R / KD); gz <= R / KD; gz++) {
        const x = gx * KB + 11,
          z = gz * KD + 30,
          b = KB - GADE,
          d = KD - GADE;
        if (Math.hypot(x, z - 30) > R) continue;
        const ok = (x0, x1, z0, z1) => frit(x0, x1, z0, z1) && !haven((x0 + x1) / 2, (z0 + z1) / 2);
        if (ok(x - b / 2, x + b / 2, z + d / 2 - 12, z + d / 2)) raekke(x, z + d / 2 - 6, b, 0);
        if (ok(x - b / 2, x + b / 2, z - d / 2, z - d / 2 + 12))
          raekke(x, z - d / 2 + 6, b, Math.PI);
        if (ok(x + b / 2 - 12, x + b / 2, z - d / 2 + 12, z + d / 2 - 12))
          raekke(x + b / 2 - 6, z, d - 24, Math.PI / 2);
        if (ok(x - b / 2, x - b / 2 + 12, z - d / 2 + 12, z + d / 2 - 12))
          raekke(x - b / 2 + 6, z, d - 24, -Math.PI / 2);
      }
    // Træer i forlystelseshaven og langs boulevarden
    mat.trae2 = opsaet(std({ color: '#26281a', roughness: 1 }), { snavs: 0.9 });
    const traeet = (x, z, h) => {
      for (let i = 0; i < 3; i++) {
        const g = new T.IcosahedronGeometry(h * (0.24 + r() * 0.12), 1),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const f =
            0.8 + 0.4 * Math.abs(Math.sin(p.getX(j) * 3.1 + p.getY(j) * 5.3 + p.getZ(j) * 4.1));
          p.setXYZ(j, p.getX(j) * f, p.getY(j) * f, p.getZ(j) * f);
        }
        til(
          'trae2',
          g,
          x + (r() - 0.5) * h * 0.3,
          h * (0.55 + r() * 0.25),
          z + (r() - 0.5) * h * 0.3
        );
      }
      til('trae', new T.CylinderGeometry(0.12, 0.22, h * 0.6, 5), x, h * 0.3, z);
    };
    for (let i = 0; i < 260; i++) traeet(88 + r() * 235, -4 - r() * 225, 8 + r() * 8);

    // Kirkespir og tårne i skylinen
    for (const [x, z, h] of [
      [-420, -60, 78],
      [-560, 260, 88],
      [-300, 330, 62],
      [260, 430, 70],
      [-240, -420, 84],
      [520, 60, 66],
      [-160, 560, 60],
    ]) {
      til('by0', kasse(10, h * 0.5, 10, 12, 17), x, 0, z);
      til('kobber', new T.CylinderGeometry(3.5, 5.6, 5, 8), x, h * 0.5 + 2.5, z);
      til('kobber', new T.ConeGeometry(3.5, h * 0.45, 8), x, h * 0.725 + 5, z);
    }

    // Lysreklamer. Alle navne er opdigtede.
    const skilt = (tekst, x, y, z, b, h, ry, farve, ramme) => {
      const c = laerred(1024, Math.round((1024 * h) / b), (g, B, H) => {
          g.fillStyle = '#020203';
          g.fillRect(0, 0, B, H);
          let st = H * 0.72;
          g.font = `700 ${st}px "Familjen Grotesk", sans-serif`;
          st *= Math.min(1, (B * 0.88) / g.measureText(tekst).width);
          g.font = `700 ${st}px "Familjen Grotesk", sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.shadowColor = farve;
          g.shadowBlur = H * 0.12;
          g.fillStyle = farve;
          for (let i = 0; i < 2; i++) g.fillText(tekst, B / 2, H * 0.54);
          if (ramme) {
            g.strokeStyle = farve;
            g.lineWidth = H * 0.04;
            g.strokeRect(H * 0.05, H * 0.05, B - H * 0.1, H * 0.9);
          }
        }),
        m = new T.Mesh(
          new T.PlaneGeometry(b, h),
          new T.MeshBasicMaterial({
            map: tekstur(c, true, false),
            color: new T.Color(1.6, 1.6, 1.6),
          })
        );
      m.position.set(x, y, z);
      m.rotation.y = ry;
      scene.add(m);
      til(
        'sort',
        kasse(b + 0.6, h + 0.6, 0.5),
        x - Math.sin(ry) * 0.4,
        y - h / 2 - 0.3,
        z - Math.cos(ry) * 0.4,
        ry
      );
      return m;
    };
    const blinker = [
      skilt('DPS NYT', -42, 35, 141.6, 24, 5.4, Math.PI, '#ffefe0', true),
      skilt('HAVBLIK KAFFE', -1, 31, 142.6, 28, 4.6, Math.PI, '#ff4a4a'),
      skilt('TREKANTEN', 38, 37.5, 141.6, 25, 5.5, Math.PI, '#53c8ff', true),
      skilt('Hotel Skiftesporet', -64.6, 28.8, 34, 24, 2.7, Math.PI / 2, '#ffbf66'),
      skilt('PAUSEKARTOFLEN', -64.6, 27, 66, 24, 3.2, Math.PI / 2, '#ffd23f'),
      skilt('VEJRFORLIGET', 80.6, 30, 46, 34, 5, -Math.PI / 2, '#8df0c0', true),
      skilt('FLODLIGAEN', 80.6, 28, 112, 28, 4, -Math.PI / 2, '#ff7ad0'),
    ];

    // Storskærm ved rådhusets hjørne med simulatorens tid
    const sk = laerred(1024, 576, g => g.fillRect(0, 0, 1024, 576)),
      skt = tekstur(sk, true, false);
    const skaerm = new T.Mesh(
      new T.PlaneGeometry(16, 9),
      new T.MeshBasicMaterial({ map: skt, color: new T.Color(0.95, 0.95, 0.95) })
    );
    skaerm.position.set(27, 9.5, 11);
    skaerm.rotation.y = -0.32;
    scene.add(skaerm);
    til('sort', kasse(17, 10, 0.7), 27 + 0.16, 4.5, 11 - 0.45, -0.32);
    for (const s of [-1, 1])
      til(
        'sort',
        kasse(0.6, 15, 0.6),
        27 + s * 8.8 * Math.cos(0.32),
        0,
        11 + s * 8.8 * Math.sin(0.32) - 0.4
      );
    til('sort', kasse(18.2, 0.5, 0.8), 27, 14.9, 10.6, -0.32);

    // Gadelygter
    for (const p of LAMPER.slice(0, 12)) {
      til('sort', new T.CylinderGeometry(0.07, 0.13, 8, 8), p.x, 4, p.z);
      til('sort', new T.CylinderGeometry(0.5, 0.14, 0.18, 12), p.x, 8.75, p.z);
      til('lampe', new T.SphereGeometry(0.32, 12, 8), p.x, 8.35, p.z);
    }
    // Søjlen med lurblæserne
    til('granit', kasse(3.4, 1.4, 3.4), -46, 0, 84);
    til('kalk', new T.CylinderGeometry(0.85, 1.05, 15, 20), -46, 8.9, 84);
    til('kalk', kasse(2.8, 0.7, 2.8), -46, 16.4, 84);
    for (const s of [-1, 1]) {
      til('bronze', new T.CylinderGeometry(0.28, 0.42, 2.5, 10), -46 + s * 0.65, 18.3, 84);
      til('bronze', new T.SphereGeometry(0.26, 10, 8), -46 + s * 0.65, 19.8, 84);
      til(
        'bronze',
        new T.TorusGeometry(1.1, 0.07, 6, 20, 3.6).rotateZ(0.6),
        -46 + s * 0.8,
        20.4,
        84.3
      );
    }
    // Dragespringvandet
    til('granit', new T.CylinderGeometry(6.2, 6.5, 0.8, 40, 1, true), -18, 0.4, 52);
    til('granit', new T.RingGeometry(5.4, 6.3, 40).rotateX(-Math.PI / 2), -18, 0.82, 52);
    til('granit', new T.CylinderGeometry(5.4, 5.4, 0.8, 40, 1, true).scale(-1, 1, 1), -18, 0.4, 52);
    til('rudeslukket', new T.CircleGeometry(5.5, 40).rotateX(-Math.PI / 2), -18, 0.55, 52);
    til('bronze', new T.CylinderGeometry(0.5, 0.9, 3, 14), -18, 1.5, 52);
    til('bronze', new T.CylinderGeometry(2.6, 0.7, 0.8, 24), -18, 3.2, 52);
    til('bronze', new T.CylinderGeometry(0.2, 0.4, 2.2, 10), -18, 4.6, 52);
    for (let i = 0; i < 6; i++)
      til(
        'bronze',
        new T.TorusGeometry(0.75, 0.16, 8, 16, 4),
        -18,
        1.2,
        52,
        (i * Math.PI) / 3
      ).translate(Math.cos((i * Math.PI) / 3) * 4.6, 0, -Math.sin((i * Math.PI) / 3) * 4.6);

    // Juletræ: 24 meter ædelgran med lys
    const JX = 9,
      JZ = 40,
      JH = 24;
    {
      const p = [],
        n = [],
        uv = [],
        lys = [],
        q = terning(1224),
        N = kval.gran;
      for (let i = 0; i < N; i++) {
        const t = Math.pow(q(), 1.35),
          y = 2.2 + t * (JH - 2.6),
          l = (1 - t) * 6.1 * (0.72 + q() * 0.36) + 0.35,
          a = q() * 6.283,
          fald = 0.1 + q() * 0.3 - t * 0.35,
          b = 0.16 + l * 0.055,
          ca = Math.cos(a),
          sa = Math.sin(a);
        // Hver gren er tre krydsede kviste med hængende nåle
        for (let j = 0; j < 3; j++) {
          const f = 0.4 + j * 0.3,
            px = ca * l * (f - 0.4),
            pz = sa * l * (f - 0.4),
            ex = ca * l * f,
            ez = sa * l * f,
            y0 = y - fald * l * (f - 0.4),
            y1 = y - fald * l * f,
            w = b * (1.25 - f * 0.5) * 2.2;
          for (const [vx, vy, vz] of [
            [-sa * w, 0, ca * w],
            [0, w * 0.75, 0],
          ]) {
            p.push(px - vx, y0 - vy, pz - vz, px + vx, y0 + vy * 0.2, pz + vz, ex, y1, ez);
            const nn = new T.Vector3(ca * 0.7, 0.6, sa * 0.7).normalize();
            for (let k = 0; k < 3; k++) n.push(nn.x, nn.y, nn.z);
            uv.push(0, 0, 1, 0, 0.5, 1);
          }
        }
        if (i % Math.round(N / 1300) === 0)
          lys.push(ca * l * 1.0, y - fald * l + 0.05, sa * l * 1.0);
      }
      mat.gran = opsaet(
        std({
          color: '#1d3a22',
          roughness: 0.9,
          side: T.DoubleSide,
          emissive: '#1a1205',
          emissiveIntensity: 0.8,
        }),
        {
          snavs: 0.7,
        }
      );
      til('gran', geo(p, n, uv), JX, 0, JZ);
      til('trae', new T.CylinderGeometry(0.1, 0.45, JH, 10), JX, JH / 2, JZ);
      const lg = new T.BufferGeometry();
      lg.setAttribute('position', new T.Float32BufferAttribute(lys, 3));
      const lm = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { uTid: BLITZ.uTid, uPx: { value: 800 } },
        vertexShader: `uniform float uTid,uPx; varying float vL; void main(){ vec4 p=modelViewMatrix*vec4(position,1.);
          vL=.75+.25*sin(uTid*2.+position.x*9.+position.y*5.); gl_Position=projectionMatrix*p; gl_PointSize=clamp(uPx*.2/-p.z,1.4,26.); }`,
        fragmentShader: `varying float vL; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.);
          gl_FragColor=vec4(vec3(1.,.72,.36)*5.*vL*a,a); }`,
      });
      const lp = new T.Points(lg, lm);
      lp.position.set(JX, 0, JZ);
      scene.add(lp);
      KL.punktstr = [lm.uniforms.uPx];
      const st = new T.Shape();
      for (let i = 0; i < 10; i++)
        st[i ? 'lineTo' : 'moveTo'](
          Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.45 : 1.1),
          Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.45 : 1.1)
        );
      til(
        'lampe',
        new T.ExtrudeGeometry(st, { depth: 0.25, bevelEnabled: false }).translate(0, 0, -0.12),
        JX,
        JH + 1,
        JZ
      );
      til('granit', new T.CylinderGeometry(3.4, 3.6, 0.7, 24), JX, 0.35, JZ);
    }

    // Lys i det fjerne: gader, haven med forlystelser og biler på boulevarden
    {
      const p = [],
        f = [],
        q = terning(5),
        til2 = (x, y, z, c, s) => {
          p.push(x, y, z);
          f.push(c[0] * s, c[1] * s, c[2] * s);
        };
      const varm = [1, 0.62, 0.3];
      const fri = (x, z) =>
        Math.hypot(x, z) < R && !(x > -94 && x < 118 && z > -112 && z < 171) && !haven(x, z);
      for (let i = -12; i <= 12; i++)
        for (let z = -R; z <= R; z += 25) {
          const x = 53 + i * 84,
            zz = Math.floor(z / 25) * 25 + 12.5;
          if (fri(x, zz)) til2(x, 7.5, zz, varm, 2.4);
        }
      for (let i = -10; i <= 10; i++)
        for (let x = -R; x <= R; x += 25) {
          const z = 80 + i * 100,
            xx = Math.floor(x / 25) * 25 + 12.5;
          if (fri(xx, z)) til2(xx, 7.5, z, varm, 2.4);
        }
      for (let z = -100; z < 330; z += 26)
        for (const x of [52.5, 79.5, -61]) til2(x, 9, z, varm, 2.6);
      const farver = [
        [1, 0.3, 0.25],
        [1, 0.75, 0.3],
        [0.35, 1, 0.5],
        [0.4, 0.6, 1],
        [1, 0.95, 0.85],
      ];
      for (let i = 0; i < 1500; i++)
        til2(92 + q() * 210, 2 + q() * 9, -24 - q() * 190, farver[Math.floor(q() * 5)], 1.5);
      for (let i = 0; i < 260; i++)
        til2(205, 4 + (i / 260) * 62, -120 + Math.sin(i) * 2.4, farver[i % 2 ? 1 : 4], 2.2);
      for (let i = 0; i < 220; i++) {
        const a = (i / 220) * 6.283;
        til2(140 + Math.cos(a) * 17, 21 + Math.sin(a) * 17, -70, farver[1 + (i % 4)], 2.2);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('farve', new T.Float32BufferAttribute(f, 3));
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { uPx: { value: 800 } },
        vertexShader: `attribute vec3 farve; uniform float uPx; varying vec3 vF; void main(){ vec4 q=modelViewMatrix*vec4(position,1.);
          float s=uPx*.55/-q.z; vF=farve*min(1.,s*.5)*exp(q.z*.0016); gl_Position=projectionMatrix*q; gl_PointSize=clamp(s,2.,22.); }`,
        fragmentShader: `varying vec3 vF; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vF*exp(-d*d*4.5)*2.2,1.); }`,
      });
      KL.punktstr.push(m.uniforms.uPx);
      scene.add(new T.Points(g, m));
    }

    // Saml alt efter materiale, så grafikkortet får få, store opgaver
    const statisk = new T.Group();
    for (const [m, l] of bunker) {
      const me = new T.Mesh(KL.saml(l), mat[m]);
      me.name = m;
      statisk.add(me);
    }
    scene.add(statisk);

    // Jorden: våde fliser med spejling
    const bel = belaegning();
    for (const t of Object.values(bel)) t.repeat.set((R * 2) / 9.6, (R * 2) / 9.6);
    const jordmat = std({ ...bel, roughness: 0.55, normalScale: new T.Vector2(0.8, 0.8) }),
      spejl = {
        uSpejl: { value: null },
        uSpejlM: { value: new T.Matrix4() },
        uSpejlS: { value: 0 },
      };
    opsaet(jordmat, { snavs: 0.5 });
    const gl = jordmat.onBeforeCompile;
    jordmat.onBeforeCompile = s => {
      gl(s);
      Object.assign(s.uniforms, spejl);
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D uSpejl; uniform mat4 uSpejlM; uniform float uSpejlS;'
        )
        .replace(
          'totalEmissiveRadiance+=diffuseColor.rgb*till;',
          `totalEmissiveRadiance+=diffuseColor.rgb*till;
          if(uSpejlS>0.){ float vaad=smoothstep(.42,.72,ks(vVerd*.16)*.65+ks(vVerd*.7)*.35);
            vec4 q=uSpejlM*vec4(vVerd,1.); vec2 u=q.xy/q.w; vec3 se=normalize(cameraPosition-vVerd);
            float fr=.04+.96*pow(1.-max(se.y,0.),4.); u+=vn.xz*mix(.05,.012,vaad);
            totalEmissiveRadiance+=textureLod(uSpejl,u,mix(3.4,1.2,vaad)).rgb*fr*mix(.35,1.,vaad)*uSpejlS; }`
        );
    };
    const foer2 = jordmat.onBeforeCompile;
    jordmat.onBeforeCompile = s => {
      foer2(s);
      s.fragmentShader = s.fragmentShader
        .replace(
          'vec3 vn=inverseTransformDirection(normal,viewMatrix);',
          `vec2 jp=vVerd.xz; float fl=step(-49.,jp.x)*step(jp.x,51.)*step(-3.,jp.y)*step(jp.y,134.);
          float have=step(82.,jp.x)*step(jp.x,330.)*step(-240.,jp.y)*step(jp.y,2.);
          diffuseColor.rgb=mix(mix(vec3(.030,.031,.034)*(.7+.6*gr),vec3(.035,.032,.022),have),diffuseColor.rgb,fl);
          float bl=step(51.,jp.x)*step(jp.x,81.); float str=max(step(abs(jp.x-58.5),.09),step(abs(jp.x-72.5),.09))*step(.45,fract(jp.y/9.))+step(abs(jp.x-65.5),.12);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42),bl*min(str,1.)*(.5+.5*gr));
          vec3 vn=inverseTransformDirection(normal,viewMatrix);`
        )
        .replace(
          'totalEmissiveRadiance+=diffuseColor.rgb*till;',
          `vec2 g1=vec2(mod(jp.x-11.+42.,84.)-42.,jp.y); float gade=1.-fl;
          vec2 q1=vec2(abs(g1.x)-42.,mod(jp.y,25.)-12.5), q2=vec2(mod(jp.x,25.)-12.5,abs(mod(jp.y-30.+50.,100.)-50.)-50.);
          float pl=1./(1.+dot(q1,q1)*.028)+1./(1.+dot(q2,q2)*.028);
          till+=vec3(1.,.58,.27)*pl*pl*gade*(1.-have*.85)*11.;
          totalEmissiveRadiance+=diffuseColor.rgb*till;`
        );
    };
    jordmat.customProgramCacheKey = () => 'kljord';
    const jord = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), jordmat);
    scene.add(jord);
    // Himlen: lysskær fra byen, drivende skyer og enkelte stjerner
    const himmel = new T.Mesh(
      new T.SphereGeometry(3000, 48, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { ...BLITZ },
        vertexShader: `varying vec3 vR; void main(){ vR=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
        fragmentShader: `varying vec3 vR; uniform float uTid; uniform vec3 uGloed; uniform vec4 uBlitzP[5]; uniform vec3 uBlitzF[5]; ${STOEJ}
          float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ks(p); p=p*2.03+7.1; a*=.5; } return s; }
          void main(){ vec3 d=normalize(vR); float h=max(d.y,0.);
            vec3 c=mix(vec3(.030,.022,.020),vec3(.0035,.0055,.0125),smoothstep(0.,.55,h));
            c+=vec3(.075,.038,.017)*exp(-h*7.5);
            vec2 u=d.xz/(h+.12); float s=smoothstep(.42,.8,fb(vec3(u*1.1+uTid*.004,uTid*.006)))*smoothstep(.03,.22,h);
            float st=step(.9985,kh(floor(d*260.)))*smoothstep(.12,.5,h)*(1.-s);
            c+=st*vec3(.5,.55,.7);
            vec3 skaer=vec3(.026,.017,.012)*(1.-h*.6)+uGloed*.10;
            for(int i=0;i<5;i++){ vec3 q=normalize(uBlitzP[i].xyz-cameraPosition); skaer+=uBlitzF[i]*uBlitzP[i].w*.05*pow(max(dot(q,d),0.),10.); }
            c+=s*skaer+uGloed*.02*exp(-h*3.); gl_FragColor=vec4(c,1.); }`,
      })
    );
    himmel.frustumCulled = false;
    himmel.renderOrder = -10;
    scene.add(himmel);
    scene.fog = new T.FogExp2('#1d120c', 0.0021);
    scene.add(new T.HemisphereLight('#33456e', '#3a2414', 0.3));

    return {
      scene,
      mat,
      jord,
      spejl,
      himmel,
      klokker,
      visere,
      blinker,
      taarn: new T.Vector3(TX, 0, TZ),
      ur: UR - 0.6,
      trae: new T.Vector3(JX, 0, JZ),
      optaget: (x, z) =>
        Math.hypot(x - JX, z - JZ) < 6.4 ||
        Math.hypot(x + 18, z - 52) < 7 ||
        Math.hypot(x + 46, z - 84) < 3 ||
        (Math.abs(x - 27) < 11 && Math.abs(z - 11) < 4.5) ||
        (Math.abs(x) < 6 && z < 7) ||
        LAMPER.slice(0, 12).some(l => Math.hypot(x - l.x, z - l.z) < 0.8),
      skaerm(tegn) {
        tegn(sk.getContext('2d'), 1024, 576);
        skt.needsUpdate = true;
      },
    };
  };
  KL.BLITZ = BLITZ;
  KL.STOEJ = STOEJ;
  KL.BLITZGLSL = BLITZGLSL;
  KL.LAMPER = LAMPER;
})();

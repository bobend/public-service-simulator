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
  // Rådhusets blyindfattede ruder (sømløs 1,6 x 1,6 meter flise, så rudestørrelsen er ens på alle vinduer)
  function blyruder() {
    const S = 512,
      c = laerred(S, S, (g, B, H) => {
        const r = terning(5),
          celle = S / 8;
        g.fillStyle = '#cf8438';
        g.fillRect(0, 0, B, H);
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 8; x++) {
            const varme = 24 + r() * 14,
              lys = 34 + r() * 24,
              maet = 64 + r() * 20;
            g.fillStyle = `hsl(${varme} ${maet}% ${lys}%)`;
            g.fillRect(x * celle, y * celle, celle, celle);
            // Let ujævnhed i mundblæst glas
            const v = g.createLinearGradient(
              x * celle,
              y * celle,
              (x + 1) * celle,
              (y + 1) * celle
            );
            v.addColorStop(0, `rgba(255,236,188,${0.05 + r() * 0.12})`);
            v.addColorStop(1, `rgba(28,12,3,${0.12 + r() * 0.2})`);
            g.fillStyle = v;
            g.fillRect(x * celle, y * celle, celle, celle);
          }
        // Blysprosser (sømløst i kanterne)
        g.fillStyle = '#140a04';
        for (let i = 0; i < 8; i++) {
          const p = i * celle;
          g.fillRect(p - 2.5, 0, 5, H);
          g.fillRect(0, p - 2.5, B, 5);
        }
        g.fillRect(B - 2.5, 0, 2.5, H);
        g.fillRect(0, H - 2.5, B, 2.5);
      });
    return tekstur(c, true, true);
  }
  // Danske røde tegltage med skifter og skyggefuger (2,4 x 2,4 meter)
  function tegltag() {
    const S = 512,
      r = terning(15),
      l = [];
    for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) l.push([x, y, r(), r()]);
    const mal = (g, f) => {
      g.fillStyle = '#1e100d';
      g.fillRect(0, 0, S, S);
      const bw = S / 12,
        bh = S / 14;
      for (const [x, y, a, b] of l) {
        g.fillStyle = f(a, b);
        g.fillRect(x * bw + 1, y * bh + 1, bw - 2, bh - 3);
      }
    };
    const c = laerred(S, S, g => {
        mal(g, (a, b) => `hsl(${9 + a * 9} ${34 + b * 14}% ${21 + a * 10}%)`);
        korn(g, S, S, r, 22);
      }),
      h = laerred(S, S, g => {
        mal(g, a => `hsl(0 0% ${52 + a * 34}%)`);
        korn(g, S, S, r, 18);
      });
    return { map: tekstur(c), normalMap: normalkort(h, 1.5) };
  }
  // Patineret kobber med stående false og vejrbidte ir-striber (4,0 x 4,0 meter, 8 baner à 50 cm)
  function kobberflade() {
    const S = 512,
      r = terning(13);
    const farve = laerred(S, S, g => {
      g.fillStyle = '#4c675d';
      g.fillRect(0, 0, S, S);
      // Bløde lodrette ir- og regnstriber
      for (let i = 0; i < 420; i++) {
        const x = r() * S,
          y = r() * S,
          w = 3 + r() * 16,
          h = 28 + r() * 150;
        g.fillStyle = ['#6e8f83', '#31453e', '#5d7d72', '#263630', '#7ca194'][Math.floor(r() * 5)];
        g.globalAlpha = 0.12 + r() * 0.22;
        g.fillRect(x, y, w, h);
      }
      g.globalAlpha = 1;
      // Stående kobberfalse (8 baner pr. 4m flise = 50 cm banebredde)
      const b = S / 8;
      for (let i = 0; i < 8; i++) {
        const x = i * b;
        g.fillStyle = '#1e2c2788';
        g.fillRect(x, 0, 3, S);
        g.fillStyle = '#89b0a255';
        g.fillRect(x + 3, 0, 2, S);
      }
      // Tværfalse
      for (let y = 0; y < S; y += 128) {
        g.fillStyle = '#1d2b2644';
        g.fillRect(0, y, S, 2);
      }
      korn(g, S, S, r, 18);
    });
    const hoejde = laerred(S, S, g => {
      g.fillStyle = '#707070';
      g.fillRect(0, 0, S, S);
      const b = S / 8;
      for (let i = 0; i < 8; i++) {
        const x = i * b;
        g.fillStyle = '#d8d8d8';
        g.fillRect(x + 1, 0, 3, S);
        g.fillStyle = '#383838';
        g.fillRect(x + 4, 0, 2, S);
      }
      korn(g, S, S, r, 22);
    });
    return { map: tekstur(farve), normalMap: normalkort(hoejde, 1.4) };
  }

  // Gammelt mørkt egetømmer til klokkestolen og ågene
  function traeflade() {
    const S = 512,
      r = terning(41);
    const farve = laerred(S, S, g => {
      g.fillStyle = '#3c2718';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 900; i++) {
        const y = r() * S,
          h = 1 + r() * 4;
        g.fillStyle = ['#2a1a0f', '#4e3421', '#5a3d27', '#20130b', '#382315'][Math.floor(r() * 5)];
        g.globalAlpha = 0.25 + r() * 0.45;
        g.fillRect(0, y, S, h);
      }
      // Fine tørresprækker og årringe
      g.globalAlpha = 0.35;
      for (let i = 0; i < 45; i++) {
        g.strokeStyle = i % 3 ? '#1a0f08' : '#65462d';
        g.lineWidth = 0.8 + r() * 1.4;
        g.beginPath();
        let y = r() * S;
        g.moveTo(0, y);
        for (let x = 32; x <= S; x += 32) {
          y += (r() - 0.5) * 4;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
      korn(g, S, S, r, 16);
    });
    const hoejde = laerred(S, S, g => {
      g.fillStyle = '#7c7c7c';
      g.fillRect(0, 0, S, S);
      for (let i = 0; i < 600; i++) {
        g.fillStyle = r() < 0.5 ? '#545454' : '#a4a4a4';
        g.globalAlpha = 0.35;
        g.fillRect(0, r() * S, S, 1 + r() * 3);
      }
      g.globalAlpha = 1;
      korn(g, S, S, r, 24);
    });
    return { map: tekstur(farve), normalMap: normalkort(hoejde, 1.8) };
  }

  // Støbt klokkebronze med mørk patina, grønlig ir i fordybninger, blankslidt slagring
  // og Martin Nyrops frise ("Rudolph Edelbrock i Gescher Westfalen støbte mig til Københavns Raadhus i Aaret 1898")
  function klokkebronze() {
    const B = 1024,
      H = 512,
      r = terning(1898);
    const farve = laerred(B, H, g => {
      // Lodret forløb: v=0 i top (krone/skulder på LatheGeometry afhænger af profilrækkefølge)
      // Profilen går fra y=1 (top) til y=0 (munding) -> u rundt om, v=0 top -> v=1 bund i canvas
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0.0, '#443726'); // mørk krone/skulder
      gr.addColorStop(0.16, '#56422b');
      gr.addColorStop(0.32, '#694e31'); // øvre frisezone
      gr.addColorStop(0.62, '#5a432a'); // mørk patineret krop
      gr.addColorStop(0.76, '#7b5a34'); // overgang mod slagring
      gr.addColorStop(0.86, '#b4874b'); // blankslidt gylden slagring
      gr.addColorStop(0.94, '#8b6538'); // mundingskant
      gr.addColorStop(1.0, '#4f3b26');
      g.fillStyle = gr;
      g.fillRect(0, 0, B, H);

      // Støbeujævnheder og mørk bronze-patina
      for (let i = 0; i < 3200; i++) {
        const x = r() * B,
          y = r() * H;
        g.fillStyle = ['#2c2116', '#7b5c39', '#495a4c', '#3d2e1e', '#9a7444'][Math.floor(r() * 5)];
        g.globalAlpha = 0.08 + r() * 0.18;
        g.beginPath();
        g.ellipse(x, y, 2 + r() * 14, 1 + r() * 4, (r() - 0.5) * 0.25, 0, 7);
        g.fill();
      }
      // Subtil grønlig ir-patina oppe ved skulderen og i støberiller
      const ir = g.createLinearGradient(0, 0, 0, H * 0.45);
      ir.addColorStop(0, 'rgba(72, 104, 88, 0.34)');
      ir.addColorStop(0.5, 'rgba(68, 96, 82, 0.14)');
      ir.addColorStop(1, 'rgba(68, 96, 82, 0)');
      g.globalAlpha = 1;
      g.fillStyle = ir;
      g.fillRect(0, 0, B, H * 0.45);

      // Vandrette drejede profilbånd og perlestave
      const baand = (y, h, c) => {
        g.fillStyle = c;
        g.fillRect(0, y, B, h);
      };
      baand(H * 0.19, 5, '#302317');
      baand(H * 0.205, 4, '#9a7547');
      baand(H * 0.315, 5, '#302317');
      baand(H * 0.33, 4, '#9a7547');
      baand(H * 0.78, 4, '#3a2a19');
      baand(H * 0.795, 5, '#c79a5a');

      // Nyrops indskriftsfrise + Københavns byvåben (tre tårne over bølger)
      g.fillStyle = '#a47e4c';
      g.font = '700 17px Georgia, "Times New Roman", serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const linje1 = 'RUDOLPH EDELBROCK I GESCHER · WESTFALEN · STØBTE MIG';
      const linje2 = 'TIL KØBENHAVNS RAADHUS · I AARET 1898 · H · A · G · E';
      for (const cx of [B * 0.25, B * 0.75]) {
        g.fillText(linje1, cx, H * 0.246);
        g.fillText(linje2, cx, H * 0.285);
      }
      // To ovale byvåben-medaljoner ved u=0 og u=0.5
      for (const cx of [0, B * 0.5, B]) {
        g.fillStyle = '#362719';
        g.beginPath();
        g.ellipse(cx, H * 0.265, 22, 30, 0, 0, 7);
        g.fill();
        g.strokeStyle = '#c59958';
        g.lineWidth = 3;
        g.stroke();
        // Tre små tårne i medaljonen
        g.fillStyle = '#caa060';
        g.fillRect(cx - 11, H * 0.265 - 8, 5, 16);
        g.fillRect(cx - 3, H * 0.265 - 14, 6, 22);
        g.fillRect(cx + 6, H * 0.265 - 8, 5, 16);
      }
      korn(g, B, H, r, 14);
    });

    const ru = laerred(B, H, g => {
      // Mørkere værdi = blankere metal, lysere = mere mat/patineret
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0.0, '#b0b0b0'); // mat patineret top
      gr.addColorStop(0.2, '#929292');
      gr.addColorStop(0.55, '#787878');
      gr.addColorStop(0.8, '#4e4e4e');
      gr.addColorStop(0.87, '#2c2c2c'); // blankslidt slagring!
      gr.addColorStop(0.95, '#484848');
      gr.addColorStop(1.0, '#707070');
      g.fillStyle = gr;
      g.fillRect(0, 0, B, H);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = r() < 0.5 ? '#0003' : '#fff3';
        g.fillRect(r() * B, r() * H, 4 + r() * 24, 1 + r() * 4);
      }
      korn(g, B, H, r, 16);
    });

    const hoejde = laerred(B, H, g => {
      g.fillStyle = '#787878';
      g.fillRect(0, 0, B, H);
      // Støberiller og ophøjet frisetekst i relief
      g.fillStyle = '#d4d4d4';
      g.fillRect(0, H * 0.2, B, 5);
      g.fillRect(0, H * 0.325, B, 5);
      g.fillRect(0, H * 0.79, B, 6);
      g.font = '700 17px Georgia, "Times New Roman", serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const linje1 = 'RUDOLPH EDELBROCK I GESCHER · WESTFALEN · STØBTE MIG';
      const linje2 = 'TIL KØBENHAVNS RAADHUS · I AARET 1898 · H · A · G · E';
      for (const cx of [B * 0.25, B * 0.75]) {
        g.fillText(linje1, cx, H * 0.246);
        g.fillText(linje2, cx, H * 0.285);
      }
      for (const cx of [0, B * 0.5, B]) {
        g.fillStyle = '#e0e0e0';
        g.beginPath();
        g.ellipse(cx, H * 0.265, 22, 30, 0, 0, 7);
        g.fill();
      }
      korn(g, B, H, r, 22);
    });

    return {
      map: tekstur(farve),
      roughnessMap: tekstur(ru, false),
      normalMap: normalkort(hoejde, 2.2),
    };
  }

  // Rådhustårnets firkantede urskive: bagbelyst grønligt-gyldent katedralglas mellem blysprosser,
  // forgyldte hjørneornamenter, ringe og fritstående forgyldte romertal
  function urskive() {
    const S = 1024,
      rom = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    return laerred(S, S, g => {
      // Mørk irret kobber-baggrund i hjørnerne uden om glasskiven
      g.fillStyle = '#1f2b27';
      g.fillRect(0, 0, S, S);
      // Indre forgyldt hjørneramme og rankeornamenter i de fire svikler
      g.strokeStyle = '#d4a14a';
      g.lineWidth = 14;
      g.strokeRect(20, 20, S - 40, S - 40);
      g.strokeStyle = '#8b6528';
      g.lineWidth = 4;
      g.strokeRect(36, 36, S - 72, S - 72);

      g.save();
      g.translate(S / 2, S / 2);

      // Forgyldte svikler/ranker i hvert hjørne (4-fold symmetri)
      for (let q = 0; q < 4; q++) {
        g.save();
        g.rotate((q * Math.PI) / 2);
        g.strokeStyle = '#e5b254';
        g.fillStyle = '#d69f42';
        g.lineWidth = 9;
        g.lineCap = 'round';
        // Hovedranke ind i hjørnet
        g.beginPath();
        g.moveTo(315, -455);
        g.bezierCurveTo(410, -455, 455, -410, 455, -315);
        g.stroke();
        // Indre akantus-volutter
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(360, -445);
        g.bezierCurveTo(415, -415, 430, -370, 395, -350);
        g.bezierCurveTo(368, -335, 355, -372, 382, -384);
        g.stroke();
        g.beginPath();
        g.moveTo(445, -360);
        g.bezierCurveTo(415, -415, 370, -430, 350, -395);
        g.stroke();
        // Hjørneroset
        g.beginPath();
        g.arc(434, -434, 18, 0, 7);
        g.fill();
        g.fillStyle = '#fff0b8';
        g.beginPath();
        g.arc(434, -434, 7, 0, 7);
        g.fill();
        g.restore();
      }

      // Bagbelyst grønligt-varmt katedralglas (Nyrops konstruktion i T-jern og blysprosser)
      const R = 468;
      g.save();
      g.beginPath();
      g.arc(0, 0, R, 0, 7);
      g.clip();
      const v = g.createRadialGradient(0, 0, 30, 0, 0, R);
      v.addColorStop(0.0, '#fff4cf');
      v.addColorStop(0.42, '#ebd89f');
      v.addColorStop(0.74, '#b8b88e'); // grønligt katedralglas ved randen
      v.addColorStop(0.94, '#6d7a64');
      v.addColorStop(1.0, '#3e4c42');
      g.fillStyle = v;
      g.fillRect(-R, -R, R * 2, R * 2);

      // Subtil variation i de enkelte glasfelter
      const rn = terning(1903);
      for (let i = 0; i < 12; i++) {
        const a0 = (i * Math.PI) / 6,
          a1 = ((i + 1) * Math.PI) / 6;
        g.fillStyle = rn() < 0.5 ? 'rgba(255,244,200,0.08)' : 'rgba(25,45,38,0.09)';
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, R, a0, a1);
        g.closePath();
        g.fill();
      }

      // Blysprosser og T-jern i rudenet og koncentriske ringe
      g.strokeStyle = 'rgba(22, 26, 22, 0.52)';
      g.lineWidth = 4;
      for (const q of [125, 215, 295]) {
        g.beginPath();
        g.arc(0, 0, q, 0, 7);
        g.stroke();
      }
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        g.lineWidth = i % 2 === 0 ? 5 : 2.5;
        g.beginPath();
        g.moveTo(Math.cos(a) * 65, Math.sin(a) * 65);
        g.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        g.stroke();
      }
      g.restore();

      // Mørk talring-baggrund for høj kontrast bag de forgyldte romertal
      g.strokeStyle = 'rgba(18, 24, 22, 0.45)';
      g.lineWidth = 124;
      g.beginPath();
      g.arc(0, 0, 366, 0, 7);
      g.stroke();

      // Forgyldte ringe omkring talbånd og minutkrans
      for (const [rad, w, col] of [
        [296, 12, '#2a1c0d'],
        [296, 7, '#f2c15a'],
        [434, 14, '#2a1c0d'],
        [434, 8, '#f2c15a'],
        [466, 16, '#2a1c0d'],
        [466, 9, '#e4ae48'],
      ]) {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, 0, rad, 0, 7);
        g.stroke();
      }

      // Minut- og femminutsmærker i guld med mørk kant
      for (let i = 0; i < 60; i++) {
        g.save();
        g.rotate((i * Math.PI) / 30);
        const stor = i % 5 === 0;
        g.fillStyle = '#201408';
        g.fillRect(stor ? -8 : -3.5, -464, stor ? 16 : 7, 30);
        g.fillStyle = stor ? '#ffd670' : '#d8a648';
        g.fillRect(stor ? -5 : -2, -462, stor ? 10 : 4, 26);
        g.restore();
      }

      // Forgyldte romertal med tydelig mørk kontur (som de rigtige fritstående bronzetal)
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '700 100px Georgia, "Times New Roman", serif';
      rom.forEach((t, i) => {
        g.save();
        g.rotate((i * Math.PI) / 6);
        g.translate(0, -365);
        g.scale(t.length > 3 ? 0.68 : 0.84, 1.12);
        g.lineWidth = 10;
        g.strokeStyle = '#1b1208';
        g.strokeText(t, 0, 5);
        g.fillStyle = '#ffd56e';
        g.fillText(t, 0, 5);
        g.restore();
      });

      // Indre solstråle-mønster bag 3D-midtsolen
      g.strokeStyle = 'rgba(235, 182, 74, 0.45)';
      g.lineWidth = 5;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        g.beginPath();
        g.moveTo(Math.cos(a) * 48, Math.sin(a) * 48);
        g.lineTo(Math.cos(a) * (i % 2 ? 112 : 145), Math.sin(a) * (i % 2 ? 112 : 145));
        g.stroke();
      }
      g.restore();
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
  // Fælles horisontfarve og højdedis, så fjerne bygninger, jord og himmel glider umærkeligt sammen
  const HORISONTGLSL = `
    vec3 horisont(float h, vec3 gloed){
      float hh=max(h,0.);
      return mix(vec3(.044,.030,.028),vec3(.003,.0075,.020),smoothstep(0.,.52,hh))
        +vec3(.036,.020,.012)*exp(-hh*8.5)+gloed*.025*exp(-hh*3.);
    }
    vec3 dis(vec3 c, vec3 p){
      vec3 toP=p-cameraPosition; float d=length(toP);
      float hy=max(toP.y/max(d,1.),0.);
      vec3 hf=horisont(hy,uGloed);
      float lav=exp(-max(p.y,0.)*.015);
      float f=1.-exp(-d*(.00072+.00052*lav));
      float hor=smoothstep(520.,1460.,d);
      return mix(c,hf,clamp(max(f,hor),0.,1.));
    }`;
  function opsaet(
    m,
    {
      fod = 0,
      styrke = 0,
      afstand = 6,
      farve = [1, 0.62, 0.3],
      snavs = 0.35,
      ud = 1.3,
      diffus = 1,
      vaskFald = 0,
      byVar = 0,
    } = {}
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
          ${STOEJ}${BLITZGLSL}${HORISONTGLSL}`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          float gr=ks(vVerd*vec3(.35,.09,.35))*.6+ks(vVerd*vec3(1.7,.5,1.7))*.4;
          diffuseColor.rgb*=mix(1.,.45+gr*1.05,${snavs.toFixed(2)});
          ${byVar ? 'vec3 bv=floor(vec3(vVerd.x*.065,0.,vVerd.z*.065)); float bvh=kh(bv+11.3); diffuseColor.rgb*=vec3(.88+bvh*.24,.89+kh(bv+3.7)*.22,.90+kh(bv+7.1)*.20);' : ''}`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          vec3 vn=inverseTransformDirection(normal,viewMatrix);
          vec3 till=blitz(vVerd,vn);
          if(uVask.y>0.){
            float vf=${vaskFald ? 'smoothstep(230.,115.,length(vVerd.xz))' : '1.'};
            if(vf>.001){
              vec3 an=abs(vVN); float s=an.x>an.z?vVerd.z:vVerd.x;
              vec3 tg=an.x>an.z?vec3(0,0,1):vec3(1,0,0); vec3 udn=normalize(vec3(vVN.x,0.,vVN.z)+1e-4);
              float hj=vVerd.y-uVask.x; float c=floor(s/uVask.z);
              if(hj>-1.) for(int i=-1;i<=1;i++){ float ls=(c+float(i)+.5)*uVask.z;
                vec3 L=tg*(ls-s)+udn*uVask.w+vec3(0.,-1.-hj,0.); float r=length(L);
                float ds=(ls-s)/(.75+hj*.17);
                till+=uVaskF*uVask.y*vf*max(dot(vn,L/r)+.10,0.)*exp(-ds*ds)*3.6/pow(r,.8)*(1.-smoothstep(16.,56.,hj)*.8); } } }
          for(int i=0;i<${LAMPER.length};i++){ vec3 L=uLamper[i]-vVerd; float r2=dot(L,L);
            if(r2<1600.) till+=vec3(1.,.66,.36)*max(dot(vn,L)/sqrt(r2),0.)*16./(6.+r2)*(1.-r2/1600.); }
          ${diffus === 1 ? 'totalEmissiveRadiance+=diffuseColor.rgb*till;' : `totalEmissiveRadiance+=diffuseColor.rgb*till*${diffus.toFixed(2)};`}`
        )
        .replace('#include <fog_fragment>', `gl_FragColor.rgb=dis(gl_FragColor.rgb,vVerd);`);
    };
    m.customProgramCacheKey = () => `kl${snavs}_${diffus}_${vaskFald}_${byVar}`;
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
  // Bygningskasse til byfacade() (4 fag à 3 m, 5 etager à 3,4 m): runder til hele fag og etager, så ingen vinduer skæres over
  function bykasse(b, h, d, forskyd = 0) {
    const p = [],
      n = [],
      uv = [],
      fag = w => Math.max(1, Math.round(w / 3)) / 4,
      et = Math.max(1, Math.round(h / 3.4)) / 5,
      side = (a, B, C, D, N, u0, u1, v1) => {
        p.push(...a, ...B, ...C, ...a, ...C, ...D);
        for (let i = 0; i < 6; i++) n.push(...N);
        uv.push(u0, 0, u1, 0, u1, v1, u0, 0, u1, v1, u0, v1);
      },
      x = b / 2,
      z = d / 2,
      ub = fag(b),
      ud = fag(d);
    side([-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1], forskyd, forskyd + ub, et);
    side(
      [x, 0, -z],
      [-x, 0, -z],
      [-x, h, -z],
      [x, h, -z],
      [0, 0, -1],
      forskyd + 0.25,
      forskyd + 0.25 + ub,
      et
    );
    side(
      [x, 0, z],
      [x, 0, -z],
      [x, h, -z],
      [x, h, z],
      [1, 0, 0],
      forskyd + 0.5,
      forskyd + 0.5 + ud,
      et
    );
    side(
      [-x, 0, -z],
      [-x, 0, z],
      [-x, h, z],
      [-x, h, -z],
      [-1, 0, 0],
      forskyd + 0.75,
      forskyd + 0.75 + ud,
      et
    );
    side([-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [0, 1, 0], 0, 0.01, 0.01);
    return geo(p, n, uv);
  }
  // Cylinder og kegle med UV i rigtige meter (omkreds og skråhøjde), så mursten, sten og kobber har samme størrelse overalt
  function cyl(rTop, rBund, h, seg = 16, aaben = false, start = 0, vinkel = Math.PI * 2) {
    const g = new T.CylinderGeometry(rTop, rBund, h, seg, 1, aaben, start, vinkel),
      pos = g.attributes.position,
      nor = g.attributes.normal,
      uv = g.attributes.uv,
      omk = (rTop + rBund) * 0.5 * vinkel,
      skraa = Math.hypot(h, rBund - rTop);
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(nor.getY(i)) > 0.92) uv.setXY(i, pos.getX(i), pos.getZ(i));
      else uv.setXY(i, uv.getX(i) * omk, uv.getY(i) * skraa);
    }
    uv.needsUpdate = true;
    return g;
  }
  function kegle(r, h, seg = 16, aaben = false) {
    const g = new T.ConeGeometry(r, h, seg, 1, aaben),
      pos = g.attributes.position,
      nor = g.attributes.normal,
      uv = g.attributes.uv,
      omk = Math.PI * r * 1.15,
      skraa = Math.hypot(r, h);
    for (let i = 0; i < pos.count; i++) {
      if (nor.getY(i) < -0.92) uv.setXY(i, pos.getX(i), pos.getZ(i));
      else uv.setXY(i, uv.getX(i) * omk, uv.getY(i) * skraa);
    }
    uv.needsUpdate = true;
    return g;
  }
  function ringUv(rInd, rUd, seg = 32) {
    const g = new T.RingGeometry(rInd, rUd, seg),
      pos = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getY(i));
    uv.needsUpdate = true;
    return g;
  }
  function rudePlan(b, h, ox = 0, oy = 0) {
    const g = new T.PlaneGeometry(b, h),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * b + ox, uv.getY(i) * h + oy);
    uv.needsUpdate = true;
    return g;
  }
  function geo(p, n, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  // Flade af punkter i rækkefølge mod uret. UV er i meter (u = 1). Bruges til tage.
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
  // Valmet tag: b x d ved foden, r er rygningens længde langs den længste side. UV i meter (u = 1).
  function tag(b, d, h, u = 1, stejl = 0.5) {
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

    const std = o =>
      new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.25, ...o });
    const sten = murvaerk();
    for (const t of Object.values(sten)) t.repeat.set(1 / 2.4, 1 / 2.4);
    mat.mur = opsaet(std({ ...sten, normalScale: new T.Vector2(1.35, 1.35) }), {
      styrke: 3.6,
      afstand: 4.75,
    });
    mat.taarnmur = opsaet(std({ ...sten, normalScale: new T.Vector2(1.15, 1.15) }), {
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
    mat.granit = opsaet(std({ ...gran, roughness: 0.58, envMapIntensity: 0.45 }), {
      styrke: 1.8,
      afstand: 4.75,
    });
    const skif = skifer();
    for (const t of Object.values(skif)) t.repeat.set(1 / 2.4, 1 / 2.4);
    mat.skifer = opsaet(std({ ...skif, roughness: 0.44, envMapIntensity: 0.38 }), {});
    const kobberTek = kobberflade();
    for (const t of Object.values(kobberTek)) t.repeat.set(1 / 4.0, 1 / 4.0);
    mat.kobber = opsaet(
      std({
        ...kobberTek,
        roughness: 0.48,
        metalness: 0.38,
        envMapIntensity: 0.95,
        normalScale: new T.Vector2(1.1, 1.1),
      }),
      {
        fod: 60,
        styrke: 0.85,
        afstand: 5,
        ud: 3,
        farve: [1, 0.8, 0.55],
        snavs: 0.22,
        diffus: 0.72,
      }
    );
    mat.guld = opsaet(
      std({
        color: '#f7bc4d',
        metalness: 0.96,
        roughness: 0.24,
        envMapIntensity: 1.75,
        emissive: '#4a2900',
        emissiveIntensity: 0.65,
      }),
      { styrke: 1.6, snavs: 0.08, diffus: 0.42 }
    );
    mat.bronze = opsaet(
      std({ color: '#6b4d31', metalness: 0.88, roughness: 0.38, envMapIntensity: 1.4 }),
      {
        styrke: 1.1,
        snavs: 0.32,
        diffus: 0.48,
      }
    );
    const egeTek = traeflade();
    for (const t of Object.values(egeTek)) t.repeat.set(1 / 1.6, 1 / 1.6);
    mat.trae = opsaet(
      std({
        ...egeTek,
        roughness: 0.76,
        metalness: 0.04,
        envMapIntensity: 0.35,
        normalScale: new T.Vector2(1.2, 1.2),
      }),
      { snavs: 0.32 }
    );
    mat.jern = opsaet(
      std({
        color: '#202226',
        roughness: 0.42,
        metalness: 0.86,
        envMapIntensity: 1.15,
      }),
      { snavs: 0.2, diffus: 0.35 }
    );
    mat.messing = opsaet(
      std({
        color: '#c89b4b',
        roughness: 0.3,
        metalness: 0.92,
        envMapIntensity: 1.55,
      }),
      { snavs: 0.12, diffus: 0.4 }
    );
    const tegl = tegltag();
    for (const t of Object.values(tegl)) t.repeat.set(1 / 2.4, 1 / 2.4);
    mat.tegl = opsaet(
      std({ ...tegl, roughness: 0.82, normalScale: new T.Vector2(1.15, 1.15) }),
      {}
    );
    mat.sort = opsaet(
      std({ color: '#181a1f', roughness: 0.44, metalness: 0.72, envMapIntensity: 0.85 }),
      { diffus: 0.55 }
    );
    mat.moerk = new T.MeshBasicMaterial({ color: '#040405' });
    const bly = blyruder();
    bly.repeat.set(1 / 1.6, 1 / 1.6);
    mat.rude = opsaet(
      std({
        map: bly,
        color: '#1a1a22',
        emissiveMap: bly,
        emissive: '#ffffff',
        emissiveIntensity: 1.4,
        roughness: 0.18,
        metalness: 0.2,
        envMapIntensity: 0.6,
      }),
      { snavs: 0.08, diffus: 0.15 }
    );
    mat.rudeslukket = opsaet(
      std({ color: '#0c1118', roughness: 0.12, metalness: 0.55, envMapIntensity: 1.1 }),
      {
        snavs: 0,
      }
    );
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
          rudePlan(bb + 0.04, hh + 0.04, r() * 1.6, r() * 1.6),
          x,
          y + hh / 2,
          -tyk + 0.16
        );
        // Sålbænk, buesten og sprosser (med tydelig dybdeforskel, så intet z-fighter)
        plads(ramme, kasse(bb + 0.46, 0.22, 0.44), x, y - 0.22, 0.02);
        const ring = new T.Shape(),
          R = bb / 2;
        ring.absarc(0, 0, R + 0.24, 0, Math.PI, false);
        ring.absarc(0, 0, R, Math.PI, 0, true);
        plads(
          ramme,
          new T.ExtrudeGeometry(ring, { depth: 0.15, bevelEnabled: false, curveSegments: 10 }),
          x,
          y + hh - R,
          -0.03
        );
        if (bb > 1.3) {
          plads(ramme, kasse(0.13, hh - 0.16, 0.2), x, y + 0.02, -tyk + 0.3);
          plads(ramme, kasse(bb - 0.06, 0.13, 0.16), x, y + (hh - R) * 0.98, -tyk + 0.3);
          if (hh > 3.4) plads(ramme, kasse(bb - 0.06, 0.11, 0.16), x, y + hh * 0.38, -tyk + 0.3);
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
        s.lineTo(w, 1.55 * sk);
        s.lineTo(0, 0.98 * sk);
        s.lineTo(-w, 1.55 * sk);
        s.lineTo(-w, 0);
        const g = new T.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: false });
        g.translate(-b / 2 + (i + 0.5) * (b / n), 0, -0.22);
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
        x = s * (9.5 + b / 2),
        bw = b - 0.16;
      mur('mur', b, GH, huller(b, 0, 4.75), x, 0, 0, 0);
      baand('granit', bw, 0, 1.7, 0.35, x, 0, 0);
      baand('kalk', bw, 6.4, 0.32, 0.2, x, 0, 0);
      baand('kalk', bw, 11.9, 0.45, 0.28, x, 0, 0);
      tandsnit('kalk', bw, x, GH - 1.1, 0, 0);
      baand('kalk', bw, GH - 0.35, 0.4, 0.75, x, 0, 0);
      til('mur', kasse(b - 0.12, 0.78, 0.5), x, GH + 0.05, 0);
      krone('mur', b - 0.4, x, GH + 0.83, 0, 0);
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
      // Siderne på fremspringet: lukker mellem fløjfacaden (z=0) og fremspringets bagkant (z=0.4), 2 cm tilbagetrukket for at undgå z-fighting
      for (const s of [-1, 1]) til('mur', kasse(0.45, H, 0.44), s * 9.255, 0, 0.18);
      baand('granit', b, 0, 1.7, 0.4, 0, z, 0);
      baand('kalk', b, 6.6, 0.35, 0.25, 0, z, 0);
      baand('kalk', b, 11.9, 0.45, 0.3, 0, z, 0);
      tandsnit('kalk', b - 0.1, 0, H - 1.1, z, 0);
      baand('kalk', b + 0.04, H - 0.35, 0.4, 0.75, 0, z, 0);
      til('mur', kasse(b - 0.04, 0.78, 0.5), 0, H + 0.05, z);
      krone('mur', b - 0.4, 0, H + 0.83, z, 0);
      // Bagbygning og skifertag bag midterpartiet (uden flad murkant eller overlap med sider/murkrone)
      til('mur', kasse(b - 0.44, H - GH + 0.05, 5.2), 0, GH, -2.2);
      til('skifer', tag(b - 0.2, 5.8, 3.4), 0, H + 0.05, -2.1);
      // Københavns byvåben i forgyldt kobber på murkronen (tre tårne over bølger i relief)
      til('mur', kasse(5.4, 3.7, 0.72), 0, H + 0.83, z - 0.04);
      til('kalk', kasse(5.8, 0.28, 0.94), 0, H + 4.53, z - 0.04);
      // Våbenskjold med tre forgyldte tårne (rammens lodrette lister sidder mellem over- og underliste)
      til('kobber', kasse(4.0, 2.65, 0.16), 0, H + 1.25, z + 0.36);
      til('guld', kasse(4.4, 0.2, 0.28), 0, H + 1.15, z + 0.4);
      til('guld', kasse(4.4, 0.2, 0.28), 0, H + 3.85, z + 0.4);
      for (const s of [-1, 1]) til('guld', kasse(0.2, 2.5, 0.28), s * 2.1, H + 1.35, z + 0.4);
      // Bølgelinjer nederst og tre forgyldte tårne med spir
      for (let i = 0; i < 3; i++)
        til('guld', kasse(3.5, 0.14, 0.22), 0, H + 1.5 + i * 0.24, z + 0.48);
      for (const [tx, th, rSp] of [
        [-1.15, 1.35, 0.36],
        [0, 1.8, 0.42],
        [1.15, 1.35, 0.36],
      ]) {
        til('guld', cyl(rSp * 0.88, rSp, th, 10), tx, H + 2.15 + th / 2, z + 0.52);
        til('guld', kegle(rSp * 1.05, 0.65, 10), tx, H + 2.15 + th + 0.32, z + 0.52);
      }
      // Portal, trappe og balkon
      for (let i = 0; i < 5; i++)
        til('granit', kasse(9 - i * 0.9, 0.16, 3.4 - i * 0.6), 0, i * 0.16, z + 1);
      for (const s of [-1, 1]) {
        til('granit', cyl(0.34, 0.4, 4.4, 14), s * 2.5, 2.9, z + 0.5);
        til('granit', kasse(1, 0.5, 1), s * 2.5, 5.1, z + 0.5);
        til('lampe', new T.SphereGeometry(0.28, 12, 8), s * 3.6, 4.6, z + 0.9);
      }
      til('granit', kasse(7, 0.45, 1.9), 0, 12.15, z + 1.25);
      for (let i = -5; i <= 5; i++) til('granit', kasse(0.22, 0.8, 0.22), i * 0.64, 12.6, z + 1.95);
      til('granit', kasse(7, 0.2, 0.35), 0, 13.4, z + 1.95);
      for (const s of [-1, 1]) til('granit', kasse(0.6, 1.1, 1.4), s * 2.6, 11.05, z + 0.95);
      // Den forgyldte biskop Absalon i nichen med baldakin og varm belysning
      til('taarnmur', kasse(3, 6, 0.2), 0, 13.4, z - 1.05);
      til('guld', new T.ConeGeometry(1.45, 1.35, 8), 0, 19.65, z - 0.15);
      til('guld', new T.SphereGeometry(0.18, 10, 8), 0, 20.42, z - 0.15);
      til('lampe', new T.SphereGeometry(0.14, 8, 6), 0, 18.85, z - 0.35);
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
    // Hjørnekarnapper med korrekt murstensskala, kalkstensrammer om vinduerne og patinerede kobberkegler
    for (const s of [-1, 1]) {
      const x = s * FB * 0.5,
        z0 = -0.6;
      til('mur', cyl(2.9, 2.9, 15.4, 24), x, 6.9 + 7.7, z0);
      til('kalk', cyl(3.05, 1.2, 2.2, 24), x, 5.8, z0);
      for (const y of [7, 11.9, 17.9, 21.8]) til('kalk', cyl(3.12, 3.12, 0.35, 24), x, y, z0);
      // Syv vinduer rettet ind efter cylinderens udadvendte facetter, med kalkstenssålbænk og indfatning
      for (let i = -3; i <= 3; i++) {
        const a = s * (Math.PI / 4) + i * (Math.PI / 6) + (Math.PI / 24) * s,
          sa = Math.sin(a),
          ca = Math.cos(a);
        for (const [y, h] of [
          [8.2, 2.6],
          [13.2, 3.8],
        ]) {
          const rV = 2.94;
          til(
            r() < 0.7 ? 'rude' : 'rudeslukket',
            rudePlan(0.86, h - 0.16, r() * 1.6, r() * 1.6),
            x + sa * rV,
            y + h / 2,
            z0 + ca * rV,
            a
          );
          // Sålbænk, overligger og sideposter i kalksten
          til('kalk', kasse(1.06, 0.18, 0.24), x + sa * 2.91, y - 0.08, z0 + ca * 2.91, a);
          til('kalk', kasse(1.06, 0.18, 0.22), x + sa * 2.91, y + h - 0.08, z0 + ca * 2.91, a);
          for (const dx of [-0.46, 0.46]) {
            const p = kasse(0.14, h - 0.18, 0.18);
            p.translate(dx, 0, 0);
            til('kalk', p, x + sa * 2.91, y + 0.1, z0 + ca * 2.91, a);
          }
        }
      }
      til('kobber', kegle(3.38, 7.6, 24), x, 25.95, z0);
      til('guld', new T.SphereGeometry(0.36, 12, 8), x, 29.85, z0);
      til('guld', new T.ConeGeometry(0.12, 2.1, 8), x, 31.0, z0);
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
      til('kalk', kasse(1.6, 1.3, 0.96), x, GH + 0.83, 0.08);
      til('bronze', KL.saml(v), x, GH + 2.13, 0.08);
    }
    // Længdefløjene og tagene. Rådhuset er 105 meter dybt med to gårde.
    const DYB = 105;
    for (const s of [-1, 1]) {
      const l = [],
        sb = DYB - 1.5,
        sz = -DYB / 2 - 0.05;
      for (let i = 0; i < 20; i++) {
        const x = (i - 9.5) * 4.95;
        l.push([x - 0.9, 2.6, 1.2, 2.4], [x + 0.9, 2.6, 1.2, 2.4]);
        l.push([x - 0.9, 7.6, 1.2, 2.8], [x + 0.9, 7.6, 1.2, 2.8]);
        l.push([x, 13.4, 2.2, 3.8]);
      }
      const ry = (s * Math.PI) / 2;
      mur('mur', sb, GH, l, s * FB * 0.5, 0, sz, ry);
      for (const [y, h, u] of [
        [6.4, 0.3, 0.2],
        [11.9, 0.4, 0.25],
        [GH - 0.35, 0.4, 0.7],
      ])
        baand('kalk', sb - 0.1, y, h, u, s * FB * 0.5, sz, ry);
      baand('granit', sb - 0.1, 0, 1.6, 0.3, s * FB * 0.5, sz, ry);
      til('mur', kasse(sb - 0.1, 0.78, 0.5), s * FB * 0.5, GH + 0.05, sz, ry);
      krone('mur', sb - 0.8, s * FB * 0.5, GH + 0.83, sz, ry, 2.8);
      // Længdetagene ligger mellem tværtagene med lidt lavere kip, så tagflader aldrig z-fighter
      til('skifer', tag(14.4, DYB - 15, 8.2), s * (FB / 2 - 7.8), GH + 0.2, -DYB / 2);
    }
    for (const z of [-8, -49, -DYB + 7]) til('skifer', tag(FB - 1.2, 14.8, 9), 0, GH + 0.24, z);
    til('mur', kasse(FB - 0.12, GH, 0.62), 0, 0, -DYB + 0.31);
    til('skifer', kasse(FB - 2, 0.4, DYB - 2), 0, GH - 3, -DYB / 2);
    // Glastaget over hallen er lyst indefra
    til('rudeslukket', tag(34, 24, 3.8), 0, GH - 1, -28.5);
    for (let i = 0; i < 22; i++) {
      const x = -28 + r() * 56,
        z = [-8, -49, -98][i % 3];
      if (Math.abs(x + 31) < 8 || Math.abs(x - 30) < 7) continue;
      til('mur', kasse(1.2, 4.4 + r() * 1.6, 1), x, GH + 5.6, z + (r() - 0.5) * 2.2);
    }
    // Duetårnet
    til('mur', kasse(8, 34, 8), 30, 0, -48);
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2;
      krone('mur', 7.4, 30 + Math.sin(ry) * 3.8, 34, -48 + Math.cos(ry) * 3.8, ry, 1.6, 0.8);
    }
    til('kobber', kegle(5.3, 11, 4).rotateY(Math.PI / 4), 30, 39.5, -48);

    // --- Rådhustårnet: 105,6 meter ------------------------------------------------
    const TX = -31,
      TZ = -48,
      TB = 11,
      UR = 57;
    // Fire hjørnelisener (én samlet pille pr. hjørne i stedet for otte overlappende flader)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        til(
          'taarnmur',
          kasse(1.68, 62, 1.68),
          TX + sx * (TB / 2 - 0.64),
          0,
          TZ + sz * (TB / 2 - 0.64)
        );
    // Fire vandrette kalkstensbånd som samlede kasser om tårnet (nul z-fighting i hjørnerne)
    for (const [y, h, u] of [
      [24, 0.4, 0.28],
      [50.2, 0.45, 0.44],
      [62.6, 0.5, 0.58],
      [70.4, 0.55, 0.92],
    ])
      til('taarnkalk', kasse(TB + u * 2, h, TB + u * 2), TX, y, TZ);
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2,
        X = TX + (Math.sin(ry) * TB) / 2,
        Z = TZ + (Math.cos(ry) * TB) / 2,
        // Øst/vest-murene sidder stramt inden for nord/syd-murenes tykkelse (0,9 m), så hjørnerne ikke overlapper
        wb = k % 2 === 0 ? TB : TB - 1.84,
        l = [];
      for (const y of [28, 36, 44])
        l.push([-1.7, y, 0.75, 2.5, 'slukket'], [1.7, y, 0.75, 2.5, 'slukket']);
      for (let i = -2; i <= 2; i++) l.push([i * 1.9, 64.6, 1.25, 4.6, 'aaben']);
      mur('taarnmur', wb, 71, l, X, 0, Z, ry, 0.9);
      // Rudeformet mur- og kalkfrise over tårnuret (som på det rigtige rådhustårn)
      for (let i = -4; i <= 4; i++) {
        const d = kasse(0.54, 0.54, 0.26)
          .translate(0, -0.27, 0)
          .rotateZ(Math.PI / 4);
        d.translate(i * 0.95, 61.55, 0.14);
        til('taarnkalk', d, X, 0, Z, ry);
      }
      tandsnit('taarnkalk', TB - 0.4, X, 61.9, Z, ry, 0.8);
      tandsnit('taarnmur', TB - 0.2, X, 69.65, Z, ry, 0.8);
      krone(
        'taarnmur',
        TB - 0.6,
        X + Math.sin(ry) * 0.55,
        70.95,
        Z + Math.cos(ry) * 0.55,
        ry,
        1.55,
        0.85
      );
      for (let i = -2; i <= 3; i++)
        til(
          'taarnkalk',
          cyl(0.16, 0.16, 3.6, 8),
          X + Math.cos(ry) * (i - 0.5) * 1.9,
          66.4,
          Z - Math.sin(ry) * (i - 0.5) * 1.9
        );

      // Trebuede udsigtsbalkoner i mørk granit direkte under hver urskive (efter Nyrops tegning)
      const by0 = UR - 6.4;
      til(
        'granit',
        kasse(6.6, 0.42, 1.32),
        X + Math.sin(ry) * 0.68,
        by0,
        Z + Math.cos(ry) * 0.68,
        ry
      );
      for (const cx of [-2.7, -0.9, 0.9, 2.7]) {
        const kn = kasse(0.42, 0.85, 1.12);
        kn.translate(cx, by0 - 0.85, 0.58);
        til('granit', kn, X, 0, Z, ry);
        const pj = kasse(0.38, 1.2, 0.36);
        pj.translate(cx, by0 + 0.42, 1.12);
        til('granit', pj, X, 0, Z, ry);
      }
      til(
        'granit',
        kasse(6.8, 0.24, 0.42),
        X + Math.sin(ry) * 1.12,
        by0 + 1.62,
        Z + Math.cos(ry) * 1.12,
        ry
      );
      // Balustre placeres rent i mellemrummene mellem de fire piller
      for (const bx of [-2.25, -1.8, -1.35, -0.45, 0, 0.45, 1.35, 1.8, 2.25]) {
        const bal = kasse(0.14, 1.2, 0.18);
        bal.translate(bx, by0 + 0.42, 1.12);
        til('granit', bal, X, 0, Z, ry);
      }

      // Firkantet kobber- og guldramme omkring hver urskive (lodrette sider passer stramt mellem top og bund)
      const UB = 7.25,
        UH = 7.55,
        UC = UR - 0.45,
        tR = 0.36;
      const rammeSide = (w, h, d, dx, dy, dz, mm = 'kobber') => {
        const b0 = kasse(w, h, d);
        b0.translate(dx, dy, dz);
        til(mm, b0, X, UC, Z, ry);
      };
      // Ydre kobberramme (z: 0.02..0.50)
      rammeSide(UB + 0.64, tR, 0.48, 0, UH / 2 - tR / 2, 0.26);
      rammeSide(UB + 0.64, tR, 0.48, 0, -UH / 2 - tR / 2, 0.26);
      rammeSide(tR, UH - tR, 0.48, -(UB + 0.64 - tR) / 2, -(UH - tR) / 2, 0.26);
      rammeSide(tR, UH - tR, 0.48, (UB + 0.64 - tR) / 2, -(UH - tR) / 2, 0.26);
      // Indre forgyldt kantliste (z: 0.24..0.44, foran urskiven ved z=0.22)
      const giB = UB - 0.08,
        giH = UH - tR;
      rammeSide(giB, 0.12, 0.2, 0, giH / 2 - 0.12, 0.34, 'guld');
      rammeSide(giB, 0.12, 0.2, 0, -giH / 2, 0.34, 'guld');
      rammeSide(0.12, giH - 0.24, 0.2, -(giB - 0.12) / 2, -(giH - 0.24) / 2, 0.34, 'guld');
      rammeSide(0.12, giH - 0.24, 0.2, (giB - 0.12) / 2, -(giH - 0.24) / 2, 0.34, 'guld');
      for (let i = -3; i <= 3; i++) {
        const t = kegle(0.18, 0.52, 6);
        t.translate(i * 1.05, UH / 2 + 0.44, 0.3);
        til(i % 2 === 0 ? 'guld' : 'kobber', t, X, UC, Z, ry);
      }
      // Forgyldt 3D-ring omkring urskivens talbånd
      til(
        'guld',
        new T.TorusGeometry(3.22, 0.075, 10, 64),
        X + Math.sin(ry) * 0.3,
        UC,
        Z + Math.cos(ry) * 0.3,
        ry
      );

      // Hjørnetårne med korrekt murstens-, kalk- og kobberskala
      const hx = TX + ((k < 2 ? 1 : -1) * (TB + 0.6)) / 2,
        hz = TZ + ((k % 3 ? -1 : 1) * (TB + 0.6)) / 2;
      til('taarnmur', cyl(1.05, 1.05, 5.4, 8), hx, 72.6, hz);
      til('taarnkalk', cyl(1.2, 0.4, 1.4, 8), hx, 69.2, hz);
      til('kobber', kegle(1.25, 3.8, 8), hx, 77.2, hz);
      til('guld', new T.SphereGeometry(0.18, 8, 6), hx, 79.2, hz);
    }
    til('skifer', kasse(TB - 0.4, 0.4, TB - 0.4), TX, 63.4, TZ);

    // Åbent klokkestokværk i patineret kobber, altaner, spir, forgyldt krone og vejrhane
    til('kobber', kasse(TB - 1.4, 0.8, TB - 1.4), TX, 71, TZ);
    // Centralt cirkulært klokkelofts-hejsedæksel (Monierlaag) i støbejern på gulvet
    til('jern', new T.CylinderGeometry(1.45, 1.5, 0.08, 28), TX, 71.84, TZ);
    til('messing', new T.TorusGeometry(1.45, 0.045, 8, 32).rotateX(Math.PI / 2), TX, 71.88, TZ);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        til('kobber', kasse(1.1, 7.8, 1.1), TX + sx * 4.1, 71.8, TZ + sz * 4.1);
        til('kobber', kasse(0.32, 7.8, 0.32), TX + sx * 1.38, 71.8, TZ + sz * 4.2);
        til('kobber', kasse(0.32, 7.8, 0.32), TX + sx * 4.2, 71.8, TZ + sz * 1.38);
      }
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2;
      // Tre bueslag mellem pillerne (uden overlap ind i piller eller topgesims)
      for (const [cx, br] of [
        [-2.54, 2.0],
        [0, 2.44],
        [2.54, 2.0],
      ]) {
        const hw = br / 2,
          rB = Math.min(hw - 0.06, 1.12),
          s = new T.Shape();
        s.moveTo(-hw, 0);
        s.lineTo(hw, 0);
        s.lineTo(hw, 1.6);
        s.lineTo(-hw, 1.6);
        s.holes.push(
          (() => {
            const q = new T.Path();
            q.moveTo(-rB, 0);
            q.lineTo(rB, 0);
            q.absarc(0, 0, rB, 0, Math.PI, false);
            return q;
          })()
        );
        const g = new T.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false });
        g.translate(cx, 0, 4.08);
        til('kobber', g, TX, 78, TZ, ry);
      }
      // Smedejernsgelænder i klokkestokværkets tre åbne fag (stopper ved pillerne)
      for (const [x0, x1] of [
        [-3.54, -1.54],
        [-1.22, 1.22],
        [1.54, 3.54],
      ]) {
        const mid = (x0 + x1) / 2,
          len = x1 - x0;
        const gl = kasse(len, 0.08, 0.08);
        gl.translate(mid, 72.92, 4.28);
        til('jern', gl, TX, 0, TZ, ry);
        const gl2 = kasse(len, 0.06, 0.06);
        gl2.translate(mid, 72.02, 4.28);
        til('jern', gl2, TX, 0, TZ, ry);
        const nSt = Math.max(2, Math.round(len / 0.34));
        for (let i = 1; i < nSt; i++) {
          const st = new T.CylinderGeometry(0.018, 0.018, 0.9, 6);
          st.translate(x0 + (i / nSt) * len, 72.47, 4.28);
          til('jern', st, TX, 0, TZ, ry);
        }
      }
      // Fremspringende afrundet kobber-udsigtsaltan i plan med klokkegulvet og forgyldt våbenskjold på hver side
      const alt = cyl(1.7, 1.45, 1.35, 14, false, -Math.PI / 2, Math.PI);
      alt.translate(0, 71.12, 4.55);
      til('kobber', alt, TX, 0, TZ, ry);
      const skjold = new T.CylinderGeometry(0.45, 0.35, 0.16, 12).rotateX(Math.PI / 2);
      skjold.translate(0, 71.35, 6.22);
      til('guld', skjold, TX, 0, TZ, ry);
    }
    til('kobber', kasse(10.2, 0.72, 10.2), TX, 79.6, TZ);
    const spir = (y0, y1, a, b) =>
      til('kobber', cyl(b, a, y1 - y0, 4).rotateY(Math.PI / 4), TX, (y0 + y1) / 2, TZ);
    spir(80.32, 83.82, 7.2, 4.5);
    spir(83.82, 97.6, 4.5, 0.92);
    for (let k = 0; k < 4; k++) {
      const ry = (k * Math.PI) / 2;
      // Kvist med forgyldt spids på spirets nedre svajede tag
      for (const dx of [-1.15, 1.15]) {
        const kv = kegle(0.55, 1.85, 4)
          .rotateY(Math.PI / 4)
          .translate(dx, 82.8, 4.15);
        til('kobber', kv, TX, 0, TZ, ry);
        const sp = new T.SphereGeometry(0.11, 8, 6).translate(dx, 83.82, 4.15);
        til('guld', sp, TX, 0, TZ, ry);
      }
      // Øvre kvist på spiret
      const g = kegle(0.82, 2.7, 4)
        .rotateY(Math.PI / 4)
        .translate(0, 86.0, 2.85);
      til('kobber', g, TX, 0, TZ, ry);
      const gs = new T.SphereGeometry(0.14, 8, 6).translate(0, 87.48, 2.85);
      til('guld', gs, TX, 0, TZ, ry);
      // Markerede kobberribber langs spirets fire gratkanter
      const f = cyl(0.09, 0.11, 15.2, 6);
      f.rotateX(-0.243).translate(0, 90.4, 1.9);
      til('kobber', f, TX, 0, TZ, ry + Math.PI / 4);
    }
    til('kobber', cyl(1.12, 0.92, 0.52, 12), TX, 97.86, TZ);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      til(
        'guld',
        new T.TorusGeometry(0.92, 0.085, 6, 12, Math.PI).rotateZ(-Math.PI / 2),
        TX,
        98.9,
        TZ,
        a
      );
      til(
        'guld',
        new T.ConeGeometry(0.13, 0.72, 6),
        TX + Math.cos(a) * 1.06,
        98.4,
        TZ + Math.sin(a) * 1.06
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

    // --- Ure: fire firkantede bagbelyste katedralglasskiver med 3D-midtsol og forgyldte visere ---
    const skive = tekstur(urskive(), true, false),
      visere = [],
      visermat = std({
        color: '#ffd56c',
        roughness: 0.24,
        metalness: 0.92,
        envMapIntensity: 1.6,
        emissive: '#784808',
        emissiveIntensity: 0.85,
      }),
      viserbag = std({ color: '#1b1208', roughness: 0.6, metalness: 0.2 });
    const viser = (l, b, hale) => {
      const s = new T.Shape();
      s.moveTo(-b * 0.45, -hale);
      s.lineTo(0, -hale * 1.28);
      s.lineTo(b * 0.45, -hale);
      s.lineTo(b * 0.36, l * 0.58);
      s.lineTo(b * 1.05, l * 0.72);
      s.lineTo(b * 0.28, l * 0.76);
      s.lineTo(0, l);
      s.lineTo(-b * 0.28, l * 0.76);
      s.lineTo(-b * 1.05, l * 0.72);
      s.lineTo(-b * 0.36, l * 0.58);
      return new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false });
    };
    const vt = viser(2.05, 0.28, 0.58),
      vm = viser(2.96, 0.19, 0.76);
    // 3D forgyldt midtsol (Nyrops kobberdrevne midtsol)
    const midtsol = (() => {
      const dele = [
        new T.CylinderGeometry(0.42, 0.48, 0.22, 20).rotateX(Math.PI / 2),
        new T.SphereGeometry(0.32, 14, 10).scale(1, 1, 0.45).translate(0, 0, 0.12),
      ];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          len = i % 2 === 0 ? 0.52 : 0.34,
          st = new T.ConeGeometry(0.085, len, 4);
        st.translate(0, 0.44 + len / 2, 0.04);
        st.rotateZ(a);
        dele.push(st);
      }
      return KL.saml(dele);
    })();
    for (let k = 0; k < 4; k++) {
      const g = new T.Group(),
        ry = (k * Math.PI) / 2;
      g.position.set(
        TX + Math.sin(ry) * (TB / 2 + 0.22),
        UR - 0.45,
        TZ + Math.cos(ry) * (TB / 2 + 0.22)
      );
      g.rotation.y = ry;
      const d = new T.Mesh(
        new T.PlaneGeometry(7.05, 7.12),
        new T.MeshBasicMaterial({ map: skive, color: new T.Color(0.95, 0.9, 0.8) })
      );
      const a = new T.Group(),
        b = new T.Group();
      // Mørk bagside-kontur under hver forgyldt viser for skarp læsbarhed mod det bagbelyste glas
      const ab = new T.Mesh(vt, viserbag),
        af = new T.Mesh(vt, visermat);
      ab.scale.set(1.22, 1.03, 0.6);
      ab.position.z = -0.025;
      a.add(ab, af);
      const bb = new T.Mesh(vm, viserbag),
        bf = new T.Mesh(vm, visermat);
      bb.scale.set(1.28, 1.02, 0.6);
      bb.position.z = -0.025;
      b.add(bb, bf);
      const c = new T.Mesh(midtsol, mat.guld);
      a.position.z = 0.16;
      b.position.z = 0.26;
      c.position.z = 0.3;
      g.add(d, a, b, c);
      scene.add(g);
      visere.push([a, b]);
    }

    // --- Klokkerne og klokkestolen --------------------------------------------------
    const klokker = {};
    // Autentisk Edelbrock-klokkeprofil (højde 0 = munding, 1 = skulder/top)
    const profil = [
      [0.0, 1.0],
      [0.14, 0.995],
      [0.24, 0.975],
      [0.32, 0.93],
      [0.355, 0.865],
      [0.365, 0.825],
      [0.362, 0.78],
      [0.378, 0.68],
      [0.405, 0.54],
      [0.455, 0.39],
      [0.53, 0.25],
      [0.615, 0.135],
      [0.665, 0.055],
      [0.668, 0.015],
      [0.635, 0.0],
      [0.575, 0.025],
      [0.515, 0.125],
      [0.43, 0.29],
      [0.355, 0.52],
      [0.305, 0.76],
      [0.25, 0.89],
      [0.0, 0.925],
    ].map(q => new T.Vector2(...q));
    // Opdater UV.y til selve højden y (0=munding -> 1=krone), så indskriften på klokkebronze() sidder retvendt
    const klokkeGeo = new T.LatheGeometry(profil, 64);
    {
      const pos = klokkeGeo.attributes.position,
        uv = klokkeGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setY(i, Math.max(0, Math.min(1, pos.getY(i))));
      uv.needsUpdate = true;
    }
    const bronzeTek = klokkebronze();
    const klokkemat = opsaet(
      std({
        ...bronzeTek,
        color: '#d4b484',
        metalness: 0.88,
        roughness: 0.62,
        envMapIntensity: 1.75,
        normalScale: new T.Vector2(1.4, 1.4),
      }),
      { snavs: 0.14, diffus: 0.28 }
    );
    klokkemat.side = T.DoubleSide;

    // 6-bøylet støbt klokkekrone (krone + midttap) der fastgøres til egeåget
    const kroneGeo = (() => {
      const l = [new T.CylinderGeometry(0.08, 0.11, 0.17, 12).translate(0, 0.085, 0)];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const b = new T.TorusGeometry(0.115, 0.026, 8, 16, Math.PI);
        b.rotateY(a);
        b.translate(Math.cos(a) * 0.085, 0.02, -Math.sin(a) * 0.085);
        l.push(b);
      }
      return KL.saml(l);
    })();

    // Indre knebel i smedejern
    const knebelGeo = KL.saml([
      new T.CylinderGeometry(0.022, 0.028, 0.72, 10).translate(0, -0.36, 0),
      new T.SphereGeometry(0.082, 12, 10).scale(1, 1.25, 1).translate(0, -0.78, 0),
      new T.CylinderGeometry(0.026, 0.014, 0.15, 8).translate(0, -0.92, 0),
    ]);

    const BY = 75.85; // overkant af klokkestolens hovedbjælker
    const haeng = (id, x, z, h, side = 1) => {
      const g = new T.Group();
      g.position.set(TX + x, BY, TZ + z);
      g.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;

      // Selve klokken + støbt 6-bøylet krone + profilbånd i en fælles gruppe, så den kan vibrere ved slag
      const k = new T.Group();
      const krop = new T.Mesh(klokkeGeo, klokkemat);
      krop.scale.setScalar(h);
      krop.position.y = -1.14 * h;
      k.add(krop);

      const kroneM = new T.Mesh(kroneGeo, klokkemat);
      kroneM.scale.setScalar(h);
      kroneM.position.y = -0.15 * h;
      k.add(kroneM);

      // Ophøjede støbte profilringe om skulder, frise og slagring
      for (const [ry2, rad, tyk] of [
        [-0.33 * h, 0.365 * h, 0.012 * h],
        [-0.45 * h, 0.376 * h, 0.012 * h],
        [-0.93 * h, 0.578 * h, 0.014 * h],
      ]) {
        const t = new T.Mesh(new T.TorusGeometry(rad, tyk, 8, 56).rotateX(Math.PI / 2), klokkemat);
        t.position.y = ry2;
        k.add(t);
      }

      // Indvendig knebel (hænger i klokkens krone)
      const knebel = new T.Mesh(knebelGeo, mat.jern);
      knebel.scale.setScalar(h);
      knebel.position.y = -0.22 * h;
      k.add(knebel);

      // Udskåret egeåg (klokkeåg) med smedede jernbånd, bolte og akseltapper
      const aagB = h * 1.18,
        aagH = h * 0.28,
        aagD = h * 0.26;
      const aag = new T.Mesh(kasse(aagB, aagH, aagD), mat.trae);
      aag.position.y = -0.02 * h;
      k.add(aag);
      const aagTop = new T.Mesh(kasse(aagB * 0.58, aagH * 0.42, aagD * 0.92), mat.trae);
      aagTop.position.y = aagH - 0.02 * h;
      k.add(aagTop);
      // Smedejerns-spændebånd og møtrikker der holder kronen til åget
      for (const bx of [-0.22 * h, 0, 0.22 * h]) {
        const ba = new T.Mesh(kasse(0.055 * h, aagH + 0.14 * h, aagD + 0.05 * h), mat.jern);
        ba.position.set(bx, -0.07 * h, 0);
        k.add(ba);
        const bolt = new T.Mesh(
          new T.CylinderGeometry(0.032 * h, 0.032 * h, 0.05 * h, 6),
          mat.messing
        );
        bolt.position.set(bx, aagH + 0.09 * h, 0);
        k.add(bolt);
      }
      // Akseltapper og støbejerns-lejer på hovedbjælken
      const aksel = new T.Mesh(
        new T.CylinderGeometry(0.042 * h, 0.042 * h, aagB + 0.34 * h, 10).rotateZ(Math.PI / 2),
        mat.jern
      );
      aksel.position.y = 0.06 * h;
      k.add(aksel);
      for (const sx of [-1, 1]) {
        const leje = new T.Mesh(kasse(0.13 * h, 0.11 * h, 0.2 * h), mat.jern);
        leje.position.set(sx * (aagB * 0.5 + 0.11 * h), 0.01 * h, 0);
        g.add(leje);
      }

      // Fastboltet smedejerns-slagstol og drejeleje til hammeren (forankret i tømmeret overfor!)
      const pz = 0.85 * h,
        py = -0.44 * h;
      const stol = new T.Group();
      // Lodret jernkonsol fra hovedbjælken ned til hammerens drejeleje + skråstiver
      const konsol = new T.Mesh(kasse(0.09 * h, 0.56 * h, 0.09 * h), mat.jern);
      konsol.position.set(0, -0.5 * h, pz);
      stol.add(konsol);
      const beslag = new T.Mesh(kasse(0.16 * h, 0.08 * h, pz + 0.24 * h), mat.jern);
      beslag.position.set(0, 0.04 * h, pz * 0.5);
      stol.add(beslag);
      const skraa = new T.Mesh(
        new T.CylinderGeometry(0.026 * h, 0.026 * h, 0.56 * h, 8).rotateX(0.75),
        mat.jern
      );
      skraa.position.set(0, -0.2 * h, pz - 0.19 * h);
      stol.add(skraa);
      // Drejeleje-blok med messingbolt
      const lejeBlok = new T.Mesh(kasse(0.22 * h, 0.14 * h, 0.14 * h), mat.jern);
      lejeBlok.position.set(0, py - 0.07 * h, pz);
      stol.add(lejeBlok);
      const tap = new T.Mesh(
        new T.CylinderGeometry(0.032 * h, 0.032 * h, 0.28 * h, 10).rotateZ(Math.PI / 2),
        mat.messing
      );
      tap.position.set(0, py, pz);
      stol.add(tap);

      // Hammerarmen: drejer om aksen i (0, py, pz) og rammer præcist på slagringen
      const arm = new T.Group();
      arm.position.set(0, py, pz);
      const skaft = new T.Mesh(
        new T.CylinderGeometry(0.028 * h, 0.036 * h, 0.58 * h, 10)
          .rotateX(-0.28)
          .translate(0, -0.29 * h, -0.085 * h),
        mat.jern
      );
      // Støbt hammerhoved i mørk bronze/stål med affaset slagflade
      const hoved = new T.Mesh(
        new T.CylinderGeometry(0.075 * h, 0.088 * h, 0.25 * h, 16).rotateX(Math.PI / 2),
        mat.jern
      );
      hoved.position.set(0, -0.57 * h, -0.17 * h);
      const slagflade = new T.Mesh(
        new T.CylinderGeometry(0.068 * h, 0.076 * h, 0.04 * h, 16).rotateX(Math.PI / 2),
        mat.messing
      );
      slagflade.position.set(0, -0.57 * h, -0.295 * h);
      // Modvægtsarm bagud fra drejelejet
      const bagarm = new T.Mesh(
        new T.CylinderGeometry(0.022 * h, 0.026 * h, 0.28 * h, 8)
          .rotateX(Math.PI / 2 - 0.18)
          .translate(0, 0.03 * h, 0.14 * h),
        mat.jern
      );
      const lod = new T.Mesh(
        new T.CylinderGeometry(0.065 * h, 0.065 * h, 0.14 * h, 12).rotateZ(Math.PI / 2),
        mat.jern
      );
      lod.position.set(0, 0.055 * h, 0.26 * h);
      arm.add(skaft, hoved, slagflade, bagarm, lod);

      // Lodret trækstang/wire fra modvægtsarmen ned gennem en messingbøsning i gulvet til urværket
      const wireH = BY + py + 0.05 * h - 71.82;
      const wire = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, wireH, 6), mat.jern);
      wire.position.set(0, py + 0.05 * h - wireH / 2, pz + 0.26 * h);
      const boesning = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, 0.09, 10), mat.messing);
      boesning.position.set(0, -(BY - 71.84), pz + 0.26 * h);
      stol.add(wire, boesning);

      g.add(k, stol, arm);
      scene.add(g);
      klokker[id] = { gruppe: g, arm, klokke: k, knebel, slag: -99 };
    };

    // Alle fem klokker: stor timeklokke (T) i midten og fire kvarterklokker (H, A, G, E) omkring
    haeng('T', 0, 0, 1.88, 1);
    haeng('H', -2.18, 1.25, 0.94, -1);
    haeng('A', 2.18, 1.25, 1.04, 1);
    haeng('G', -2.35, -1.75, 1.16, -1);
    haeng('E', 2.25, -1.75, 1.32, 1);

    // Kraftig tømmer-klokkestol i gammelt egetømmer med bjælker, stolper, skråstivere og jernbeslag
    for (const z of [-1.75, 0, 1.25]) {
      til('trae', kasse(8.8, 0.34, 0.34), TX, BY - 0.16, TZ + z);
      til('trae', kasse(8.8, 0.22, 0.26), TX, BY + 0.48, TZ + z);
      // Jernbeslag ved bjælkeenderne (slutter uden om bjælken)
      for (const sx of [-3.95, 3.95])
        til('jern', kasse(0.42, 0.4, 0.4), TX + sx, BY - 0.19, TZ + z);
    }
    for (const x of [-3.85, -1.35, 1.35, 3.85])
      til('trae', kasse(0.32, 0.3, 8.2), TX + x, BY + 0.18, TZ);
    // Lodrette stolper i klokkestolen (stående over jernfødder på bundremmen uden overlap i gulvplan)
    for (const sx of [-3.85, 3.85]) {
      // Bundrem langs gulvet (1 cm over kobbergulvet ved 71,8)
      til('trae', kasse(0.34, 0.24, 7.6), TX + sx, 71.81, TZ);
      for (const sz of [-3.4, 3.4]) {
        til('jern', kasse(0.4, 0.28, 0.4), TX + sx, 71.805, TZ + sz);
        til('trae', kasse(0.32, 3.6, 0.32), TX + sx, 72.085, TZ + sz);
      }
      // Skråstivere fra stolper op under hovedbjælkerne
      for (const sz of [-2.4, 2.4]) {
        const stv = kasse(0.22, 1.85, 0.22);
        stv.rotateX(sz > 0 ? 0.65 : -0.65);
        til('trae', stv, TX + sx, 74.55, TZ + sz);
      }
    }

    // DR/DPS's udendørs broadcast-mikrofon ved siden af den store klokke
    {
      const mx = TX - 1.55,
        mz = TZ + 1.05;
      til('jern', new T.CylinderGeometry(0.14, 0.18, 0.05, 12), mx, 71.83, mz);
      til('jern', new T.CylinderGeometry(0.016, 0.02, 1.85, 8), mx, 72.75, mz);
      const boom = new T.CylinderGeometry(0.011, 0.011, 0.72, 8);
      boom.rotateZ(-0.62);
      boom.rotateY(0.45);
      til('jern', boom, mx + 0.18, 73.82, mz - 0.1);
      const kaps = new T.CylinderGeometry(0.026, 0.026, 0.16, 10);
      kaps.rotateZ(-0.62);
      kaps.rotateY(0.45);
      til('sort', kaps, mx + 0.38, 73.98, mz - 0.2);
    }

    // Synlige indkapslede bronze-projektører i klokkestokværket + ægte Three.js PBR-lys for ægte metalglans!
    for (const [lx, ly, lz] of [
      [-3.15, 72.02, 3.35],
      [3.15, 72.02, 3.35],
      [0, 72.02, -3.35],
    ]) {
      til('jern', new T.CylinderGeometry(0.18, 0.22, 0.22, 10), TX + lx, ly, TZ + lz);
      til('lampe', new T.SphereGeometry(0.12, 10, 8), TX + lx, ly + 0.12, TZ + lz);
    }
    const klokkeLys1 = new T.PointLight('#ffbd72', 32, 16, 1.65);
    klokkeLys1.position.set(TX - 2.9, 72.9, TZ + 3.2);
    const klokkeLys2 = new T.PointLight('#ffba68', 32, 16, 1.65);
    klokkeLys2.position.set(TX + 2.9, 72.9, TZ + 3.2);
    const klokkeLys3 = new T.PointLight('#ffa24a', 26, 15, 1.65);
    klokkeLys3.position.set(TX, 72.6, TZ - 3.1);
    const klokkeMaane = new T.PointLight('#6a90d8', 11, 22, 1.4);
    klokkeMaane.position.set(TX + 1.5, 77.6, TZ + 4.8);
    scene.add(klokkeLys1, klokkeLys2, klokkeLys3, klokkeMaane);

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
        std({ ...s, emissive: '#fff', emissiveIntensity: 0.92, roughness: 0.8 }),
        {
          styrke: 2.4,
          afstand: 9,
          snavs: 0.44,
          ud: 3,
          vaskFald: 1,
          byVar: 1,
        }
      );
    });
    // Stueetage-butikker: 4 fag à 3 m (= 12 m x 4,4 m), så pillerne flugter med facaden ovenover
    {
      const B = 1024,
        H = 384,
        q = terning(77),
        fag = B / 4;
      const farve = laerred(B, H, g => {
        g.fillStyle = '#3b3732';
        g.fillRect(0, 0, B, H);
        for (let i = 0; i < 4; i++) {
          const x = i * fag;
          // Mørk sokkel og granitpiller mellem butiksruderne
          g.fillStyle = '#252220';
          g.fillRect(x, 0, 26, H);
          g.fillRect(x + fag - 26, 0, 26, H);
          g.fillRect(x, 0, fag, 38);
          g.fillRect(x, H - 34, fag, 34);
          // Mørk træ- eller bronzeramme omkring udstillingsvinduet
          g.fillStyle = '#121010';
          g.fillRect(x + 26, 38, fag - 52, H - 72);
          g.fillStyle = '#1b1a1c';
          g.fillRect(x + 34, 46, fag - 68, H - 88);
        }
        korn(g, B, H, q, 18);
      });
      const lys = laerred(B, H, g => {
        g.fillStyle = '#000';
        g.fillRect(0, 0, B, H);
        for (let i = 0; i < 4; i++) {
          const x = i * fag,
            taendt = i !== 2 || q() < 0.7;
          if (!taendt) continue;
          const h = [33, 38, 28, 42][i],
            maet = [68, 56, 62, 52][i],
            v = g.createLinearGradient(0, 46, 0, H - 42);
          v.addColorStop(0, `hsl(${h} ${maet}% 66%)`);
          v.addColorStop(0.55, `hsl(${h - 3} ${maet}% 38%)`);
          v.addColorStop(1, `hsl(${h - 6} ${maet - 10}% 16%)`);
          g.fillStyle = v;
          g.fillRect(x + 36, 48, fag - 72, H - 92);
          // Diskrete udstillings-silhuetter i vinduet
          g.fillStyle = 'rgba(18, 12, 8, 0.45)';
          for (let j = 0; j < 4; j++)
            g.fillRect(x + 48 + q() * (fag - 110), H - 56 - q() * 110, 12 + q() * 24, 140);
          // Sprosse og overvindue
          g.fillStyle = '#000';
          g.fillRect(x + 34, 110, fag - 68, 8);
          g.fillRect(x + fag / 2 - 4, 46, 8, H - 88);
        }
      });
      mat.butik = opsaet(
        std({
          map: tekstur(farve),
          emissiveMap: tekstur(lys),
          emissive: '#fff4e0',
          emissiveIntensity: 1.05,
          roughness: 0.36,
          metalness: 0.18,
          envMapIntensity: 0.55,
        }),
        { styrke: 1.1, afstand: 9, snavs: 0.22, vaskFald: 1 }
      );
    }
    // Stueetage-kasse med samme 3-meters fagdeling som bykasse()
    const butikkasse = (b, h, d) => {
      const p = [],
        n = [],
        uv = [],
        fag = w => Math.max(1, Math.round(w / 3)) / 4,
        side = (a, B, C, D, N, u1) => {
          p.push(...a, ...B, ...C, ...a, ...C, ...D);
          for (let i = 0; i < 6; i++) n.push(...N);
          uv.push(0, 0, u1, 0, u1, 1, 0, 0, u1, 1, 0, 1);
        },
        x = b / 2,
        z = d / 2,
        ub = fag(b),
        ud = fag(d);
      side([-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z], [0, 0, 1], ub);
      side([x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z], [0, 0, -1], ub);
      side([x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z], [1, 0, 0], ud);
      side([-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z], [-1, 0, 0], ud);
      return geo(p, n, uv);
    };
    const hus = (x, z, b, d, h, stil, th = 5 + r() * 3, butik = false) => {
      const y = butik ? 4.52 : 0;
      if (butik) {
        til('butik', butikkasse(b - 0.24, 4.28, d - 0.24), x, 0, z);
        til('sort', kasse(b + 0.9, 0.26, d + 0.9), x, 4.26, z);
      }
      til('by' + stil, bykasse(b, h - y, d, Math.floor(r() * 4) * 0.25), x, y, z);
      til('kalk', kasse(b + 0.7, 0.5, d + 0.7), x, h, z);
      til(r() < 0.3 ? 'kobber' : 'skifer', tag(b + 0.2, d + 0.2, th, 1, 0.7), x, h + 0.5, z);
      for (let i = 0; i < b / 11; i++)
        til(
          'mur',
          kasse(1.1, 2.4 + r() * 1.6, 0.8),
          x + (r() - 0.5) * (b - 6),
          h + th * 0.65,
          z + (r() - 0.5) * 3
        );
    };
    // Øst for pladsen: hotel med slankt murstenstårn og kobberspir (Palace Hotel)
    hus(-78, 26, 26, 44, 25, 0, 6, true);
    {
      const px = -68.5,
        pz = 16,
        pb = 8.4;
      til('mur', kasse(pb, 46, pb), px, 0, pz);
      for (const y of [25.6, 36.5, 45.4]) til('kalk', kasse(pb + 0.7, 0.5, pb + 0.7), px, y, pz);
      for (let k = 0; k < 4; k++) {
        const ry = (k * Math.PI) / 2,
          sx = Math.sin(ry),
          cz = Math.cos(ry);
        krone(
          'kalk',
          pb - 0.4,
          px + sx * (pb / 2 - 0.1),
          46,
          pz + cz * (pb / 2 - 0.1),
          ry,
          1.6,
          0.7
        );
        // Smalle tårnvinduer på alle fire sider (uden gentagne lejlighedsfacader)
        for (const y of [28.5, 33.2, 39.2])
          for (const dx of [-1.8, 0, 1.8]) {
            const w = rudePlan(0.92, 2.4, r() * 1.6, r() * 1.6);
            w.translate(dx, y, pb / 2 + 0.04);
            til(r() < 0.55 ? 'rude' : 'rudeslukket', w, px, 0, pz, ry);
            const ram = kasse(1.14, 0.16, 0.16);
            ram.translate(dx, y - 1.28, pb / 2 + 0.04);
            til('kalk', ram, px, 0, pz, ry);
          }
      }
      til('kobber', cyl(3.1, 4.7, 5.2, 8), px, 48.6, pz);
      til('kobber', kegle(3.1, 13.5, 8), px, 57.95, pz);
      til('guld', new T.SphereGeometry(0.55, 12, 8), px, 64.9, pz);
    }
    hus(-78, 66, 26, 32, 23, 1, 6, true);
    hus(-78, 101, 26, 34, 27, 3, 6, true);
    // Strøgets indgangshuse (Frederiksberggade) på begge sider af gågaden (z ∈ [120, 140])
    hus(-107, 104, 29, 28, 24, 2, 5.5, true);
    hus(-79, 153, 32, 26, 25, 0, 5.5, true);
    hus(-109, 153, 26, 26, 23, 3, 5.5, true);
    // Nord: avis- og kontorhuse med lysreklamer (holder sig fri af H.C. Andersens Boulevard ved x = 51)
    hus(-42, 154, 38, 24, 28, 2, 5, true);
    hus(-1, 156, 40, 26, 24, 1, 6, true);
    hus(35, 154, 30, 24, 30, 5, 5, true);
    // Vest: på den anden side af boulevarden
    hus(98, 46, 34, 60, 26, 4, 2, true);
    hus(98, 112, 34, 52, 24, 2, 6, true);

    // Fiktiv fastfood-restaurant ved indgangen til Strøget: KONGEBURGER (hjørnet af hus(-78, 101))
    {
      const kbVindue = laerred(1024, 320, (g, B, H) => {
        // Varmt, lyst fastfood-interiør med disk, menuboard og gæster
        g.fillStyle = '#241414';
        g.fillRect(0, 0, B, H);
        const fag = B / 4;
        for (let i = 0; i < 4; i++) {
          const x = i * fag;
          // Mørkerøde piller og aluminiumsrammer
          g.fillStyle = '#6f1414';
          g.fillRect(x, 0, 20, H);
          g.fillRect(x + fag - 20, 0, 20, H);
          g.fillRect(x, H - 38, fag, 38);
          g.fillStyle = '#181414';
          g.fillRect(x + 20, 12, fag - 40, H - 50);
          // Lyst interiør (varmt hvid-gyldent loftlys)
          const v = g.createLinearGradient(0, 18, 0, H - 42);
          v.addColorStop(0, '#fff7de');
          v.addColorStop(0.45, '#ffd786');
          v.addColorStop(1, '#9c5222');
          g.fillStyle = v;
          g.fillRect(x + 26, 18, fag - 52, H - 60);
          // Lysende rød/gul menuboard i baggrunden
          g.fillStyle = '#c81d1d';
          g.fillRect(x + 42, 42, fag - 84, 48);
          g.fillStyle = '#ffd54f';
          for (let j = 0; j < 3; j++) g.fillRect(x + 52 + j * 48, 52, 36, 10);
          g.fillStyle = '#fff5d6';
          for (let j = 0; j < 3; j++) g.fillRect(x + 52 + j * 48, 68, 30, 8);
          // Disk- og gæstesilhuetter
          g.fillStyle = 'rgba(34, 16, 12, 0.72)';
          g.fillRect(x + 26, H - 102, fag - 52, 60);
          if (i === 3) {
            // Indgangsparti / glasdør mod hjørnet
            g.strokeStyle = '#d8b068';
            g.lineWidth = 6;
            g.strokeRect(x + 42, 32, fag - 84, H - 76);
            g.fillStyle = '#ffd54f';
            g.fillRect(x + fag / 2 - 4, 130, 8, 58);
          } else {
            for (let k = 0; k < 2; k++) {
              const gx = x + 68 + k * 76;
              g.beginPath();
              g.arc(gx, H - 122, 13, 0, 7);
              g.fill();
              g.fillRect(gx - 15, H - 109, 30, 34);
            }
          }
        }
      });
      const kbVindMat = opsaet(
        std({
          map: tekstur(kbVindue, true, false),
          emissiveMap: tekstur(kbVindue, true, false),
          emissive: '#fff4dc',
          emissiveIntensity: 1.25,
          roughness: 0.24,
          metalness: 0.15,
        }),
        { snavs: 0.1 }
      );
      const kbFascia = laerred(1024, 160, (g, B, H) => {
        g.fillStyle = '#8b1010';
        g.fillRect(0, 0, B, H);
        g.fillStyle = '#ffca3a';
        g.fillRect(0, 0, B, 12);
        g.fillRect(0, H - 14, B, 14);
        // Lille krone-ikon til venstre og højre
        const krone = cx => {
          g.fillStyle = '#ffd23f';
          g.beginPath();
          g.moveTo(cx - 26, H * 0.72);
          g.lineTo(cx - 32, H * 0.3);
          g.lineTo(cx - 12, H * 0.5);
          g.lineTo(cx, H * 0.22);
          g.lineTo(cx + 12, H * 0.5);
          g.lineTo(cx + 32, H * 0.3);
          g.lineTo(cx + 26, H * 0.72);
          g.closePath();
          g.fill();
        };
        krone(96);
        krone(B - 96);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = '#ffaa22';
        g.shadowBlur = 18;
        g.fillStyle = '#fff3c4';
        g.font = '800 84px "Familjen Grotesk", sans-serif';
        g.fillText('KONGEBURGER', B / 2, H * 0.52);
        g.shadowBlur = 0;
        g.fillStyle = '#ffd23f';
        g.font = '700 22px "Familjen Grotesk", sans-serif';
        g.fillText('STRØGET  ·  ÅBEN 24T', B / 2, H * 0.84);
      });
      const kbFasciaMat = new T.MeshBasicMaterial({
        map: tekstur(kbFascia, true, false),
        color: new T.Color(1.45, 1.45, 1.45),
      });
      // Østfacade mod Rådhuspladsen (x = -64.94, z = 104.2..118.0)
      const kbOest = new T.Mesh(new T.PlaneGeometry(13.8, 3.65), kbVindMat);
      kbOest.position.set(-64.94, 1.85, 111.1);
      kbOest.rotation.y = Math.PI / 2;
      scene.add(kbOest);
      const kbSkOest = new T.Mesh(new T.PlaneGeometry(14.3, 1.18), kbFasciaMat);
      kbSkOest.position.set(-64.42, 4.18, 111.2);
      kbSkOest.rotation.y = Math.PI / 2;
      scene.add(kbSkOest);
      til('sort', kasse(0.62, 1.24, 14.4), -64.76, 3.56, 111.2);
      // Nordfacade mod Strøget (z = 118.06, x = -78.8..-65.0)
      const kbNord = new T.Mesh(new T.PlaneGeometry(13.8, 3.65), kbVindMat);
      kbNord.position.set(-71.9, 1.85, 118.06);
      scene.add(kbNord);
      const kbSkNord = new T.Mesh(new T.PlaneGeometry(14.3, 1.18), kbFasciaMat);
      kbSkNord.position.set(-71.8, 4.18, 118.58);
      scene.add(kbSkNord);
      til('sort', kasse(14.4, 1.24, 0.62), -71.8, 3.56, 118.24);
      // Hjørneklods der lukker baldakinen rent i 90° hjørnet
      til('sort', kasse(0.7, 1.24, 0.7), -64.72, 3.56, 118.28);

      // Lodret dobbeltsidet neon-udhængsskilt ved indgangen til Strøget
      const kbBlade = laerred(256, 768, (g, B, H) => {
        g.fillStyle = '#5c0b0b';
        g.fillRect(0, 0, B, H);
        g.strokeStyle = '#ffd23f';
        g.lineWidth = 14;
        g.strokeRect(12, 12, B - 24, H - 24);
        // Krone i toppen
        g.fillStyle = '#ffd23f';
        g.beginPath();
        g.moveTo(B * 0.25, 120);
        g.lineTo(B * 0.18, 52);
        g.lineTo(B * 0.38, 86);
        g.lineTo(B * 0.5, 40);
        g.lineTo(B * 0.62, 86);
        g.lineTo(B * 0.82, 52);
        g.lineTo(B * 0.75, 120);
        g.closePath();
        g.fill();
        // Lodret tekst
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = '#ff9d22';
        g.shadowBlur = 16;
        g.fillStyle = '#fff3c4';
        g.font = '800 56px "Familjen Grotesk", sans-serif';
        const bogst = ['K', 'O', 'N', 'G', 'E', 'B', 'U', 'R', 'G', 'E', 'R'];
        bogst.forEach((ch, idx) => {
          g.fillStyle = idx < 5 ? '#ffd23f' : '#fff5dc';
          g.fillText(ch, B / 2, 168 + idx * 52);
        });
      });
      const kbBladeMat = new T.MeshBasicMaterial({
        map: tekstur(kbBlade, true, false),
        color: new T.Color(1.55, 1.55, 1.55),
      });
      const bx = -63.65,
        bz = 119.35,
        bry = Math.PI / 4;
      til('sort', kasse(0.22, 4.7, 1.58), bx, 5.1, bz, bry);
      for (const s of [-1, 1]) {
        const pl = new T.Mesh(new T.PlaneGeometry(1.48, 4.56), kbBladeMat);
        pl.position.set(bx + Math.cos(bry) * 0.13 * s, 7.45, bz - Math.sin(bry) * 0.13 * s);
        pl.rotation.y = bry + (s > 0 ? Math.PI / 2 : -Math.PI / 2);
        scene.add(pl);
      }
      // Stålbeslag fra hjørnemuren ud til skiltet
      for (const y of [5.8, 9.1]) til('sort', kasse(0.14, 0.14, 1.85), -64.45, y, 118.55, bry);
    }

    // Resten af byen: københavnske karréer med gårdrum, hjørnetårne og varierede tage (nul z-fighting, frie hovedgader og havneløb)
    const R = kval.by,
      havnZ = x => -510 - x * 0.22,
      HAVN_HB = 76,
      overlapp = (x0, x1, z0, z1, ax0, ax1, az0, az1) =>
        x0 < ax1 && x1 > ax0 && z0 < az1 && z1 > az0,
      iHavn = (x0, x1, z0, z1, margin = 6) => {
        const zc = havnZ((x0 + x1) / 2),
          pad = HAVN_HB + margin + Math.abs(x1 - x0) * 0.12;
        return z0 < zc + pad && z1 > zc - pad;
      },
      haven = (x, z) => x > 78 && x < 330 && z < 4 && z > -240,
      iTivoli = (x0, x1, z0, z1) => overlapp(x0, x1, z0, z1, 78, 332, -242, 6),
      iGlypto = (x0, x1, z0, z1) => overlapp(x0, x1, z0, z1, 83, 168, -338, -252),
      iBoulevard = (x0, x1, z0, z1) => overlapp(x0, x1, z0, z1, 49, 83, -1500, 1500),
      iVesterVold = (x0, x1, z0, z1) => overlapp(x0, x1, z0, z1, -64.5, -48, -450, 140),
      iStroeget = (x0, x1, z0, z1) => overlapp(x0, x1, z0, z1, -1500, -60, 120, 140),
      frit = (x0, x1, z0, z1) => x1 < -94 || x0 > 118 || z1 < -112 || z0 > 171;
    const raekke = (x, z, l, ry, butik = false) => {
      // En husrække langs en gade. Længderetningen er x, før den drejes.
      if (l < 8) return;
      const c = Math.cos(ry),
        q = Math.sin(ry);
      for (let a = -l / 2; a < l / 2 - 6;) {
        const b = Math.min(l / 2 - a, 12 + r() * 14),
          bUse = Math.max(4, b - 0.08),
          m = a + b / 2,
          X = x + m * c,
          Z = z - m * q,
          afst = Math.hypot(X, Z),
          flad = !butik && afst > 210 && r() < 0.14,
          h = flad ? 17.5 + r() * 10.5 : 14.5 + r() * 8.2,
          th = 3.6 + r() * 2.8,
          d = 11.4,
          stil = flad ? (r() < 0.65 ? 4 : 2) : Math.floor(r() * 6),
          yBase = butik ? 4.46 : 0;
        if (butik) {
          til('butik', butikkasse(bUse - 0.16, 4.24, d - 0.16), X, 0, Z, ry);
          til('sort', kasse(bUse + 0.36, 0.24, d + 0.62), X, 4.22, Z, ry);
        }
        til('by' + stil, bykasse(bUse, h - yBase, d, Math.floor(r() * 4) * 0.25), X, yBase, Z, ry);
        til('kalk', kasse(bUse + 0.04, 0.36, d + 0.64), X, h - 0.32, Z, ry);
        if (flad) {
          // Moderne mørk tagterrasse med lav brystning og teknikrum
          til('skifer', kasse(bUse - 0.1, 0.55, d - 0.1), X, h + 0.04, Z, ry);
          if (r() < 0.65)
            til('sort', kasse(Math.min(bUse * 0.45, 7), 2.1, d * 0.45), X, h + 0.59, Z, ry);
        } else {
          const tagMat = r() < 0.09 ? 'kobber' : r() < 0.52 ? 'tegl' : 'skifer',
            hb = bUse / 2,
            hd = d / 2;
          const t = KL.saml([
            flade([
              [-hb, 0, hd + 0.38],
              [hb, 0, hd + 0.38],
              [hb, th, 0],
              [-hb, th, 0],
            ]),
            flade([
              [hb, 0, -hd - 0.38],
              [-hb, 0, -hd - 0.38],
              [-hb, th, 0],
              [hb, th, 0],
            ]),
            flade([
              [hb, 0, hd],
              [hb, 0, -hd],
              [hb, th, 0],
            ]),
            flade([
              [-hb, 0, -hd],
              [-hb, 0, hd],
              [-hb, th, 0],
            ]),
          ]);
          til(tagMat, t, X, h + 0.04, Z, ry);
          if (afst < 380) {
            til('mur', kasse(1.2, 2.3, 0.8), X, h + th - 0.9, Z, ry);
            // 3D-kvistkasser der stikker rent ud fra tagfladen uden diagonal z-fighting
            if (afst < 310) {
              const kz = hd * 0.66;
              for (let i = 1; i < bUse / 5.5; i++) {
                const kx = -hb + i * 5.2,
                  wx = X + kx * c + kz * q,
                  wz = Z - kx * q + kz * c;
                til(tagMat, kasse(1.24, 1.35, 1.35), wx, h + 0.38, wz, ry);
                til(
                  r() < 0.35 ? 'rude' : 'rudeslukket',
                  rudePlan(0.84, 0.92, r() * 1.6, r() * 1.6),
                  wx + 0.69 * q,
                  h + 1.02,
                  wz + 0.69 * c,
                  ry
                );
              }
            }
          }
        }
        a += b;
      }
    };
    const KB = 84,
      KD = 100,
      GADE = 15,
      okByg = (x0, x1, z0, z1) =>
        frit(x0, x1, z0, z1) &&
        !iTivoli(x0, x1, z0, z1) &&
        !iGlypto(x0, x1, z0, z1) &&
        !iBoulevard(x0, x1, z0, z1) &&
        !iVesterVold(x0, x1, z0, z1) &&
        !iStroeget(x0, x1, z0, z1) &&
        !iHavn(x0, x1, z0, z1, 6);
    const bygKaree = (x0, x1, z0, z1, stroegetNord = false, stroegetSyd = false) => {
      const b = x1 - x0,
        d = z1 - z0,
        x = (x0 + x1) / 2,
        z = (z0 + z1) / 2;
      if (b < 14 || d < 14) return;
      if (okByg(x0, x1, z1 - 12, z1)) raekke(x, z1 - 6, b, 0, stroegetNord);
      if (okByg(x0, x1, z0, z0 + 12)) raekke(x, z0 + 6, b, Math.PI, stroegetSyd);
      // Øst/vest-rækker afkortes til d - 26, så tagudhæng og gesimser aldrig støder sammen i karréhjørnerne
      if (d >= 34) {
        if (okByg(x1 - 12, x1, z0 + 13, z1 - 13)) raekke(x1 - 6, z, d - 26, Math.PI / 2);
        if (okByg(x0, x0 + 12, z0 + 13, z1 - 13)) raekke(x0 + 6, z, d - 26, -Math.PI / 2);
      }
      // Klassiske københavnske hjørnetårne/kobberspir på udvalgte karréhjørner
      if (Math.hypot(x, z) > 170 && r() < 0.36) {
        const sx = r() < 0.5 ? -1 : 1,
          sz = r() < 0.5 ? -1 : 1,
          hx = x + sx * (b / 2 - 5.4),
          hz = z + sz * (d / 2 - 5.4);
        if (okByg(hx - 5, hx + 5, hz - 5, hz + 5)) {
          const hh = 22.5 + r() * 4.5,
            ch = 6.5 + r() * 3.5;
          til('by' + Math.floor(r() * 6), bykasse(8.8, hh, 8.8, r()), hx, 0, hz);
          til('kalk', kasse(9.3, 0.45, 9.3), hx, hh, hz);
          til('kobber', kegle(5.2, ch, 8), hx, hh + 0.45 + ch / 2, hz);
        }
      }
    };
    for (let gx = -Math.ceil(R / KB); gx <= R / KB; gx++)
      for (let gz = -Math.ceil(R / KD); gz <= R / KD; gz++) {
        const cx = gx * KB + 11,
          cz = gz * KD + 30,
          b0 = KB - GADE,
          d0 = KD - GADE;
        if (Math.hypot(cx, cz - 30) > R) continue;
        // Klip karréer der grænser op til H.C. Andersens Boulevard (gx = 1) og Vester Voldgade (gx = -1)
        let x0 = cx - b0 / 2,
          x1 = cx + b0 / 2,
          z0 = cz - d0 / 2,
          z1 = cz + d0 / 2;
        if (gx === 1) x0 = Math.max(x0, 84.5);
        if (gx === -1) x1 = Math.min(x1, -65.5);
        // Split karréer langs Strøget (gz = 1, x < -60) i en syd- og nordside med butiksfacader mod gågaden
        if (gz === 1 && x1 <= -60) {
          bygKaree(x0, x1, z0, 119.5, true, false);
          bygKaree(x0, x1, 140.5, z1, false, true);
        } else {
          bygKaree(x0, x1, z0, z1);
        }
      }

    // Strøget (Frederiksberggade): julebelysning / lysguirlander tværs over gågaden
    for (let gx = -68; gx >= -220; gx -= 16) {
      const seg = 8,
        zA = 119.6,
        zB = 140.4;
      for (let s = 0; s < seg; s++) {
        const t0 = s / seg,
          t1 = (s + 1) / seg,
          zz0 = zA + (zB - zA) * t0,
          zz1 = zA + (zB - zA) * t1,
          yy0 = 11.3 - Math.sin(t0 * Math.PI) * 1.55,
          yy1 = 11.3 - Math.sin(t1 * Math.PI) * 1.55,
          dx = zz1 - zz0,
          dy = yy1 - yy0,
          len = Math.hypot(dx, dy);
        const w = new T.CylinderGeometry(0.035, 0.035, len, 5)
          .rotateX(Math.PI / 2 - Math.atan2(dy, dx))
          .translate(gx, (yy0 + yy1) / 2, (zz0 + zz1) / 2);
        til('sort', w, 0, 0, 0);
      }
      // Lysende julestjerne midt på hver guirlande
      til('lampe', new T.OctahedronGeometry(0.32, 0), gx, 9.65, 130);
    }

    // Ny Carlsberg Glyptotek: klassicistisk kunstmuseum syd for Tivoli langs H.C. Andersens Boulevard
    {
      const GX = 124,
        GZ = -296,
        GB = 68,
        GD = 68;
      // Sandstenssokkel, rød murstenskrop, kalkstensbånd og hovedgesims
      til('kalk', kasse(GB + 1.2, 2.8, GD + 1.2), GX, 0, GZ);
      til('mur', kasse(GB, 14.8, GD), GX, 2.8, GZ);
      til('kalk', kasse(GB + 0.7, 0.55, GD + 0.7), GX, 9.6, GZ);
      til('kalk', kasse(GB + 1.4, 1.15, GD + 1.4), GX, 17.6, GZ);
      // Tagflader i mørkt skifer/kobber omkring Vinterhaven
      til('skifer', kasse(GB - 0.8, 1.8, GD - 0.8), GX, 18.75, GZ);
      // Høje oplyste gallerivinduer langs vest-, nord- og sydfacaderne
      for (let i = -3; i <= 3; i++) {
        const dz = i * 8.2;
        if (Math.abs(i) >= 2) {
          // Vestfacade mod boulevarden (uden for portikoen)
          for (const wy of [6.4, 13.4]) {
            til(
              'rude',
              rudePlan(2.5, 4.2, i * 0.4, wy * 0.2),
              GX - GB / 2 - 0.08,
              wy,
              GZ + dz,
              -Math.PI / 2
            );
            til('kalk', kasse(0.28, 0.3, 3.0), GX - GB / 2 - 0.12, wy - 2.25, GZ + dz);
          }
        }
        // Nordfacade mod Tivoli og sydfacade mod havnen
        for (const [zf, ry] of [
          [GZ + GD / 2 + 0.08, 0],
          [GZ - GD / 2 - 0.08, Math.PI],
        ]) {
          for (const wy of [6.4, 13.4]) {
            til('rude', rudePlan(2.5, 4.2, i * 0.3, wy * 0.2), GX + dz, wy, zf, ry);
          }
        }
      }
      // Klassisk søjleportiko mod H.C. Andersens Boulevard (x = 84.5..90)
      const px = GX - GB / 2;
      til('granit', kasse(5.4, 0.8, 22), px - 2.7, 0, GZ);
      til('granit', kasse(4.2, 0.8, 20.6), px - 2.1, 0.8, GZ);
      til('granit', kasse(3.2, 1.2, 19.4), px - 1.6, 1.6, GZ);
      // Varmt oplyst indgangsparti bag søjlerne
      til('rude', rudePlan(11.2, 8.6, 0.2, 0.1), px - 0.09, 7.6, GZ, -Math.PI / 2);
      // 6 klassiske kalkstenssøjler
      for (let i = 0; i < 6; i++) {
        const sz = GZ - 8.0 + i * 3.2;
        til('kalk', cyl(0.56, 0.68, 12.2, 12), px - 2.8, 8.9, sz);
        til('kalk', kasse(1.5, 0.55, 1.5), px - 2.8, 14.95, sz);
      }
      // Portikoens entablatur og trekantsgavl (tympanon)
      til('kalk', kasse(4.4, 2.2, 20.4), px - 2.0, 15.5, GZ);
      const tymp = KL.saml([
        flade([
          [-2.2, 0, -10.4],
          [-2.2, 0, 10.4],
          [-2.2, 4.4, 0],
        ]),
        flade([
          [2.2, 0, 10.4],
          [2.2, 0, -10.4],
          [2.2, 4.4, 0],
        ]),
        flade([
          [-2.2, 0, 10.4],
          [2.2, 0, 10.4],
          [2.2, 4.4, 0],
          [-2.2, 4.4, 0],
        ]),
        flade([
          [2.2, 0, -10.4],
          [-2.2, 0, -10.4],
          [-2.2, 4.4, 0],
          [2.2, 4.4, 0],
        ]),
      ]);
      til('kalk', tymp, px - 2.0, 17.7, GZ);
      // Den ikoniske Vinterhave-kuppel: oplyst glastromle + patineret grøn kobberkuppel + lanterne
      til('kalk', cyl(17.2, 17.8, 3.6, 20), GX, 22.3, GZ);
      // Oplyst varm glaskrans i tromlen (ses tydeligt over Tivolis trætoppe)
      til('rude', cyl(16.9, 16.9, 3.2, 20, true), GX, 25.7, GZ);
      til('kalk', cyl(17.5, 17.5, 0.7, 20), GX, 27.6, GZ);
      // Trappet patineret grøn kobberkuppel
      til('kobber', cyl(13.2, 16.9, 3.6, 20), GX, 29.75, GZ);
      til('kobber', cyl(6.4, 13.2, 3.2, 20), GX, 33.15, GZ);
      // Glastop-lanterne med varmt lys og forgyldt spir
      til('rude', cyl(3.4, 3.6, 2.8, 12, true), GX, 36.15, GZ);
      til('kobber', kegle(4.1, 2.9, 12), GX, 38.95, GZ);
      til('guld', new T.SphereGeometry(0.62, 10, 8), GX, 40.6, GZ);
    }

    // Langebro over Københavns Havn (x = 66, spænder z = -444..-606 i forlængelse af H.C. Andersens Boulevard)
    {
      const LX = 66,
        LZ0 = -444,
        LZ1 = -606,
        LZM = (LZ0 + LZ1) / 2,
        LHB = (LZ0 - LZ1) / 2,
        LB = 29.0,
        broY = z => {
          const u = (z - LZM) / LHB;
          return 0.3 + 7.6 * Math.max(0, 1 - u * u);
        };
      // Mørkegrøn Kaj Gottlob-stålfarve til brodragere og de to karakteristiske brotårne
      mat.broGroen = opsaet(std({ color: '#24443b', roughness: 0.62, metalness: 0.38 }), {
        snavs: 0.25,
      });
      // Buet brodæk i 14 rene segmenter
      const NSEG = 14;
      for (let i = 0; i < NSEG; i++) {
        const za = LZ0 + ((LZ1 - LZ0) * i) / NSEG,
          zb = LZ0 + ((LZ1 - LZ0) * (i + 1)) / NSEG,
          zm = (za + zb) / 2,
          ya = broY(za),
          yb = broY(zb),
          ym = (ya + yb) / 2,
          dz = zb - za,
          dy = yb - ya,
          len = Math.hypot(dz, dy),
          vip = Math.atan2(dy, -dz);
        // Mørk kørebaneplade
        const pl = kasse(LB, 0.55, len + 0.25)
          .translate(0, -0.55, 0)
          .rotateX(vip)
          .translate(LX, ym, zm);
        til('sort', pl, 0, 0, 0);
        // Mørkegrønne stål-dragerbjælker og rækværk på begge sider
        for (const s of [-1, 1]) {
          const dr = kasse(1.15, 2.2, len + 0.22)
            .translate(0, -2.15, 0)
            .rotateX(vip)
            .translate(LX + s * (LB / 2 - 0.6), ym, zm);
          til('broGroen', dr, 0, 0, 0);
          const rk = kasse(0.24, 1.15, len + 0.15)
            .translate(0, 0.02, 0)
            .rotateX(vip)
            .translate(LX + s * (LB / 2 - 0.2), ym, zm);
          til('sort', rk, 0, 0, 0);
        }
      }
      // 4 kraftige granit-bropiller i havnevandet med runde strømpiller
      for (const pz of [-476, -507, -543, -574]) {
        const ph = broY(pz) - 1.5;
        til('granit', kasse(LB + 3.2, ph + 1.5, 4.6), LX, -1.0, pz);
        for (const s of [-1, 1]) {
          til('granit', cyl(2.3, 2.5, ph + 1.5, 12), LX + s * (LB / 2 + 1.6), (ph - 0.5) / 2, pz);
        }
      }
      // De to ikoniske mørkegrønne Kaj Gottlob-kontroltårne ved klapfaget midt på broen
      for (const s of [-1, 1]) {
        const tx = LX + s * (LB / 2 + 2.2),
          tz = LZM;
        // Granitfundament i vandet
        til('granit', kasse(5.6, 5.2, 9.2), tx, -1.0, tz);
        // Slankt modernistisk grønt brotårn (skaft + let afrundede gavle)
        til('broGroen', kasse(4.4, 15.2, 7.6), tx, 4.2, tz);
        til('broGroen', cyl(2.15, 2.25, 15.2, 12), tx, 11.8, tz - 3.6);
        til('broGroen', cyl(2.15, 2.25, 15.2, 12), tx, 11.8, tz + 3.6);
        // Udkraget kontrolrum øverst med 360° varmt lysende panoramavinduer
        til('broGroen', kasse(5.0, 0.75, 8.6), tx, 19.3, tz);
        til('rude', kasse(4.75, 3.1, 8.2), tx, 20.05, tz);
        // Udhængende flad mørkegrøn tagskive og lille mast
        til('broGroen', kasse(5.8, 0.65, 9.6), tx, 23.15, tz);
        til('sort', cyl(0.08, 0.14, 3.2, 6), tx, 25.4, tz);
        til('lampe', new T.SphereGeometry(0.28, 8, 6), tx, 27.0, tz);
      }
      // Langebros karakteristiske gadelygter langs begge sider
      for (let pz = LZ0 - 12; pz >= LZ1 + 12; pz -= 18) {
        const py = broY(pz);
        for (const s of [-1, 1]) {
          const lx = LX + s * (LB / 2 - 1.1);
          til('sort', cyl(0.08, 0.12, 7.2, 6), lx, py + 3.6, pz);
          til('lampe', new T.SphereGeometry(0.32, 8, 6), lx - s * 0.6, py + 7.2, pz);
        }
      }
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
      til('trae', cyl(0.12, 0.22, h * 0.6, 5), x, h * 0.3, z);
    };
    for (let i = 0; i < 260; i++) traeet(88 + r() * 235, -4 - r() * 225, 8 + r() * 8);

    // Historiske kirkespir, kupler og markante tårne i Københavns skyline (rigtig mursten/kalk/kobber i stedet for boligfacader)
    const kirke = (x, z, h, art = 'spir') => {
      if (art === 'kuppel') {
        // Klassicistisk kobberkuppel (inspireret af Marmorkirken / Vor Frue)
        const baseH = h * 0.48;
        til('kalk', cyl(13.5, 14.5, baseH, 16), x, baseH / 2, z);
        til('kalk', cyl(15.2, 15.2, 1.1, 16), x, baseH + 0.55, z);
        til('kobber', cyl(9.5, 13.4, h * 0.14, 16), x, baseH + 1.1 + h * 0.07, z);
        til('kobber', cyl(3.2, 9.5, h * 0.16, 16), x, baseH + 1.1 + h * 0.22, z);
        til('kobber', cyl(2.6, 2.8, h * 0.11, 12), x, baseH + 1.1 + h * 0.355, z);
        til('kobber', kegle(2.8, h * 0.11, 12), x, baseH + 1.1 + h * 0.465, z);
        til('guld', new T.SphereGeometry(0.65, 10, 8), x, baseH + 1.1 + h * 0.525, z);
        return;
      }
      if (art === 'hoejhus') {
        // Markant mørkt højhus / hotel i yderkanten (fx SAS Royal / Axel Towers-silhuet)
        til('by4', bykasse(18, h, 14, 0.25), x, 0, z);
        til('sort', kasse(18.6, 0.8, 14.6), x, h, z);
        return;
      }
      // Klassisk københavnsk kirke- eller slotstårn i mursten/sandsten med kobberlanterne og nålespir
      const skaft = h * 0.44,
        tb = 10.2;
      til(art === 'sandsten' ? 'kalk' : 'mur', kasse(tb, skaft, tb), x, 0, z);
      til('kalk', kasse(tb + 0.9, 0.9, tb + 0.9), x, skaft, z);
      // Lanterne og overgang i patineret kobber
      til('kobber', cyl(4.0, 5.6, 4.8, 8), x, skaft + 3.3, z);
      til('kobber', cyl(3.4, 3.6, 7.5, 8), x, skaft + 9.45, z);
      til('kobber', kegle(3.5, h * 0.42, 8), x, skaft + 13.2 + h * 0.21, z);
      til('guld', new T.SphereGeometry(0.55, 10, 8), x, skaft + 13.2 + h * 0.425, z);
    };
    for (const [x, z, h, art] of [
      [-420, -60, 82, 'spir'],
      [-580, 250, 92, 'spir'],
      [-310, 340, 68, 'kuppel'],
      [250, 440, 74, 'spir'],
      [-240, -340, 88, 'sandsten'],
      [510, 70, 68, 'spir'],
      [-160, 580, 66, 'spir'],
      [-740, -180, 94, 'spir'],
      [340, -180, 48, 'hoejhus'],
      [480, -340, 56, 'hoejhus'],
      [-690, 540, 76, 'kuppel'],
    ])
      kirke(x, z, h, art);

    // Ydre byhorisont: tæt overgang fra R ud til 1520 m i ét samlet draw-call med sadeltage, blødt vindueslys og sømløs horisontdis
    {
      const q = terning(2026),
        pos = [],
        nor = [],
        col = [],
        meta = [],
        nYdre = kval.by >= 850 ? 1150 : kval.by >= 600 ? 960 : 680,
        rInd = R * 0.82,
        rUd = 1520;
      const farvePal = [
        [0.14, 0.11, 0.1],
        [0.17, 0.15, 0.13],
        [0.13, 0.13, 0.15],
        [0.18, 0.12, 0.1],
        [0.11, 0.12, 0.14],
        [0.16, 0.14, 0.12],
      ];
      const tagPal = [
        [0.14, 0.08, 0.07],
        [0.09, 0.1, 0.13],
        [0.09, 0.13, 0.11],
      ];
      const skubTri = (a, B, C, N, cc, m3) => {
        pos.push(...a, ...B, ...C);
        for (let i = 0; i < 3; i++) {
          nor.push(...N);
          col.push(...cc);
          meta.push(...m3);
        }
      };
      const skubSide = (a, B, C, D, N, cc, m3) => {
        skubTri(a, B, C, N, cc, m3);
        skubTri(a, C, D, N, cc, m3);
      };
      for (let i = 0; i < nYdre; i++) {
        // Tættest lige uden for karré-grænsen R (ingen "voldgrav"), derefter blød udtynding mod horisonten
        const u = Math.pow(q(), 1.38),
          rad = rInd + u * (rUd - rInd),
          vink = q() * 6.2831853,
          cx = Math.cos(vink) * rad,
          cz = Math.sin(vink) * rad,
          // Organiske kvarterretninger efter kompasvinkel (bryder gitteret i det fjerne)
          ry = Math.floor(vink * 2.5) * 0.37 + (q() < 0.5 ? 0 : Math.PI / 2) + (q() - 0.5) * 0.08,
          taarn = q() < 0.045,
          bw = taarn ? 11 + q() * 11 : 18 + q() * 34,
          bd = taarn ? 11 + q() * 11 : 11 + q() * 18,
          bh = taarn ? 24 + q() * 15 : 12.5 + q() * 10.5,
          c0 = farvePal[Math.floor(q() * farvePal.length)],
          ton = 0.78 + q() * 0.44,
          cc = [c0[0] * ton, c0[1] * ton, c0[2] * ton],
          tc = tagPal[Math.floor(q() * tagPal.length)],
          m3 = [bh, q(), taarn ? 1 : 0],
          co = Math.cos(ry),
          si = Math.sin(ry),
          pt = (lx, ly, lz) => [cx + lx * co + lz * si, ly, cz - lx * si + lz * co],
          nr = (nx, ny, nz) => [nx * co + nz * si, ny, -nx * si + nz * co],
          hx = bw / 2,
          hz = bd / 2;
        // Hold havneløbet, H.C. Andersens Boulevard, Strøget, Tivoli og Glyptoteket fri for ydre karréer
        const pad = Math.hypot(hx, hz) + 6;
        if (
          Math.abs(cz - havnZ(cx)) < HAVN_HB + pad ||
          (cx + pad > 48 && cx - pad < 84) ||
          (cx < -50 && cz + pad > 118 && cz - pad < 142) ||
          iTivoli(cx - pad, cx + pad, cz - pad, cz + pad) ||
          iGlypto(cx - pad, cx + pad, cz - pad, cz + pad)
        )
          continue;
        skubSide(
          pt(-hx, 0, hz),
          pt(hx, 0, hz),
          pt(hx, bh, hz),
          pt(-hx, bh, hz),
          nr(0, 0, 1),
          cc,
          m3
        );
        skubSide(
          pt(hx, 0, -hz),
          pt(-hx, 0, -hz),
          pt(-hx, bh, -hz),
          pt(hx, bh, -hz),
          nr(0, 0, -1),
          cc,
          m3
        );
        skubSide(
          pt(hx, 0, hz),
          pt(hx, 0, -hz),
          pt(hx, bh, -hz),
          pt(hx, bh, hz),
          nr(1, 0, 0),
          cc,
          m3
        );
        skubSide(
          pt(-hx, 0, -hz),
          pt(-hx, 0, hz),
          pt(-hx, bh, hz),
          pt(-hx, bh, -hz),
          nr(-1, 0, 0),
          cc,
          m3
        );
        if (!taarn && q() < 0.7) {
          // Klassisk københavnsk sadeltag på de ydre karréer
          const rh = bh + 3.4 + q() * 2.4;
          skubSide(
            pt(-hx, bh, hz),
            pt(hx, bh, hz),
            pt(hx, rh, 0),
            pt(-hx, rh, 0),
            nr(0, 0.78, 0.62),
            tc,
            m3
          );
          skubSide(
            pt(hx, bh, -hz),
            pt(-hx, bh, -hz),
            pt(-hx, rh, 0),
            pt(hx, rh, 0),
            nr(0, 0.78, -0.62),
            tc,
            m3
          );
          skubTri(pt(hx, bh, hz), pt(hx, bh, -hz), pt(hx, rh, 0), nr(1, 0, 0), tc, m3);
          skubTri(pt(-hx, bh, -hz), pt(-hx, bh, hz), pt(-hx, rh, 0), nr(-1, 0, 0), tc, m3);
        } else {
          skubSide(
            pt(-hx, bh, hz),
            pt(hx, bh, hz),
            pt(hx, bh, -hz),
            pt(-hx, bh, -hz),
            [0, 1, 0],
            [cc[0] * 0.65, cc[1] * 0.65, cc[2] * 0.7],
            m3
          );
        }
      }
      const fg = new T.BufferGeometry();
      fg.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      fg.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      fg.setAttribute('aCol', new T.Float32BufferAttribute(col, 3));
      fg.setAttribute('aMeta', new T.Float32BufferAttribute(meta, 3));
      const fm = new T.ShaderMaterial({
        uniforms: { ...BLITZ },
        vertexShader: `
          attribute vec3 aCol, aMeta;
          varying vec3 vVerd, vN, vCol, vMeta;
          void main(){
            vVerd=(modelMatrix*vec4(position,1.)).xyz;
            vN=normalize(mat3(modelMatrix)*normal);
            vCol=aCol; vMeta=aMeta;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader: `
          varying vec3 vVerd, vN, vCol, vMeta;
          ${STOEJ}${BLITZGLSL}${HORISONTGLSL}
          void main(){
            vec3 n=normalize(vN);
            float dist=length(cameraPosition-vVerd);
            // Blødt nattelys + varmt gadeskær ved foden + fyrværkeri
            vec3 base=vCol*(vec3(.13,.15,.22)*(.55+.45*max(n.y,0.))+vec3(.38,.21,.10)*exp(-vVerd.y*.085)*.65+blitz(vVerd,n)*.7);
            // Bløde varme vinduer på lodrette vægge, dæmpet blidt i disen så fjerne facader ikke prikker
            if(abs(n.y)<.35 && vVerd.y>2.2 && vVerd.y<vMeta.x-1.2){
              float s=abs(n.x)>abs(n.z)?vVerd.z:vVerd.x;
              vec2 g=vec2(s/3.2, vVerd.y/3.4);
              vec2 cell=floor(g), f=fract(g);
              float h1=kh(vec3(cell, vMeta.y*37.));
              float h2=kh(vec3(cell+19.3, vMeta.y*13.));
              float mask=step(.24,f.x)*step(f.x,.76)*step(.22,f.y)*step(f.y,.74);
              float taet=vMeta.z>.5?.26:.24;
              float taendt=step(1.-taet,h1)*mask;
              float aa=1.-smoothstep(480.,1180.,dist);
              vec3 vLys=mix(vec3(1.,.58,.24),vec3(1.,.78,.46),h2)*(.42+h2*.45);
              base+=vLys*taendt*aa*.62;
            }
            gl_FragColor=vec4(dis(base,vVerd),1.);
          }`,
      });
      scene.add(new T.Mesh(fg, fm));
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
      skilt('TREKANTEN', 35, 37.5, 141.6, 23, 5.5, Math.PI, '#53c8ff', true),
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

    // Rådhuspladsen Metro-nedgang (M3 Cityringen): matsort trappeskakt, rulletrapper, glasværn, glaselevator og M-pylon
    const MX = -22,
      MZ = 116;
    {
      mat.metroSort = opsaet(std({ color: '#1b1d22', roughness: 0.48, metalness: 0.28 }), {
        snavs: 0.18,
      });
      mat.metroStaal = opsaet(std({ color: '#8f98a2', roughness: 0.34, metalness: 0.72 }), {
        snavs: 0.12,
      });
      mat.metroLys = new T.MeshBasicMaterial({ color: new T.Color(1.4, 1.32, 1.15) });
      // Underjordisk skakt (y = -4.2..0, skåret gennem jordmat i x ∈ [-27.4, -16.6], z ∈ [113.8, 118.2])
      til('metroSort', kasse(10.8, 4.25, 0.28), MX, -4.25, MZ - 2.26);
      til('metroSort', kasse(10.8, 4.25, 0.28), MX, -4.25, MZ + 2.26);
      til('metroSort', kasse(0.28, 4.25, 4.7), MX - 5.45, -4.25, MZ);
      // Granitgulv nederst + oplyst underjordisk stationsvæg/forhal i bagenden
      til('granit', kasse(11.0, 0.25, 4.6), MX, -4.45, MZ);
      til('metroLys', kasse(0.14, 2.8, 3.6), MX - 5.24, -4.1, MZ);
      // Varmt underjordisk loftlys over den dybe ende
      til('metroSort', kasse(3.5, 0.26, 4.6), MX - 3.7, -0.34, MZ);
      til('metroLys', kasse(2.4, 0.08, 3.4), MX - 3.6, -0.42, MZ);
      // Lyse vandrette Cityringen-panelfuger langs indervæggene
      for (const s of [-1, 1])
        for (const ly of [-1.2, -2.5])
          til('metroStaal', kasse(10.2, 0.06, 0.06), MX, ly, MZ + s * 2.08);
      // Sydlige halvdel: 14 granittrin ned mod stationen (x = -17.0..-25.4)
      for (let i = 0; i < 14; i++) {
        const sx = MX + 4.9 - i * 0.58,
          sy = -0.32 - i * 0.29;
        til('granit', kasse(0.62, 0.34, 1.95), sx, sy, MZ - 1.1);
      }
      // Nordlige halvdel: to rustfri rulletrapper med lysende håndlistestriber der starter rent ved gadeniveau
      const rulleLen = Math.hypot(8.4, 3.85),
        rulleVip = Math.atan2(3.85, 8.4);
      for (const rz of [MZ + 0.15, MZ + 1.1, MZ + 1.98]) {
        const bal = kasse(rulleLen, 0.88, 0.14)
          .translate(0, -0.1, 0)
          .rotateZ(rulleVip)
          .translate(MX + 0.6, -1.98, rz);
        til('metroStaal', bal, 0, 0, 0);
        const led = kasse(rulleLen - 0.3, 0.06, 0.16)
          .translate(0, 0.78, 0)
          .rotateZ(rulleVip)
          .translate(MX + 0.6, -1.98, rz);
        til('metroLys', led, 0, 0, 0);
      }
      for (const rz of [MZ + 0.62, MZ + 1.54]) {
        const baand = kasse(rulleLen, 0.24, 0.82)
          .translate(0, -0.24, 0)
          .rotateZ(rulleVip)
          .translate(MX + 0.6, -1.98, rz);
        til('metroSort', baand, 0, 0, 0);
      }
      // Granitkarm omkring de 3 lukkede sider over gadeniveau (nul z-fighting med jorden)
      til('granit', kasse(11.3, 0.28, 0.44), MX - 0.1, 0.01, MZ - 2.38);
      til('granit', kasse(11.3, 0.28, 0.44), MX - 0.1, 0.01, MZ + 2.38);
      til('granit', kasse(0.46, 0.28, 5.2), MX - 5.55, 0.01, MZ);
      til('granit', kasse(0.45, 0.05, 4.8), MX + 5.42, 0.01, MZ);
      // Slankt stål- og glasværn over granitkarmen
      const glasMat = new T.MeshStandardMaterial({
        color: '#a8c4d4',
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.25,
        depthWrite: false,
      });
      for (const s of [-1, 1]) {
        const glPan = new T.Mesh(new T.BoxGeometry(10.9, 1.02, 0.06), glasMat);
        glPan.position.set(MX - 0.05, 0.8, MZ + s * 2.36);
        scene.add(glPan);
        til('metroStaal', kasse(11.1, 0.07, 0.09), MX - 0.05, 1.32, MZ + s * 2.36);
        for (let px = MX - 5.4; px <= MX + 5.4; px += 2.7)
          til('sort', kasse(0.08, 1.08, 0.08), px, 0.28, MZ + s * 2.36);
      }
      const glBag = new T.Mesh(new T.BoxGeometry(0.06, 1.02, 4.72), glasMat);
      glBag.position.set(MX - 5.55, 0.8, MZ);
      scene.add(glBag);
      til('metroStaal', kasse(0.09, 0.07, 4.82), MX - 5.55, 1.32, MZ);
      til('sort', kasse(0.08, 1.08, 0.08), MX - 5.55, 0.28, MZ);

      // Glaselevator-kiosk lige vest for nedgangen (slanke stålskinner, gennemtrængeligt glas og varmt loftslys)
      const EX = MX - 8.2,
        EZ = MZ;
      til('granit', kasse(2.7, 0.14, 2.7), EX, 0.01, EZ);
      til('metroSort', kasse(2.8, 0.24, 2.8), EX, 3.02, EZ);
      for (const sx of [-1.24, 1.24])
        for (const sz of [-1.24, 1.24]) til('sort', kasse(0.12, 2.9, 0.12), EX + sx, 0.14, EZ + sz);
      // Indre rustfri skakt-ramme og dæmpet varmt loftlys i elevatoren
      til('metroStaal', kasse(0.16, 2.85, 1.65), EX - 0.88, 0.15, EZ);
      til('metroStaal', kasse(1.3, 0.12, 0.12), EX + 1.18, 2.35, EZ);
      til('metroLys', kasse(1.75, 0.08, 1.75), EX, 2.9, EZ);
      const elGlas = new T.Mesh(new T.BoxGeometry(2.44, 2.82, 2.44), glasMat);
      elGlas.position.set(EX, 1.56, EZ);
      scene.add(elGlas);

      // Københavns Metro M-pylon (totem) ved indgangen: høj slank sort stålpylon med belyst M3-skilt
      const PX = MX + 6.5,
        PZ = MZ + 2.75;
      til('metroSort', kasse(0.76, 5.2, 0.26), PX, 0, PZ);
      til('metroStaal', kasse(0.82, 0.12, 0.32), PX, 0.02, PZ);
      const mSkilt = laerred(256, 768, (g, B, H) => {
        g.fillStyle = '#14171c';
        g.fillRect(0, 0, B, H);
        // Øverste hvide/røde Metro M-emblem
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(B / 2, 138, 86, 0, 7);
        g.fill();
        g.fillStyle = '#d41b2c';
        g.font = '800 124px "Familjen Grotesk", sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('M', B / 2, 146);
        // Cityringen rød M3-cirkel
        g.fillStyle = '#d41b2c';
        g.beginPath();
        g.arc(B / 2, 310, 56, 0, 7);
        g.fill();
        g.fillStyle = '#ffffff';
        g.font = '800 56px "Familjen Grotesk", sans-serif';
        g.fillText('M3', B / 2, 314);
        // Stationsnavn
        g.fillStyle = '#f2f5fa';
        g.font = '700 32px "Familjen Grotesk", sans-serif';
        g.fillText('Rådhus-', B / 2, 434);
        g.fillText('pladsen', B / 2, 474);
        g.fillStyle = '#9aa6b8';
        g.font = '600 24px "Familjen Grotesk", sans-serif';
        g.fillText('METRO', B / 2, 540);
        // Rød accentstribe nederst
        g.fillStyle = '#d41b2c';
        g.fillRect(28, 608, B - 56, 12);
      });
      const mSkiltMat = new T.MeshBasicMaterial({
        map: tekstur(mSkilt, true, false),
        color: new T.Color(1.45, 1.45, 1.45),
      });
      for (const s of [-1, 1]) {
        const pl = new T.Mesh(new T.PlaneGeometry(0.68, 2.05), mSkiltMat);
        pl.position.set(PX, 3.95, PZ + s * 0.14);
        pl.rotation.y = s > 0 ? 0 : Math.PI;
        scene.add(pl);
      }
    }

    // Søjlen med lurblæserne (korrekt sten-skala i meter på skaft og kapitæl)
    til('granit', kasse(3.8, 0.55, 3.8), -46, 0, 84);
    til('granit', kasse(3.2, 1.1, 3.2), -46, 0.55, 84);
    til('kalk', cyl(0.84, 1.06, 15, 20), -46, 9.15, 84);
    til('kalk', cyl(1.45, 0.92, 0.75, 20), -46, 16.45, 84);
    til('kalk', kasse(2.8, 0.55, 2.8), -46, 16.82, 84);
    for (const s of [-1, 1]) {
      til('bronze', new T.CylinderGeometry(0.28, 0.42, 2.4, 10), -46 + s * 0.62, 18.55, 84);
      til('bronze', new T.SphereGeometry(0.25, 10, 8), -46 + s * 0.62, 20.0, 84);
      // Svingende bronselurer i opadgående bue med skiveklangstykke
      const lur = new T.TorusGeometry(1.18, 0.065, 8, 22, 3.5).rotateZ(s > 0 ? 0.5 : -0.5);
      til('bronze', lur, -46 + s * 0.78, 20.6, 84.25);
      til(
        'guld',
        new T.CylinderGeometry(0.22, 0.08, 0.14, 12).rotateX(Math.PI / 2),
        -46 + s * 1.45,
        21.7,
        84.4
      );
    }
    // Dragespringvandet (Thorvald Bindesbøll og Joakim Skovgaard)
    til('granit', cyl(6.2, 6.55, 0.82, 40, true), -18, 0.41, 52);
    til('granit', ringUv(5.35, 6.3, 40).rotateX(-Math.PI / 2), -18, 0.825, 52);
    til('granit', cyl(5.4, 5.4, 0.82, 40, true).scale(-1, 1, 1), -18, 0.41, 52);
    til('rudeslukket', new T.CircleGeometry(5.38, 40).rotateX(-Math.PI / 2), -18, 0.58, 52);
    til('bronze', new T.CylinderGeometry(0.55, 0.98, 2.8, 16), -18, 1.45, 52);
    til('bronze', new T.CylinderGeometry(2.75, 0.75, 0.85, 28), -18, 3.15, 52);
    til('bronze', new T.TorusGeometry(2.72, 0.12, 8, 32).rotateX(Math.PI / 2), -18, 3.55, 52);
    // Kæmpende tyr og drage i midten
    til('bronze', new T.CylinderGeometry(0.45, 0.72, 1.4, 12), -18, 4.1, 52);
    til('bronze', new T.SphereGeometry(0.68, 12, 10).scale(1.35, 0.85, 0.9), -18.2, 4.85, 52);
    til('bronze', new T.TorusGeometry(0.95, 0.18, 8, 20, 4.2).rotateZ(0.45), -17.6, 5.25, 52.1);
    til('bronze', new T.ConeGeometry(0.22, 1.35, 8).rotateZ(-0.55), -17.15, 6.1, 52.1);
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
      til('trae', cyl(0.1, 0.45, JH, 10), JX, JH / 2, JZ);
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
      til('granit', cyl(3.4, 3.6, 0.7, 24), JX, 0.35, JZ);
    }

    // Bløde atmosfæriske lysglorier om gadelygter, portallamper, julestjerne, Metro, KONGEBURGER, Glyptoteket og Langebro
    {
      const gp = [],
        gf = [],
        gs = [];
      const glorie = (x, y, z, col, rad) => {
        gp.push(x, y, z);
        gf.push(...col);
        gs.push(rad);
      };
      for (const p of LAMPER.slice(0, 12)) glorie(p.x, 8.35, p.z, [1.0, 0.68, 0.34], 4.2);
      glorie(-3.6, 4.6, 2.4, [1.0, 0.72, 0.38], 3.2);
      glorie(3.6, 4.6, 2.4, [1.0, 0.72, 0.38], 3.2);
      glorie(0, 18.85, 1.15, [1.0, 0.76, 0.4], 2.8);
      glorie(JX, JH + 1.0, JZ, [1.0, 0.85, 0.52], 6.0);
      glorie(TX - 3.15, 72.18, TZ + 3.35, [1.0, 0.66, 0.3], 2.4);
      glorie(TX + 3.15, 72.18, TZ + 3.35, [1.0, 0.66, 0.3], 2.4);
      glorie(TX, 72.18, TZ - 3.35, [1.0, 0.66, 0.3], 2.4);
      // Metro M3-pylon og varmt stationsskær op fra nedgangen
      glorie(MX + 6.5, 4.7, MZ + 2.75, [1.0, 0.34, 0.3], 3.2);
      glorie(MX - 2.4, 0.8, MZ, [1.0, 0.88, 0.72], 4.6);
      // KONGEBURGER varmt hjørneskær ved Strøgets indgang
      glorie(-63.6, 7.6, 119.4, [1.0, 0.62, 0.24], 5.2);
      // Ny Carlsberg Glyptoteks Vinterhave-kuppel og portiko
      glorie(124, 26.5, -296, [1.0, 0.78, 0.42], 14.0);
      glorie(88, 10.0, -296, [1.0, 0.72, 0.38], 9.0);
      // Langebros to oplyste kontroltårne over havneløbet
      glorie(49.3, 21.8, -525, [1.0, 0.82, 0.46], 11.5);
      glorie(82.7, 21.8, -525, [1.0, 0.82, 0.46], 11.5);
      const gg = new T.BufferGeometry();
      gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3));
      gg.setAttribute('farve', new T.Float32BufferAttribute(gf, 3));
      gg.setAttribute('str', new T.Float32BufferAttribute(gs, 1));
      const gm = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { uPx: { value: 800 } },
        vertexShader: `attribute vec3 farve; attribute float str; uniform float uPx; varying vec3 vF; void main(){
          vec4 q=modelViewMatrix*vec4(position,1.); vF=farve*smoothstep(1.5,6.,-q.z);
          gl_Position=projectionMatrix*q; gl_PointSize=clamp(uPx*str*1.15/-q.z,6.,140.); }`,
        fragmentShader: `varying vec3 vF; void main(){ float d=length(gl_PointCoord-.5)*2.;
          float a=exp(-d*d*5.2)*.42+exp(-d*d*18.)*.38; gl_FragColor=vec4(vF*a,1.); }`,
      });
      KL.punktstr.push(gm.uniforms.uPx);
      scene.add(new T.Points(gg, gm));
    }

    // Lys i det fjerne: gader, Strøgets guirlander, ydre byglimt, Tivoli, boulevarden og Langebro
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
        Math.hypot(x, z) < R &&
        !(x > -94 && x < 118 && z > -112 && z < 171) &&
        !haven(x, z) &&
        !iHavn(x - 2, x + 2, z - 2, z + 2, 2);
      for (let i = -12; i <= 12; i++)
        for (let z = -R; z <= R; z += 25) {
          const x = 53 + i * 84,
            zz = Math.floor(z / 25) * 25 + 12.5;
          if (fri(x, zz)) til2(x, 7.5, zz, varm, 2.2);
        }
      for (let i = -10; i <= 10; i++)
        for (let x = -R; x <= R; x += 25) {
          const z = 80 + i * 100,
            xx = Math.floor(x / 25) * 25 + 12.5;
          if (fri(xx, z)) til2(xx, 7.5, z, varm, 2.2);
        }
      // Organiske fjerne bylys ud mod horisonten (fra R ud til 1380 m), undtagen over havnevandet
      for (let i = 0; i < 1100; i++) {
        const rad = R * 0.85 + Math.pow(q(), 0.78) * (1380 - R * 0.85),
          vink = q() * 6.2831853,
          xx = Math.cos(vink) * rad,
          zz = Math.sin(vink) * rad;
        if (Math.abs(zz - havnZ(xx)) < HAVN_HB + 8) continue;
        const lysf = q() < 0.14 ? [1, 0.85, 0.62] : q() < 0.22 ? [0.95, 0.35, 0.22] : varm;
        til2(xx, 5 + q() * 14, zz, lysf, 1.3 + q() * 1.2);
      }
      // H.C. Andersens Boulevard gadelygter hele vejen ned til Langebro (samt Vester Voldgade)
      for (let z = -438; z < 360; z += 26) {
        til2(52.5, 9, z, varm, 2.6);
        til2(79.5, 9, z, varm, 2.6);
        if (z > -280 && z < 140) til2(-61, 9, z, varm, 2.4);
      }
      // Langebro: buede brolamper, sejladslanterner og billygter over havneløbet
      for (let pz = -456; pz >= -594; pz -= 18) {
        const u = (pz + 525) / 81,
          py = 0.3 + 7.6 * Math.max(0, 1 - u * u);
        til2(52.0, py + 7.2, pz, [1, 0.74, 0.38], 3.2);
        til2(80.0, py + 7.2, pz, [1, 0.74, 0.38], 3.2);
      }
      // Røde baglygter og varme forlygter langs boulevarden og over Langebro
      for (let pz = -640; pz <= -220; pz += 38) {
        const u = (pz + 525) / 81,
          py = pz < -444 && pz > -606 ? 0.3 + 7.6 * Math.max(0, 1 - u * u) : 0;
        til2(60.5, py + 1.1, pz, [1.0, 0.92, 0.78], 1.7);
        til2(71.5, py + 1.1, pz + 14, [1.0, 0.22, 0.16], 1.7);
      }
      // Kaj-lys langs begge sider af Københavns Havn
      for (let kx = -320; kx <= 440; kx += 28) {
        if (kx > 46 && kx < 86) continue;
        const hz = havnZ(kx);
        til2(kx, 6.2, hz + HAVN_HB + 3, varm, 2.1);
        til2(kx, 6.2, hz - HAVN_HB - 3, varm, 2.1);
      }
      // Strøgets julebelysning (tætte gyldne lysguirlander tværs over gågaden)
      for (let gx = -68; gx >= -220; gx -= 16) {
        for (let k = 0; k <= 12; k++) {
          const t = k / 12,
            zz = 120.2 + t * 19.6,
            yy = 11.2 - Math.sin(t * Math.PI) * 1.55;
          til2(gx, yy, zz, [1.0, 0.78, 0.4], k === 6 ? 1.55 : 1.15);
        }
      }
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
          float d=max(-q.z,1.); float s=uPx*.55/d;
          float fald=exp(-d*.0012)*(1.-smoothstep(550.,1400.,d));
          vF=farve*min(1.,s*.5)*fald; gl_Position=projectionMatrix*q; gl_PointSize=clamp(s,1.8,22.); }`,
        fragmentShader: `varying vec3 vF; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vF*exp(-d*d*4.5)*2.1,1.); }`,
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

    // Jorden: våde fliser med spejling, Strøget, Metro-skakt og Københavns Havn mod Langebro
    const JG = 4400,
      bel = belaegning();
    for (const t of Object.values(bel)) t.repeat.set(JG / 9.6, JG / 9.6);
    const jordmat = std({ ...bel, roughness: 0.5, normalScale: new T.Vector2(0.85, 0.85) }),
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
          '#include <common>\nuniform sampler2D uSpejl; uniform mat4 uSpejlM; uniform float uSpejlS; uniform float uTid;'
        )
        .replace(
          'totalEmissiveRadiance+=diffuseColor.rgb*till;',
          `totalEmissiveRadiance+=diffuseColor.rgb*till;
          if(uSpejlS>0.){ float vaad=smoothstep(.38,.70,ks(vVerd*.16)*.65+ks(vVerd*.7)*.35);
            vec4 q=uSpejlM*vec4(vVerd,1.); vec2 u=q.xy/q.w; vec3 se=normalize(cameraPosition-vVerd);
            float fr=.05+.95*pow(1.-max(se.y,0.),3.8); u+=vn.xz*mix(.045,.011,vaad);
            totalEmissiveRadiance+=textureLod(uSpejl,u,mix(3.2,1.1,vaad)).rgb*fr*mix(.38,1.08,vaad)*uSpejlS; }`
        );
    };
    const foer2 = jordmat.onBeforeCompile;
    jordmat.onBeforeCompile = s => {
      foer2(s);
      s.fragmentShader = s.fragmentShader
        .replace(
          'vec3 vn=inverseTransformDirection(normal,viewMatrix);',
          `vec2 jp=vVerd.xz;
          // Udskæring til Rådhuspladsen Metro-nedgang (M3)
          if(jp.x>-27.4 && jp.x<-16.6 && jp.y>113.8 && jp.y<118.2) discard;
          float flPlads=smoothstep(-52.,-48.,jp.x)*(1.-smoothstep(50.,53.,jp.x))*smoothstep(-5.,-2.,jp.y)*(1.-smoothstep(137.,141.,jp.y));
          float flStroeg=(1.-smoothstep(-52.,-46.,jp.x))*smoothstep(119.,121.,jp.y)*(1.-smoothstep(139.,141.,jp.y));
          float fl=max(flPlads,flStroeg);
          float have=smoothstep(80.,84.,jp.x)*(1.-smoothstep(326.,332.,jp.x))*smoothstep(-242.,-238.,jp.y)*(1.-smoothstep(0.,4.,jp.y));
          float hz=-510.-jp.x*.22;
          float dh=abs(jp.y-hz);
          float vand=1.-smoothstep(74.,77.,dh);
          float kaj=smoothstep(75.,76.5,dh)*(1.-smoothstep(79.,82.,dh));
          diffuseColor.rgb=mix(mix(vec3(.032,.033,.038)*(.7+.6*gr),vec3(.032,.034,.024),have),diffuseColor.rgb,fl);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.095,.092,.088)*(.8+.35*gr),kaj);
          float bl=step(51.,jp.x)*step(jp.x,81.)*(1.-vand)*smoothstep(640.,420.,abs(jp.y));
          float str=max(step(abs(jp.x-58.5),.09),step(abs(jp.x-72.5),.09))*step(.45,fract(jp.y/9.))+step(abs(jp.x-65.5),.12);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42),bl*min(str,1.)*(.5+.5*gr));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.018,.034),vand);
          vec3 vn=inverseTransformDirection(normal,viewMatrix);`
        )
        .replace(
          'totalEmissiveRadiance+=diffuseColor.rgb*till;',
          `vec2 g1=vec2(mod(jp.x-11.+42.,84.)-42.,jp.y); float gade=(1.-fl)*(1.-vand);
          float indre=1.-smoothstep(${(R * 0.72).toFixed(1)},${(R * 1.08).toFixed(1)},length(jp));
          vec2 q1=vec2(abs(g1.x)-42.,mod(jp.y,25.)-12.5), q2=vec2(mod(jp.x,25.)-12.5,abs(mod(jp.y-30.+50.,100.)-50.)-50.);
          float pl=1./(1.+dot(q1,q1)*.028)+1./(1.+dot(q2,q2)*.028);
          float ydreLys=(.25+.75*ks(vec3(jp*.014,1.7)))*(1.-indre)*(1.-smoothstep(950.,1550.,length(jp)));
          till+=vec3(1.,.58,.27)*(pl*pl*indre*11.+ydreLys*1.35)*gade*(1.-have*.85);
          // Varmt butiksskær ned ad Strøget
          till+=vec3(1.,.68,.34)*flStroeg*exp(-max(-jp.x-64.,0.)*.0065)*1.25;
          // Københavns Havn: dybt midnatsblåt vand med bølgeglimt og varme refleksioner fra Langebro og kajen
          if(vand>.01){
            float boelge=.5+.5*sin(jp.x*.38+uTid*1.1+ks(vec3(jp*.09,uTid*.12))*5.5);
            float broRef=exp(-pow((jp.x-66.)/18.,2.))*.95;
            float kajRef=exp(-max(76.-dh,0.)*.14)*.38;
            vec3 himRef=vec3(.006,.013,.026)+vec3(.012,.010,.014)*boelge;
            totalEmissiveRadiance+=vand*(himRef+vec3(1.,.62,.28)*(broRef+kajRef)*boelge*.34);
          }
          totalEmissiveRadiance+=diffuseColor.rgb*till;`
        );
    };
    jordmat.customProgramCacheKey = () => 'kljord';
    const jord = new T.Mesh(new T.PlaneGeometry(JG, JG).rotateX(-Math.PI / 2), jordmat);
    scene.add(jord);
    // Himlen: nordisk midnatsblå zenit, varmt københavnsk byskær ved horisonten (identisk med horisont()-disen), skyer og stjerner
    const himmel = new T.Mesh(
      new T.SphereGeometry(3000, 48, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { ...BLITZ },
        vertexShader: `varying vec3 vR; void main(){ vR=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
        fragmentShader: `varying vec3 vR; uniform float uTid; uniform vec3 uGloed; uniform vec4 uBlitzP[5]; uniform vec3 uBlitzF[5]; ${STOEJ}${HORISONTGLSL}
          float fb(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ks(p); p=p*2.03+7.1; a*=.5; } return s; }
          void main(){ vec3 d=normalize(vR); float h=max(d.y,0.);
            vec3 c=horisont(h,uGloed);
            vec2 u=d.xz/(h+.13); float s=smoothstep(.44,.82,fb(vec3(u*1.12+uTid*.004,uTid*.006)))*smoothstep(.04,.24,h);
            float st=step(.9983,kh(floor(d*260.)))*smoothstep(.12,.5,h)*(1.-s);
            c+=st*vec3(.58,.66,.88);
            vec3 skaer=vec3(.028,.018,.014)*(1.-h*.58)+uGloed*.11;
            for(int i=0;i<5;i++){ vec3 q=normalize(uBlitzP[i].xyz-cameraPosition); skaer+=uBlitzF[i]*uBlitzP[i].w*.05*pow(max(dot(q,d),0.),10.); }
            c+=s*skaer; gl_FragColor=vec4(c,1.); }`,
      })
    );
    himmel.frustumCulled = false;
    himmel.renderOrder = -10;
    scene.add(himmel);
    scene.fog = new T.FogExp2('#523d35', 0.0011);
    scene.add(new T.HemisphereLight('#3b5285', '#3d2515', 0.36));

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
        (x > MX - 10.2 && x < MX + 7.8 && z > MZ - 3.6 && z < MZ + 4.2) ||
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
  KL.HORISONTGLSL = HORISONTGLSL;
  KL.LAMPER = LAMPER;
})();

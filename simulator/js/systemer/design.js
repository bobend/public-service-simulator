// Logo, kanalmærker og designmanual med levende on air-eksempler.
const logo = (cls = '') =>
  `<svg class="logosvg ${cls}" viewBox="0 0 ${DE.logo.bredde} ${DE.logo.hoejde}" aria-hidden="true">${DE.logo.dele.map(([n, d]) => `<path class="l-${n}" d="${d}"/>`).join('')}</svg>`;
const kmark = (id, cls = '') =>
  `<svg class="kmark ${cls}" viewBox="0 0 120 120" aria-hidden="true"><path d="${(DE.maerker[id] || DE.maerker.lokal).form}"/></svg>`;
const kfarve = id => (id === 'halvstor' ? '#3d2a78' : id === 'lokal' ? '#8e1230' : KAN[id].farve);

VIEW.design = () => {
  const f = ui('dman', 'logo');
  return (
    faner(
      'dman',
      [
        ['logo', 'Logo'],
        ['air', 'On air'],
        ['farver', 'Farver og skrift'],
        ['regler', 'Regler'],
      ],
      f
    ) + { logo: dLogo, air: dAir, farver: dFarver, regler: dRegler }[f]()
  );
};
const dLogo = () => `<div class="dlogo">${logo('stor')}</div>
<div class="to dide"><section><h2>Fire dele, én form</h2><p>Logoet er bygget af halvcirkler. En halvcirkel er en skål rødgrød, en sol over havet og en halv kartoffel. Den samme form går igen i kanalmærker, navneskilte og overgange.</p><p>S'et består af to dele, der peger hver sin vej. Det er en påmindelse om, at en sag har mindst to sider.</p></section><section><svg class="konstr" viewBox="-22 -22 280 164" role="img" aria-label="Logoets konstruktion med hjælpelinjer og afstand"><g class="net">${[0, 28, 56, 64, 92, 120].map(y => `<path d="M-14 ${y}H250"/>`).join('')}${[0, 78, 86, 152, 160, 236].map(x => `<path d="M${x} -14V134"/>`).join('')}</g><g class="cir"><circle cx="18" cy="60" r="60"/><circle cx="114" cy="38" r="38"/><circle cx="190" cy="28" r="28"/><circle cx="206" cy="92" r="28"/></g>${DE.logo.dele.map(x => `<path class="fl" d="${x[1]}"/>`).join('')}<rect class="fri" x="-14" y="-14" width="264" height="148"/></svg><p class="note">Den stiplede kant er friområdet.</p></section></div>
<h2>På baggrunde</h2><div class="dbag"><div style="background:#fff6e8;color:#8e1230">${logo()}</div><div style="background:#8e1230;color:#fff6e8">${logo()}</div><div style="background:#2a0d14;color:#fff6e8">${logo()}</div><div style="color:#fff6e8">${scene('skib')}<span>${logo()}</span></div></div>
<h2>Kanalmærker</h2><div class="kmarker">${Object.entries(DE.maerker)
  .map(
    ([id, m]) =>
      `<div><span style="background:${kfarve(id)}">${kmark(id)}</span><b>${esc(m.navn)}</b><p>${esc(m.ide)}</p></div>`
  )
  .join('')}</div>
<h2>Sådan må det ikke se ud</h2><div class="forkert"><div><span>${logo('f1')}</span>Strakt</div><div><span>${logo('f2')}</span>Skæv</div><div><span>${logo('f3')}</span>Tilfældige farver</div><div><span>${logo('f4')}</span>Med skygge</div></div>`;

// --- On air ---------------------------------------------------------------------------
const AIRPROG = {
  et: ['slusen', 'nytkort', 'fjeldpolitiet'],
  nu: ['kvart', 'grundlag', 'nytkort'],
  lup: ['mosen', 'vaadvinter', 'hylde37'],
  pjat: ['pjatoe', 'kvartoverseks', 'taelmed'],
  ord: ['spoerg', 'fiskeri', 'natradio'],
  stroem: ['ingenting', 'natradio', 'stroemmorgen'],
  puls: ['pulszonen', 'natradio', 'pulszonen'],
  klang: ['koncert', 'klangfarver', 'natradio'],
};
const AIRTID = {
  et: ['21.00', '22.00', '22.30'],
  nu: ['18.45', '21.00', '22.00'],
  lup: ['18.00', '20.00', '22.00'],
  pjat: ['18.00', '18.15', '18.30'],
  ord: ['21.00', '23.45', '24.00'],
  stroem: ['18.00', '22.00', '06.00'],
  puls: ['16.00', '22.00', '06.00'],
  klang: ['19.30', '21.30', '24.00'],
};
function dAir() {
  const k = KAN[ui('airk', 'et')],
    e = DE.elementer.find(x => x.id === ui('aire', 'kending')),
    n = ui('airn', 0);
  return `<div class="airrad"><section><div class="luft a-${e.id}${ui('airsub') ? ' medtekst' : ''}" style="--kf:${k.farve}" data-n="${n}">${airbillede(k, e.id)}${ui('airsub') && e.id !== 'varsel' && e.id !== 'kending' && e.id !== 'tekst' ? '<p class="ltekst">Han bliver altid set ved færgen.</p>' : ''}${ui('airramme') ? '<div class="sikker"><span>Tekst og logo holder sig inden for rammen</span></div>' : ''}</div>
  <div class="airvalg" role="group" aria-label="Kanal">${D.kanaler
    .filter(x => x.type !== 'lokal')
    .map(
      x =>
        `<button type="button" data-do="airkanal" data-v="${x.id}" aria-pressed="${x === k}" style="--kf:${x.farve}">${kmark(x.id)}<span>${esc(x.navn)}</span></button>`
    )
    .join('')}</div></section>
  <section><h2>Elementer</h2><div class="modeller">${DE.elementer.map(x => `<button type="button" data-do="airvis" data-v="${x.id}" aria-pressed="${x === e}"><b>${x.navn}</b><span>${esc(x.om)}</span>${x === e ? `<em>${esc(x.regel)}</em>` : ''}</button>`).join('')}</div></section></div>
  <div class="knapper">${knap('airvis', 'Afspil igen', { v: e.id }, 'primaer')}${knap('kendlyd', 'Hør kendingen', {})}<label class="radio"><input type="checkbox" id="airramme" data-felt="ui" data-k="airramme"${ui('airramme') ? ' checked' : ''}>Vis sikker ramme</label><label class="radio"><input type="checkbox" id="airsub" data-felt="ui" data-k="airsub"${ui('airsub') ? ' checked' : ''}>Slå undertekster til</label></div>
  <p class="note">${esc(e.navn)} varer: ${esc(e.tid.toLowerCase())}. Kendingen har tre toner, D, A og D, så den kan nynnes af en hel nyhedsredaktion.</p>`;
}
function airbillede(k, e) {
  const p = PROG[AIRPROG[k.id][0]],
    bug = `<div class="lbug">${kmark(k.id)}</div>`,
    navne = {
      et: ['Marianne Vad', 'Pendler, Samsø'],
      nu: ['Palle Strandvig', 'Redaktionschef, DPS Nyheder'],
      lup: ['Bodil Mulvad', 'Arkivar, Mønsted'],
      pjat: ['Bilal Nørskov', 'Vært, Kvart over Seks'],
      ord: ['Kaj Ladefoged', 'Vært, Farvandsudsigten'],
      stroem: ['Merete Sandvad', 'Leder, Radio Dogger'],
      puls: ['Kartoffelkælderen', 'Band fra Skive'],
      klang: ['Triangelen', 'Solist, DPS Symfonikerne'],
    }[k.id];
  if (e === 'kending')
    return `<div class="lkend">${logo()}<div class="lkanal">${kmark(k.id)}<b>${esc(k.navn)}</b></div></div>`;
  if (e === 'varsel')
    return `<div class="lvarsel"><svg viewBox="0 0 120 104" aria-hidden="true"><path d="M60 0l60 104H0z"/><path d="M55 34h10v34H55zM55 76h10v11H55z" fill="#ffd23f"/></svg><div><b>Beredskabsmeddelelse</b><p>Stormflod på Dogger. Søg væk fra kysten nu.</p><span>Hør mere på radioen</span></div></div>`;
  if (e === 'overgang')
    return `<div class="lfra">${scene(p.scene, k.farve)}</div><div class="ltil">${scene(PROG[AIRPROG[k.id][1]].scene, k.farve)}</div><i class="lfloede"></i>${bug}`;
  if (e === 'navneskilt')
    return `${scene(p.scene, k.farve)}${bug}<div class="lnavn"><i></i><div><b>${navne[0]}</b><span>${navne[1]}</span></div></div>`;
  if (e === 'naeste')
    return `${scene(p.scene, k.farve)}<div class="lnaeste"><header>${kmark(k.id)}<b>Om lidt</b></header><ol>${AIRPROG[
      k.id
    ]
      .map(
        (id, i) =>
          `<li style="--i:${i}"><time>${AIRTID[k.id][i]}</time><div><b>${esc(PROG[id].titel)}</b><span>${
            k.type === 'tv'
              ? PF.tjenester
                  .filter(t => tjeneste(id, t.id) === 'klar')
                  .map(t => t.navn)
                  .join(', ')
              : esc(PROG[id].om.split('.')[0])
          }</span></div></li>`
      )
      .join('')}</ol></div>`;
  return `${scene(p.scene, k.farve)}${bug}<div class="lfelt"><p class="ltekst">- Har De noget at fortolde?<br>- Kun min utålmodighed.</p></div>`;
}
GOER.airvis = d => {
  S.ui.aire = d.v;
  S.ui.airn = (S.ui.airn || 0) + 1;
  markér('air:' + d.v);
};
GOER.airkanal = d => {
  S.ui.airk = d.v;
  S.ui.airn = (S.ui.airn || 0) + 1;
};
// Små toner. Bruges af kendingen, tågehornet og børneuniverset.
let lydmotor;
function toner(l, form = 'sine') {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return besked('Din browser kan ikke afspille lyden.', 'fejl');
  try {
    lydmotor ??= new A();
    lydmotor.resume();
    let t = lydmotor.currentTime + 0.03;
    for (const [hz, sek] of l) {
      const o = lydmotor.createOscillator(),
        g = lydmotor.createGain();
      o.type = form;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + sek);
      o.connect(g).connect(lydmotor.destination);
      o.start(t);
      o.stop(t + sek);
      t += sek * 0.62;
    }
  } catch {
    besked('Lyden kunne ikke afspilles.', 'fejl');
  }
}
GOER.kendlyd = () =>
  toner(
    [
      [293.7, 0.5],
      [440, 0.5],
      [587.3, 1.3],
    ],
    'triangle'
  );

const dFarver =
  () => `<div class="dfarver">${DE.farver.map(f => `<div style="background:${f.hex};color:${f.paa}"><b>${f.navn}</b><code>${f.hex}</code><p>${esc(f.brug)}</p><span>Kontrast ${tal(kontrast(f.hex, f.paa))} til 1</span></div>`).join('')}</div>
<h2>Kanalfarver</h2><div class="dkanal">${D.kanaler
    .filter(k => k.type !== 'lokal')
    .map(k => {
      const t = kontrast(k.farve, '#ffffff') >= 4.5 ? '#ffffff' : '#1d1013';
      return `<div style="background:${k.farve};color:${t}">${kmark(k.id)}<b>${esc(k.navn)}</b><code>${k.farve}</code><span>${tal(kontrast(k.farve, t))} til 1</span></div>`;
    })
    .join('')}</div>
<h2>Skrift</h2><div class="to">${DE.typografi.map((t, i) => `<section><p class="${i ? 'pr2' : 'pr1'}">${i ? 'Fra april koster det 12 kroner mere at sejle til Samsø.' : 'Let skyet flertal'}</p><b>${t.navn}</b><p>${esc(t.brug)}. ${esc(t.regel)}</p></section>`).join('')}</div>`;
function kontrast(a, b) {
  const l = h => {
      const [r, g, c] = [1, 3, 5]
        .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
        .map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * c;
    },
    [x, y] = [l(a), l(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10;
}
const dRegler = () =>
  `<div class="to bred"><section><ul class="tjek">${DE.regler.map(r => `<li class="ja"><div><b>${r[0]}</b><span>${esc(r[1])}</span></div></li>`).join('')}</ul></section><section class="kort"><h2>Én kilde til designet</h2><p>Former, farver og regler ligger ét sted og hentes af grafik på tv, web, apps og Bavnen. En ændring laves én gang og kontrolleres for kontrast, før den kan bruges.</p><a href="#d-wiki-designmanual">Læs hele manualen</a><p class="note">Logofilerne ligger i mappen design/logo i projektet.</p></section></div>`;

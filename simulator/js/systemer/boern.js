// DPS Pjat: øen Pjat for de små og Halvstor med nyheder for de store. Intet, der vælges her, sendes nogen steder hen.
const FIG = byId(BO.figurer);
const oejne = (x1, x2, y, r = 4.5) =>
    `<g class="oejne"><circle cx="${x1}" cy="${y}" r="${r}"/><circle cx="${x2}" cy="${y}" r="${r}"/></g>`,
  mund = (x, y, b = 9) =>
    `<path d="M${x - b} ${y}q${b} ${b * 1.2} ${b * 2} 0" fill="none" stroke="#2a1c1a" stroke-width="3.4" stroke-linecap="round"/>`;
const TEGN = {
  pjat: `<path d="M44 88v18h-9q-5 0-5 6h22V88zM76 88v18h9q5 0 5 6H68V88z" fill="#c8202f"/><path d="M28 94a23 23 0 0 1-2-46 33 33 0 0 1 62-8 27 27 0 0 1 6 54z" fill="#fff"/><path d="M28 94h66a27 27 0 0 0 25-20q-14 10-34 8t-34 2-46-10q6 18 23 20z" fill="#dcebf5"/><circle cx="40" cy="69" r="6" fill="#f7b8a4"/><circle cx="82" cy="69" r="6" fill="#f7b8a4"/>${oejne(50, 72, 58)}${mund(61, 68, 8)}`,
  knold: `<path d="M44 102v10M74 102v10" stroke="#8a5f2c" stroke-width="6" stroke-linecap="round"/><path d="M22 74q-12-4-14-16M96 72q12-6 13-18" stroke="#8a5f2c" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M24 72q-6-34 26-44 40-8 48 28 6 40-30 50-40 4-44-34z" fill="#cf9d57"/><path d="M30 60q4-20 22-25" stroke="#e8c48a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M58 28q-2-12 2-18M60 16q10-12 18-6-4 10-18 6zM59 20q-10-8-16-2 6 8 16 2z" fill="#6a9a3a" stroke="#6a9a3a" stroke-width="3"/><g fill="#9b6d33"><circle cx="36" cy="82" r="2.4"/><circle cx="84" cy="88" r="2.4"/><circle cx="88" cy="52" r="2"/></g>${oejne(50, 74, 62)}${mund(62, 74, 11)}`,
  sjask: `<path d="M20 106q-6-20 8-34 6-46 38-46 30 0 32 38 2 26 16 40-46 12-94 2z" fill="#6f92a8"/><path d="M44 106q-4-30 20-34 24 2 22 32-20 6-42 2z" fill="#c3d6de"/><path d="M22 100q-16-2-18 10 16 4 26-2zM98 98q16-4 20 8-14 6-24 2z" fill="#54758a"/><path d="M96 52h8V18" stroke="#e8761a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M104 26v-9" stroke="#fff" stroke-width="7"/><ellipse cx="62" cy="62" rx="15" ry="10" fill="#c3d6de"/><path d="M55 57h14l-7 7z" fill="#2a1c1a"/><path d="M42 62l-16-3M42 66l-15 4M82 62l14-2M82 66l13 4" stroke="#2a1c1a" stroke-width="1.8"/>${oejne(48, 77, 46)}`,
  nul: `<path d="M42 88v22M56 90v20M74 90v20M88 88v22" stroke="#4a3a3a" stroke-width="7" stroke-linecap="round"/><path d="M30 86a17 17 0 0 1-4-32 18 18 0 0 1 24-24 20 20 0 0 1 34 0 18 18 0 0 1 22 24 17 17 0 0 1-4 32 20 20 0 0 1-32 8 22 22 0 0 1-40-8z" fill="#fff3dc"/><path d="M28 50q-14-2-16 8 8 8 18 2zM74 50q14-2 16 8-8 8-18 2z" fill="#4a3a3a"/><path d="M32 46q0-10 19-10t19 10q2 34-19 36-21-2-19-36z" fill="#6a5550"/><ellipse cx="51" cy="33" rx="8" ry="10" fill="none" stroke="#e5c98e" stroke-width="6"/><g><circle cx="43" cy="56" r="6" fill="#fff"/><circle cx="59" cy="56" r="6" fill="#fff"/></g>${oejne(44, 58, 57, 3)}<path d="M46 72q5 4 10 0" stroke="#fff3dc" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  bolette: `<path d="M92 98q22 2 20-18" stroke="#c98f7a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 106q-2-36 26-36t28 36z" fill="#8a6248"/><circle cx="30" cy="34" r="17" fill="#8a6248"/><circle cx="90" cy="34" r="17" fill="#8a6248"/><circle cx="30" cy="34" r="10" fill="#e6b09c"/><circle cx="90" cy="34" r="10" fill="#e6b09c"/><path d="M30 52q4-24 30-24t30 24q-4 28-30 30-26-2-30-30z" fill="#a1765a"/><path d="M40 32q0-16 20-16t20 16q-20 6-40 0z" fill="#d9a13b"/><path d="M34 34q26 8 52 0" stroke="#a87418" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="60" cy="69" r="5" fill="#2a1c1a"/><path d="M54 78q6 5 12 0" stroke="#2a1c1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M38 82l42 22" stroke="#7a1a2c" stroke-width="5"/><rect x="64" y="86" width="34" height="24" rx="4" fill="#b01c2b"/><rect x="71" y="81" width="20" height="13" fill="#fff6e8"/><path d="M71 81l10 7 10-7" stroke="#b01c2b" stroke-width="2" fill="none"/>${oejne(48, 72, 54)}`,
  preben: `<path d="M18 104q30 14 46-6 8-14-6-18-12 0-10 10" stroke="#5aa9a0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M22 66q-2-40 40-42 40 2 42 36-2 34-38 34-10 0-20 6-20 2-24-34z" fill="#8fd0c6"/><path d="M30 52q8-18 28-19" stroke="#d8f2ec" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M34 84q30 14 62-4l2 10q-32 18-64 4z" fill="#8e1230"/><path d="M88 86l8 26 12-3-9-26z" fill="#b01c2b"/><path d="M44 26q2-18 20-18t20 18zM34 28q30-8 62-1" fill="#2f4a6d" stroke="#2f4a6d" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="66" r="6" fill="#f2a994"/><circle cx="90" cy="66" r="6" fill="#f2a994"/>${oejne(52, 78, 54)}<circle cx="65" cy="69" r="5.500" fill="#2a1c1a"/>`,
  bent: `<path d="M44 100v10h-10M76 100v10h10" stroke="#4a2f20" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M28 104q-2-42 32-42t32 42z" fill="#5f7d86"/><path d="M42 104V76h36v28z" fill="#f2e2c4"/><path d="M52 88h16v10H52z" fill="none" stroke="#b28a55" stroke-width="2.500"/><circle cx="60" cy="50" r="22" fill="#f0c9a8"/><path d="M36 44Q40 4 92 6q-14 10-8 38-24-9-48 0z" fill="#c8202f"/><circle cx="93" cy="7" r="7" fill="#fff6e8"/><path d="M37 56q2 34 23 34t23-34q-10 9-16 5-7-4-14 0-6 4-16-5z" fill="#fff"/><circle cx="60" cy="56" r="5" fill="#e59c7c"/>${oejne(51, 69, 49, 3.6)}<path d="M54 69q6 5 12 0" stroke="#2a1c1a" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  kirsten: `<path d="M86 34V10M86 12l18 6-18 7z" stroke="#4a2f20" stroke-width="3" fill="#ffd23f"/><path d="M34 34h46v34H34z" fill="#fff6e8"/><path d="M28 30h58v7H28z" fill="#2f4a6d"/><path d="M18 40q-8-2-10 8 2 8 10 6l14-4v-6z" fill="#d9a13b"/><circle cx="47" cy="52" r="8" fill="#bfe0ea"/><circle cx="68" cy="52" r="8" fill="#bfe0ea"/>${oejne(48, 67, 53, 4)}<path d="M4 66h112q-4 32-22 38H30Q12 98 4 66z" fill="#c8202f"/><path d="M4 66h112l-1.500 8H5.500z" fill="#fff6e8"/>${mund(60, 82, 11)}<path d="M0 102q10-7 20 0t20 0 20 0 20 0 20 0 20 0v12H0z" fill="#2b7a93"/>`,
};
const figur = (id, cls = '') =>
  `<svg class="figur ${cls}" viewBox="0 0 120 120" aria-hidden="true">${TEGN[id]}</svg>`;
const paaOeen = id => {
  const f = FIG[id];
  return `<svg x="${f.x}" y="${f.y}" width="${f.b}" height="${f.b}" viewBox="0 0 120 120">${TEGN[id]}</svg>`;
};

// Øen, tegnet i 1200 x 640
const oeland = nat => `<rect width="1200" height="640" fill="${nat ? '#23264f' : '#a9dcec'}"/>${
  nat
    ? `<g fill="#fff">${[
        [90, 70],
        [310, 40],
        [480, 130],
        [760, 60],
        [900, 150],
        [1100, 90],
        [660, 190],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`)
        .join('')}</g><circle cx="1050" cy="110" r="46" fill="#f6ecc9"/>`
    : '<circle cx="1050" cy="110" r="54" fill="#ffd23f"/>'
}
<path d="M0 330q300-24 1200-8v318H0z" fill="${nat ? '#1b3a5c' : '#3f9fb8'}"/><path d="M330 430q20-130 210-150 130-60 300-20 190 10 372 90v290H270q-10-110 60-210z" fill="${nat ? '#2c5046' : '#8cbf56'}"/><path d="M730 330q120-90 300-40 120 20 170 80v110q-240-70-470-150z" fill="${nat ? '#244438' : '#a5cf6b'}"/>
<path d="M340 640q-10-90 90-120 200-40 430 0 130 40 160 120z" fill="${nat ? '#4b3a30' : '#a9764a'}"/>${[0, 1, 2, 3].map(i => `<path d="M${400 + i * 10} ${560 + i * 22}q220-${40 - i * 4} ${500 - i * 20} 0" stroke="${nat ? '#3a2c25' : '#8d5e38'}" stroke-width="8" fill="none"/>`).join('')}
<path d="M0 560q40-60 130-54t130 60v74H0z" fill="${nat ? '#6b6250' : '#f1dda4'}"/>
<path d="M985 300l100-66 100 66v24H985z" fill="${nat ? '#3a1218' : '#7a1a2c'}"/><path d="M1000 312h170v130h-170z" fill="${nat ? '#5c1a22' : '#b83238'}"/><path d="M1056 350h58v92h-58z" fill="${nat ? '#2e0d12' : '#6f1520'}"/><path d="M1056 350l58 92M1114 350l-58 92" stroke="#fff6e8" stroke-width="4" opacity="${nat ? 0.3 : 1}"/><path d="M1068 272h34v24h-34z" fill="${nat ? '#ffd23f' : '#fff6e8'}"/>
<path d="M360 300h110v110H360z" fill="${nat ? '#5e4a34' : '#f2d9a6'}"/><path d="M345 306l70-58 70 58z" fill="${nat ? '#2f4a6d' : '#2f6f8f'}"/><path d="M470 370q60 0 60 50t60 50 60-46" stroke="${nat ? '#8a6424' : '#d9a13b'}" stroke-width="17" fill="none"/><path d="M470 364q58 0 62 40" stroke="#f3cf7e" stroke-width="4" fill="none" opacity="${nat ? 0.3 : 1}"/>
<path d="M250 470h130v14H250zM270 480v70M350 480v60" stroke="${nat ? '#3b2a20' : '#6b4a2b'}" stroke-width="12" fill="${nat ? '#3b2a20' : '#6b4a2b'}"/>
<g fill="${nat ? '#c9c2b2' : '#fff3dc'}">${[
  [770, 330],
  [825, 300],
  [1000, 268],
]
  .map(
    ([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="24" ry="17"/><circle cx="${x - 22}" cy="${y - 6}" r="9" fill="#4a3a3a"/>`
  )
  .join('')}</g>
<path d="M0 600q50-22 100 0t100 0 100 0v40H0z" fill="${nat ? '#1b3a5c' : '#3f9fb8'}"/>`;

const pjSover = () => sendeminut() >= 1200 || !!ui('pjnat');
const pjVarsel = () =>
  S.forsideBanner
    ? `${banner()}<p class="hstryg">Spørg en voksen, hvad I skal gøre. De voksne ved besked.</p>`
    : '';
SIDE.pjat = () => {
  const valgtF = FIG[ui('pjfig')],
    set_ = ui('pjset', {}),
    antal = Object.keys(set_).length;
  if (pjSover())
    return `<div class="pj nat"><header>${kmark('pjat')}<h1>Øen sover</h1></header>${pjVarsel()}<div class="pjverden rul"><svg viewBox="0 0 1200 640" role="img" aria-label="Øen Pjat om natten">${oeland(true)}<g class="sovende">${BO.figurer.map(f => paaOeen(f.id)).join('')}</g></svg></div><p>Pjat er gået i seng kl. 20. Kom igen i morgen. Du skal også sove.</p>${pjVoksen()}</div>`;
  if (valgtF) return pjFigur(valgtF);
  return `<div class="pj"><header>${kmark('pjat')}<h1>Øen Pjat</h1></header>${pjVarsel()}<p class="pjhjaelp">${antal === 8 ? 'Du har hilst på alle. Nu er det tid til at lege ude.' : 'Tryk på en, du vil hilse på.'}</p>
  <div class="pjverden rul"><svg viewBox="0 0 1200 640" role="group" aria-label="Øen Pjat med otte figurer">${oeland(false)}${[
    'pjat',
    'preben',
    'nul',
    'bolette',
    'bent',
    'knold',
    'sjask',
    'kirsten',
  ]
    .map(id => {
      const f = FIG[id];
      return `<g class="pjf" data-do="pjbesoeg" data-id="${id}" role="button" tabindex="0" aria-label="${esc(f.navn)}, ${esc(f.kort)}"><rect x="${f.x}" y="${f.y}" width="${f.b}" height="${f.b}" fill="transparent"/>${paaOeen(id)}${set_[id] ? `<path class="hilst" transform="translate(${f.x + f.b * 0.78} ${f.y}) scale(.3)" d="${DE.maerker.pjat.form}"/>` : ''}</g>`;
    })
    .join('')}</svg></div>
  <h2>Se noget</h2><div class="pjse">${['pjatoe', 'bent', 'kutter', 'taelmed', 'monsterskole'].map(id => vis('program', `${scene(PROG[id].scene)}<b>${esc(PROG[id].titel)}</b>`, { id })).join('')}</div>
  <div class="pjstor">${kmark('halvstor')}<div><b>Er du over otte?</b><p>Så er der nyheder, spørgsmål og svar på Halvstor.</p></div>${vis('halvstor', 'Gå til Halvstor')}</div>${pjVoksen()}</div>`;
};
const pjVoksen = () =>
  `<details class="pjvoksen"${ui('pjvoksen') ? ' open' : ''}><summary data-do="pjvoksen">Til de voksne</summary><p>Der er intet login, ingen reklamer og ingen anbefalinger, som følger barnet. Det, der vælges, bliver i browseren og kan slettes med "Begynd forfra". Øen lukker kl. 20, når kanalen gør. Når barnet har hilst på alle, foreslår øen en pause.</p></details>`;
GOER.pjvoksen = () => {
  S.ui.pjvoksen = !S.ui.pjvoksen;
};
GOER.pjbesoeg = d => {
  S.ui.pjfig = d.id;
  S.ui.pjset = { ...S.ui.pjset, [d.id]: 1 };
  S.ui.pjsnak = 0;
  markér('pjat');
};
GOER.pjhjem = () => {
  S.ui.pjfig = '';
};
GOER.pjsnak = () => {
  S.ui.pjsnak = (S.ui.pjsnak + 1) % 3;
};
GOER.pj = d => {
  S.ui['pj-' + d.k] = d.v;
  if (d.lyd) toner(d.lyd.split(',').map(x => [+x, 0.45]));
};
const pv = (k, std) => ui('pj-' + k, std),
  pjk = (k, v, t, cls = '', x = {}) =>
    `<button type="button" class="${cls}" data-do="pj" data-k="${k}" data-v="${v}"${attr({ 'aria-pressed': cls.includes('val') ? String(String(pv(k)) === String(v)) : undefined, ...x })}>${t}</button>`;
const pjFigur = f =>
  `<div class="pj inde" style="--pf:${f.farve}">${pjVarsel()}<button type="button" class="pjhjem" data-do="pjhjem">Tilbage til øen</button><div class="pjmoed"><button type="button" class="pjdig" data-do="pjsnak" aria-label="${esc(f.navn)} siger noget nyt">${figur(f.id)}</button><div><h1>${esc(f.navn)}</h1><p class="pjsnak" aria-live="polite">${esc(f.siger[ui('pjsnak', 0) % 3])}</p></div></div><section class="pjleg"><h2>${esc(f.leg)}</h2>${LEG[f.id]()}</section></div>`;
const LEG = {
  pjat() {
    const n = pv('form', ''),
      x = BO.former[n];
    return `<svg class="pjsky" viewBox="0 0 120 120" aria-hidden="true">${x ? `<path d="${x[2]}" fill="#fff"/>${oejne(58, 74, 58, 3.4)}` : TEGN.pjat}</svg><p class="pjsvar">${x ? `Pjat ville være ${x[0]}. Det blev ${x[1]}.` : 'Hvad skal Pjat ligne?'}</p><div class="pjknap">${BO.former
      .map((y, i) =>
        pjk(
          'form',
          i,
          y[0].replace(/^e[nt] /, m => m[0].toUpperCase() + m.slice(1)),
          'val'
        )
      )
      .join('')}</div>`;
  },
  knold() {
    const o = pv('oje', 0),
      m = pv('mund', 0),
      h = pv('hat', 0);
    return `<svg class="pjkart" viewBox="0 0 160 130" aria-hidden="true"><path d="M28 78Q20 36 62 28q60-10 74 32 6 48-40 58-62 6-68-40z" fill="#cf9d57"/><path d="M38 62q6-22 28-26" stroke="#e8c48a" stroke-width="6" stroke-linecap="round" fill="none"/>${[oejne(66, 100, 66, 6), '<path d="M58 68q8-10 16 0M92 68q8-10 16 0" stroke="#2a1c1a" stroke-width="5" fill="none" stroke-linecap="round"/>', '<circle cx="66" cy="66" r="13" fill="#fff"/><circle cx="100" cy="66" r="13" fill="#fff"/>' + oejne(69, 97, 67, 6)][o]}${[mund(83, 88, 14), '<ellipse cx="83" cy="94" rx="9" ry="11" fill="#6f1520"/>', '<path d="M66 94h34" stroke="#2a1c1a" stroke-width="5" stroke-linecap="round"/>'][m]}${['', '<path d="M52 32q4-28 32-28t32 28q-32-10-64 0z" fill="#c8202f"/><path d="M46 34q36-12 76 0" stroke="#fff6e8" stroke-width="7" fill="none" stroke-linecap="round"/>', '<path d="M62 32V6l12 12L84 2l10 16 12-12v26q-22-6-44 0z" fill="#ffd23f"/>'][h]}</svg><div class="pjknap">${[
      'Øjne',
      'Mund',
      'Hat',
    ]
      .map((n, i) => {
        const k = ['oje', 'mund', 'hat'][i];
        return pjk(k, (+pv(k, 0) + 1) % 3, 'Skift ' + n.toLowerCase());
      })
      .join('')}</div><p class="pjsvar">Flot! Hvor længe kan I to sidde helt stille?</p>`;
  },
  sjask() {
    const v = +pv('vand', 30);
    return `<svg class="pjflod" viewBox="0 0 400 220" aria-hidden="true"><rect width="400" height="220" fill="#d5eef5"/><path d="M0 190q200-40 400 0v30H0z" fill="#f1dda4"/><g transform="translate(0 ${-Math.max(0, v - 30) * 1.1})"><path d="M230 120h90v52h-90z" fill="#fff6e8"/><path d="M220 122l55-36 55 36z" fill="#b83238"/><path d="M264 140h22v32h-22z" fill="#2f4a6d"/></g><path d="M240 ${172 - Math.max(0, v - 30) * 1.1}V200M310 ${172 - Math.max(0, v - 30) * 1.1}V200" stroke="#6b4a2b" stroke-width="7"/><svg x="70" y="${v > 45 ? 118 - v : 104}" width="90" height="90" viewBox="0 0 120 120">${TEGN.sjask}</svg><path d="M0 ${206 - v * 1.35}q25-9 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V220H0z" fill="#3f9fb8" opacity=".78"/></svg><label for="pjvand">Hvor højt er vandet?<input id="pjvand" type="range" min="0" max="90" value="${v}" data-felt="ui" data-k="pj-vand"></label><p class="pjsvar">${v < 25 ? 'Lavvande. Nu kan man gå på havbunden.' : v < 55 ? 'Vandet kommer. Sjask kalder til møde.' : 'Højvande! Huset er kravlet op på sine lange ben.'}</p>`;
  },
  nul() {
    const n = +pv('antal', 4),
      g = pv('gaet', '');
    return `<div class="pjfaar">${Array.from({ length: n - 1 }, () => `<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M20 36v10M38 36v10" stroke="#4a3a3a" stroke-width="5"/><ellipse cx="30" cy="25" rx="22" ry="15" fill="#fff3dc"/><circle cx="10" cy="18" r="8" fill="#6a5550"/><circle cx="8" cy="17" r="1.800" fill="#fff"/></svg>`).join('')}${figur('nul')}</div><p class="pjsvar" aria-live="polite">${g === '' ? 'Hvor mange får er der?' : +g === n ? `Ja, ${n}! Du huskede Nul.` : +g === n - 1 ? 'Næsten. Du glemte nogen. Kan du se krøllen?' : 'Prøv at pege på dem, mens du tæller.'}</p><div class="pjknap">${[n - 1, n, n + 1].map(x => pjk('gaet', x, x, 'tal')).join('')}${+g === n ? '<button type="button" data-do="pjflere">Flere får</button>' : ''}</div>`;
  },
  bolette() {
    const n = pv('brev', ''),
      b = BO.breve[n];
    return b
      ? `<div class="pjbrev"><b>Svar fra ${esc(b[0].slice(4))}</b><p>${esc(b[1])}</p></div><div class="pjknap">${pjk('brev', '', 'Send et til')}</div>`
      : `<p class="pjsvar">Hvem skal have en tegning?</p><div class="pjknap">${BO.breve.map((x, i) => pjk('brev', i, `${figur(x[0].slice(4).toLowerCase())}${x[0]}`, 'medfig', { 'data-lyd': '330,440,660,880' })).join('')}</div>`;
  },
  preben() {
    const n = +pv('hatpaa', 0),
      l = ['knold', 'nul', 'bolette', 'sjask'];
    return `<div class="pjhat">${l.map((id, i) => `<div>${i === n ? '<svg viewBox="0 0 80 36" aria-hidden="true"><path d="M20 26Q22 2 40 2t20 24z" fill="#2f4a6d"/><path d="M6 28q34-8 68 0" stroke="#2f4a6d" stroke-width="8" stroke-linecap="round" fill="none"/></svg>' : '<i></i>'}${figur(id)}</div>`).join('')}</div><p class="pjsvar" aria-live="polite">Hatten er hos ${FIG[l[n]].navn}. Undskyld, siger Preben.</p><div class="pjknap">${pjk('hatpaa', (n + 1) % 4, 'Pust!', '', { 'data-lyd': '220,196,175' })}</div>`;
  },
  bent() {
    const n = pv('job', ''),
      j = BO.job[n];
    return `<p class="pjsvar" aria-live="polite">${j ? esc(j[1]) : 'Hvilket job skal Bent prøve i dag?'}</p>${j ? '<p class="pjfyret">Bent blev fyret meget venligt. Der var kage.</p>' : ''}<div class="pjknap">${BO.job.map((x, i) => pjk('job', i, x[0], 'val')).join('')}</div>`;
  },
  kirsten() {
    return `<p class="pjsvar">Tryk på hornene. Kan du spille godnat for havnen?</p><div class="pjhorn">${[
      [262, '#8e1230', 'Dyb'],
      [330, '#0c6f7c', 'Mellem'],
      [392, '#b3500a', 'Lys'],
      [523, '#5a3a66', 'Meget lys'],
    ]
      .map(
        ([hz, c, n]) =>
          `<button type="button" data-do="pjhorn" data-hz="${hz}" style="background:${c}" aria-label="${n} tone"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="${DE.maerker.et.form}"/></svg></button>`
      )
      .join('')}</div>`;
  },
};
GOER.pjhorn = d => toner([[+d.hz, 0.7]], 'sawtooth');
GOER.pjflere = () => {
  S.ui['pj-antal'] = ((+pv('antal', 4) - 1) % 6) + 3;
  S.ui['pj-gaet'] = '';
};

// --- Halvstor -----------------------------------------------------------------------------
SIDE.halvstor = () => {
  const x = paaSkaerm('pjat'),
    live = x.p.id === 'kvartoverseks' && x.tilstand === 'normal',
    o = webOd().find(y => y.prog === 'kvartoverseks'),
    l = boernenyt(),
    h = l.find(n => n.historie === ui('hsid')),
    sv = ui('hssp', ''),
    sa = ui('hssa', {});
  return `<div class="hs"><header>${kmark('halvstor')}<div><h1>Halvstor</h1><p>Nyheder til dig mellem 8 og 12</p></div></header>${S.forsideBanner ? `${banner()}<p class="hstryg">Er du i det område, så gør som de voksne siger. Er du et andet sted, er der ikke fare hos dig.</p>` : ''}
  <div class="hstop"><div>${afsp('Kvart over Seks', live ? 'Direkte nu' : o ? 'Dagens udsendelse' : sendeminut() < 1095 ? 'I aften kl. 18.15' : 'I morgen kl. 18.15', 'boernenyt', 'prog:kvartoverseks')}</div><div class="hsord"><span>Dagens ord</span><b>${BO.ord.ord}</b><p>${esc(BO.ord.betyder)}</p><p><em>${esc(BO.ord.eksempel)}</em></p></div></div>
  <h2>Det sker</h2><div class="hsnyt">${l
    .map(n => {
      const aa = h === n;
      return `<article class="${aa ? 'aaben' : ''}"><button type="button" data-do="hsaaben" data-id="${n.historie}" aria-expanded="${aa}">${scene(n.scene || hscene(historie(n.historie)))}<b>${esc(n.titel)}</b></button>${aa ? `<h3>Hvad sker der?</h3><p>${esc(n.hvad)}</p><h3>Hvorfor?</h3><p>${esc(n.hvorfor)}</p><h3>Hvad betyder det for mig?</h3><p>${esc(n.dig)}</p>` : `<p>${esc(n.hvad.split('. ')[0].replace(/\.$/, ''))}.</p>`}${foraeldet_(n) ? '<p class="note">Redaktionen er ved at rette en oplysning her.</p>' : ''}</article>`;
    })
    .join('')}</div>
  <div class="hsto"><section><h2>Er det sandt?</h2>${BO.sandt.map(([t, s, f], i) => `<div class="hssandt"><b>${esc(t)}</b>${sa[i] === undefined ? `<div><button type="button" data-do="hssandt" data-i="${i}" data-v="1">Sandt</button><button type="button" data-do="hssandt" data-i="${i}" data-v="0">Falsk</button></div>` : `<p>${(sa[i] === '1') === s ? 'Rigtigt.' : 'Ikke helt.'} ${esc(f)}</p>`}</div>`).join('')}</section>
  <section><h2>Spørg redaktionen</h2>${BO.spoerg.map(([q, a], i) => `<div class="hsspoerg"><button type="button" data-do="aaben" data-k="hssp" data-v="${sv === String(i) ? '' : i}" aria-expanded="${sv === String(i)}">${esc(q)}</button>${sv === String(i) ? `<p>${esc(a)}</p>` : ''}</div>`).join('')}</section></div>
  <p class="hstryg"><b>Bliver du ked af en nyhed?</b> Det gør voksne også. Sluk, og tal med en, du er tryg ved. De fleste ting i nyhederne sker sjældent. Det er derfor, de er nyheder.</p>${vis('pjat', 'Til øen Pjat', {}, 'w-kat')}</div>`;
};
const foraeldet_ = n => n.kerne && foraeldet(n.historie, 'boern');
GOER.hsaaben = d => {
  S.ui.hsid = S.ui.hsid === d.id ? '' : d.id;
  markér('halvstor');
};
GOER.hssandt = d => {
  S.ui.hssa = { ...S.ui.hssa, [d.i]: d.v };
};
registrerScene(
  'pjatoe',
  oeland(false).replace(
    /^/,
    '<svg width="160" height="90" viewBox="0 40 1200 600" preserveAspectRatio="xMidYMid slice">'
  ) +
    ['pjat', 'knold', 'nul', 'kirsten', 'bent'].map(paaOeen).join('') +
    '</svg>'
);
registrerScene(
  'boernenyt',
  `<rect width="160" height="90" fill="#3d2a78"/><path d="M16 74A34 34 0 0 1 84 74z" fill="#6d55b8"/><path d="M92 12h54v36H92z" fill="#fff6e8"/><path d="M92 44l14-16 10 9 12-16 18 23z" fill="#e0761a"/>${fig(50, 62, '#0c8a80')}${fig(84, 62, '#c8202f')}<path d="M24 68h112l-8 22H32z" fill="#fff6e8"/><path d="M24 68h112l-2 5H26z" fill="#e0761a"/><path d="M72 78a8 8 0 0 1 16 0z" fill="#3d2a78"/>`
);

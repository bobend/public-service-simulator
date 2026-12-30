// Fælles byggeklodser og registre til skærmbilleder.
const VIEW = {},
  GOER = {},
  FELT = {},
  SIDE = {};
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const attr = o =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v === true ? '' : v)}"`)
    .join('');
const knap = (goer, tekst, data = {}, cls = '') =>
  `<button type="button" class="knap ${cls}" data-do="${goer}"${attr(Object.fromEntries(Object.entries(data).map(([k, v]) => [k === 'disabled' ? k : 'data-' + k, v])))}>${tekst}</button>`;
const maerke = (t, slags = '') => `<span class="maerke ${slags}">${esc(t)}</span>`;
const kr = n => n.toLocaleString('da-DK') + ' kr.';
const tal = n => n.toLocaleString('da-DK');
const valg = (id, liste, nu, data = {}) =>
  `<select id="${id}"${attr(data)}>${liste.map(([v, t, off]) => `<option value="${esc(v)}"${String(v) === String(nu) ? ' selected' : ''}${off ? ' disabled' : ''}>${esc(t)}</option>`).join('')}</select>`;
const faner = (navn, liste, nu) =>
  `<div class="faner" role="tablist">${liste.map(([v, t]) => `<button type="button" role="tab" aria-selected="${v === nu}" data-do="fane" data-navn="${navn}" data-v="${v}">${esc(t)}</button>`).join('')}</div>`;
const soejle = (label, v, max, tekst, cls = '') =>
  `<div class="soejle ${cls}"><span>${esc(label)}</span><i><b style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></b></i><strong>${esc(tekst)}</strong></div>`;
const tom = t => `<p class="tom">${esc(t)}</p>`;
const tidSiden = t => {
  const m = S.t - t;
  return m < 1
    ? 'nu'
    : m < 60
      ? m + ' min. siden'
      : m < 1440
        ? Math.floor(m / 60) + ' t. siden'
        : Math.floor(m / 1440) + ' d. siden';
};
const ui = (k, std) => S.ui[k] ?? std;

// Skærmmotiver. Flade tegninger i 160x90, så hver udsendelse kan kendes på afstand.
const fig = (x, y, c, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-21" r="7" fill="#f0c9a8"/><path d="M-13 8Q-13-12 0-12T13 8z" fill="${c}"/></g>`;
const SCENER = {
  studie: `<rect width="160" height="90" fill="#8c1a2b"/><path d="M0 0h70L20 90H0z" fill="#a52a3b"/><rect x="92" y="14" width="52" height="32" rx="2" fill="#f7d9dc"/><path d="M96 40l12-12 9 7 11-15 12 20z" fill="#c8202f"/>${fig(58, 60, '#24303f')}<path d="M18 66h124l-10 24H28z" fill="#f3e6e6"/><path d="M18 66h124l-2 5H20z" fill="#fff"/>`,
  kort: `<rect width="160" height="90" fill="#9fc6d6"/><path d="M52 12q16-8 14 8l8 14-6 14 4 18-16 8-8-20 2-18z" fill="#f6efe2"/><path d="M82 50l12-4 6 10-10 8z" fill="#f6efe2"/><path d="M106 42l16-2 6 16-14 14-10-10z" fill="#f6efe2"/><path d="M128 20l20-6v50l-14 8-6-22z" fill="#f2d7cf"/><circle cx="20" cy="44" r="6" fill="#f6efe2"/><g fill="#c8202f"><circle cx="60" cy="22" r="3"/><circle cx="58" cy="44" r="3"/><circle cx="62" cy="64" r="3"/><circle cx="91" cy="56" r="3"/><circle cx="116" cy="54" r="3"/><circle cx="138" cy="44" r="3"/><circle cx="20" cy="44" r="3"/></g>`,
  debat: `<rect width="160" height="90" fill="#2c4260"/><circle cx="80" cy="36" r="34" fill="#3a557a"/>${fig(46, 62, '#e0761a')}${fig(114, 62, '#0c8a80')}<ellipse cx="80" cy="76" rx="56" ry="11" fill="#e8ddcb"/>`,
  vejr: `<rect width="160" height="90" fill="#79b6d9"/><circle cx="116" cy="28" r="15" fill="#ffd23f"/><path d="M84 48a12 12 0 0 1 4-23 17 17 0 0 1 32 2 11 11 0 0 1 4 21z" fill="#fff"/><path d="M0 70h160v20H0z" fill="#7a5a3c"/>${[18, 42, 66, 90, 114, 138].map((x, i) => `<g transform="translate(${x} 74)"><circle cy="-12" r="6" fill="#f0c9a8"/><path d="M-9 8Q-9-6 0-6T9 8z" fill="${['#d99a00', '#2f4a6d', '#0c6f7c', '#c8202f', '#5a3a66', '#24303f'][i]}"/></g>`).join('')}<path d="M0 80h160v10H0z" fill="#5d432b"/>`,
  kartoffel: `<rect width="160" height="90" fill="#e8c26a"/><path d="M0 64h160v26H0z" fill="#c9983d"/><ellipse cx="82" cy="72" rx="44" ry="6" fill="#a87a28"/><path d="M42 50q-2-26 28-28 40-4 48 20 6 26-30 29-44 2-46-21z" fill="#b98a4e"/><path d="M50 42q6-15 26-15" stroke="#dcb47c" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#8b6231"><circle cx="66" cy="50" r="2"/><circle cx="90" cy="40" r="2.4"/><circle cx="98" cy="58" r="2"/><circle cx="78" cy="62" r="1.6"/></g>`,
  faerge: `<rect width="160" height="90" fill="#bfe0ea"/><path d="M0 60h160v30H0z" fill="#2b7a93"/><path d="M26 48h112l-10 18H38z" fill="#c8202f"/><path d="M44 34h72v14H44z" fill="#fff"/><path d="M58 24h34v10H58z" fill="#fff"/><path d="M98 18h9v16h-9z" fill="#24303f"/><g fill="#2b7a93">${[50, 62, 74, 86, 98].map(x => `<rect x="${x}" y="38" width="7" height="5"/>`).join('')}</g><path d="M0 68q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0v4H0z" fill="#4a9bb3"/>`,
  stol: `<rect width="160" height="90" fill="#d8b7a0"/><path d="M0 70h160v20H0z" fill="#8a5a3f"/><path d="M58 20q22-10 44 0l4 34H54z" fill="#35685f"/><path d="M46 44h14v28H46zM100 44h14v28h-14z" fill="#28524b"/><path d="M58 54h44v14H58z" fill="#478276"/><path d="M50 72h5v9h-5zM105 72h5v9h-5z" fill="#4a2f20"/><path d="M118 20l18 6-3 8-18-6z" fill="#ffd23f"/>`,
  have: `<rect width="160" height="90" fill="#cfe7ee"/><path d="M0 56q50-14 160 0v34H0z" fill="#6f9c45"/><path d="M58 36h46v34H58z" fill="#a4492f"/><path d="M52 38l29-20 29 20z" fill="#4a2f20"/><path d="M74 48h14v22H74z" fill="#f3e6d2"/><g fill="#4f7a2c"><circle cx="26" cy="50" r="13"/><circle cx="134" cy="48" r="16"/></g><path d="M24 58h4v14h-4zM132 58h4v14h-4z" fill="#4a2f20"/>`,
  skib: `<rect width="160" height="90" fill="#f0c7a2"/><circle cx="122" cy="44" r="13" fill="#e0761a"/><path d="M0 58h160v32H0z" fill="#345a70"/><path d="M36 54h72l-12 16H48z" fill="#5a2f22"/><path d="M70 10h3v44h-3z" fill="#3b2117"/><path d="M75 14q26 14 24 36H75z" fill="#fff5e6"/><path d="M67 18q-22 12-22 32h22z" fill="#f6ddc0"/><path d="M0 70q10-4 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0v3H0z" fill="#5583a0"/>`,
  nat: `<rect width="160" height="90" fill="#1c2b3f"/><circle cx="124" cy="22" r="10" fill="#f1ead6"/><path d="M0 60h160v30H0z" fill="#101a28"/><path d="M20 30h30v34H20zM58 40h24v24H58zM90 34h18v30H90z" fill="#2f4460"/><path d="M26 38h6v6h-6zM64 48h5v5h-5z" fill="#ffd23f"/><path d="M130 34l-12 56h26z" fill="#ffd23f" opacity=".25"/><path d="M129 34h3v32h-3z" fill="#0a111b"/><path d="M122 72q0-14 8-14t8 14v14h-16z" fill="#0a111b"/><circle cx="130" cy="54" r="5" fill="#0a111b"/>`,
  fjeld: `<rect width="160" height="90" fill="#b9d3e0"/><path d="M-10 90L48 16l46 74z" fill="#6d8496"/><path d="M50 90l56-60 64 60z" fill="#4d6375"/><path d="M48 16l12 20-10-3-8 6-8-3zM106 30l12 13-10-2-7 5-9-3z" fill="#fff"/><path d="M0 80h160v10H0z" fill="#e9f1f5"/>`,
  is: `<rect width="160" height="90" fill="#c5dbe6"/><path d="M0 40h160v50H0z" fill="#4d8aa6"/><path d="M8 58l34-6 10 9-24 7zM66 70l38-6 14 8-34 8zM112 50l30-4 10 8-26 5z" fill="#eef7fa"/><path d="M0 40q40-9 80-3t80 0v5H0z" fill="#e9eef0"/>${fig(30, 40, '#d9a200', 0.55)}${fig(44, 40, '#2f4a6d', 0.55)}${fig(58, 40, '#d9a200', 0.55)}`,
  nisse: `<rect width="160" height="90" fill="#5d3b2a"/><path d="M0 72h160v18H0z" fill="#3f261a"/><path d="M60 72q0-26 20-26t20 26z" fill="#7d8b8f"/><circle cx="80" cy="42" r="11" fill="#f0c9a8"/><path d="M66 38q6-30 34-32-12 10-6 32z" fill="#c8202f"/><path d="M69 44q11 26 22 0-11 6-22 0z" fill="#fff"/><path d="M112 64h28q-2 14-14 14t-14-14z" fill="#e8ddcb"/><path d="M113 64q13-7 26 0z" fill="#fff"/><rect x="123" y="58" width="7" height="4" fill="#ffd23f"/>`,
  mose: `<rect width="160" height="90" fill="#a9b89b"/><path d="M0 46q60-14 160 2v42H0z" fill="#64784f"/><path d="M20 66q60-14 118 4-46 16-118-4z" fill="#2e3f3b"/><path d="M0 50h160v7H0z" fill="#e8eee2" opacity=".6"/><g stroke="#43532f" stroke-width="2"><path d="M22 66V34M30 68V40M130 70V38M138 70V44"/></g><g fill="#6b4226"><rect x="20" y="28" width="4" height="12" rx="2"/><rect x="128" y="32" width="4" height="12" rx="2"/></g><circle cx="72" cy="66" r="2.4" fill="#ffd23f"/><circle cx="82" cy="66" r="2.4" fill="#ffd23f"/>`,
  orkester: `<rect width="160" height="90" fill="#4a2a1f"/><path d="M0 90Q80 30 160 90z" fill="#7a4a33"/><path d="M40 0h10v46H40zM110 0h10v46h-10z" fill="#6a3f2c"/>${[
    [34, 74],
    [56, 66],
    [80, 63],
    [104, 66],
    [126, 74],
  ]
    .map(([x, y]) => fig(x, y, '#17110f', 0.7))
    .join(
      ''
    )}<path d="M80 90V74" stroke="#fff" stroke-width="2"/>${fig(80, 88, '#c8202f', 0.6)}<path d="M88 74l12-10" stroke="#fff" stroke-width="1.6"/>`,
  arkiv: `<rect width="160" height="90" fill="#c9c2b2"/>${[10, 36, 62].map(y => `<path d="M8 ${y + 20}h144v3H8z" fill="#7c725e"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${12 + i * 11.6}" y="${y + (i % 3)}" width="9" height="${20 - (i % 3)}" fill="${['#2f4a6d', '#8e1230', '#5b6b5a', '#a97a2a'][(i + y) % 4]}"/>`).join('')}`).join('')}<rect x="70" y="36" width="9" height="20" fill="#ffd23f"/>`,
  faar: `<rect width="160" height="90" fill="#bfe3f0"/><path d="M0 58q80-16 160 0v32H0z" fill="#7bb04b"/>${[36, 80, 124].map(x => `<g transform="translate(${x} 58)"><path d="M-8 8v10M8 8v10" stroke="#2b2b2b" stroke-width="3"/><ellipse rx="17" ry="12" fill="#fff"/><circle cx="-15" cy="-5" r="6" fill="#2b2b2b"/></g>`).join('')}`,
  soevn: `<rect width="160" height="90" fill="#2c2f5c"/><g fill="#fff"><circle cx="24" cy="18" r="1.4"/><circle cx="50" cy="34" r="1"/><circle cx="132" cy="16" r="1.4"/><circle cx="146" cy="40" r="1"/></g><path d="M48 66a16 16 0 0 1 4-31 24 24 0 0 1 46 1 15 15 0 0 1 8 30z" fill="#dfe3f7"/><path d="M64 50q5 4 10 0M84 50q5 4 10 0" stroke="#2c2f5c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M116 28h10l-10 11h10M130 14h7l-7 8h7" stroke="#ffd23f" stroke-width="2.4" fill="none"/>`,
  mik: `<rect width="160" height="90" fill="var(--kf,#0c6f7c)"/><circle cx="80" cy="42" r="38" fill="#fff" opacity=".12"/><rect x="68" y="14" width="24" height="40" rx="12" fill="#f3e6e6"/><path d="M68 28h24M68 35h24" stroke="#b9a5a8" stroke-width="2"/><path d="M60 40q0 24 20 24t20-24M80 64v14M66 78h28" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  boelge: `<rect width="160" height="90" fill="#d5e3e6"/><path d="M0 34q20-12 40 0t40 0 40 0 40 0v56H0z" fill="#5b93a5"/><path d="M0 52q20-12 40 0t40 0 40 0 40 0v38H0z" fill="#33687c"/><path d="M0 70q20-12 40 0t40 0 40 0 40 0v20H0z" fill="#1f4658"/><path d="M116 10h6l5 34h-16z" fill="#c8202f"/><path d="M114 24h10l1 7h-12z" fill="#fff"/>`,
  sport: `<rect width="160" height="90" fill="#2f6f8f"/><path d="M0 50h160v40H0z" fill="#d98a3d"/><path d="M20 90q0-32 60-32t60 32" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M112 18h34v36h-34z" fill="none" stroke="#fff" stroke-width="4"/><path d="M116 22h26v30h-26z" fill="#24586f"/><circle cx="96" cy="26" r="6" fill="#ffd23f"/><circle cx="60" cy="30" r="7" fill="#f0c9a8"/><path d="M52 38h15l3 20-8 1-3 18h-6l1-18-8 14-5-3z" fill="#c8202f"/><path d="M64 40l22-12 2 4-20 15z" fill="#f0c9a8"/>`,
  krocket: `<rect width="160" height="90" fill="#b9d8e6"/><path d="M0 44h160v46H0z" fill="#34758c"/><path d="M0 54q55-12 110 2l-18 34H0z" fill="#dfc28c"/><path d="M84 68q20-6 40 0t36 0v22H74z" fill="#5299b0"/><path d="M108 66V44q0-8 9-8t9 8v24" stroke="#fff" stroke-width="3" fill="none"/><path d="M113 36h8" stroke="#c8202f" stroke-width="3"/><path d="M48 64V48q0-6 7-6t7 6v16" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M30 22l12 36" stroke="#6b4226" stroke-width="3.2" stroke-linecap="round"/><rect x="33" y="55" width="18" height="8" rx="2" transform="rotate(-18 42 59)" fill="#8a5a3f"/><circle cx="68" cy="64" r="5" fill="#c8202f"/><circle cx="88" cy="60" r="4.5" fill="#ffd23f"/><circle cx="142" cy="58" r="5.5" fill="#5a656b"/><circle cx="140" cy="56" r="1.1" fill="#1d1013"/><circle cx="144" cy="56" r="1.1" fill="#1d1013"/>`,
  globus: `<rect width="160" height="90" fill="#1f3652"/><circle cx="80" cy="46" r="34" fill="#2e5a88"/><path d="M56 32q12-10 24-4t14 14-12 18-24-4zM94 24q14 4 16 18t-10 20q-6-10 2-20t-8-18z" fill="#dfe6d5" opacity=".9"/><ellipse cx="80" cy="46" rx="34" ry="12" stroke="#8ab4d8" stroke-width="1.2" fill="none" opacity=".6"/><ellipse cx="80" cy="46" rx="16" ry="34" stroke="#8ab4d8" stroke-width="1.2" fill="none" opacity=".6"/><g fill="#c8202f"><circle cx="76" cy="30" r="3.2"/><circle cx="60" cy="40" r="2.8"/><circle cx="102" cy="38" r="2.8"/><circle cx="86" cy="58" r="2.8"/></g><circle cx="76" cy="30" r="5.5" stroke="#ffd23f" stroke-width="1.4" fill="none"/>`,
  varsling: `<rect width="160" height="90" fill="#ffd23f"/><path d="M80 14l40 62H40z" fill="#1d1013"/><path d="M77 34h6v22h-6zM77 61h6v6h-6z" fill="#ffd23f"/>`,
};
const registrerScene = (navn, svg) => {
  SCENER[navn] = svg;
};
const scene = (navn, farve) =>
  `<svg class="scene" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"${farve ? ` style="--kf:${farve}"` : ''}>${SCENER[navn] || SCENER.studie}</svg>`;
const sceneFor = (x, k) =>
  scene(
    x.tilstand === 'varsling'
      ? 'varsling'
      : x.tilstand === 'reserve'
        ? 'kartoffel'
        : x.tilstand === 'hoejvande'
          ? 'boelge'
          : x.tilstand === 'noed'
            ? 'studie'
            : x.p.scene,
    k.farve
  );
const titelFor = x =>
  x.tilstand === 'varsling'
    ? 'Beredskabsmeddelelse'
    : x.tilstand === 'reserve'
      ? 'Pausekartoflen'
      : x.tilstand === 'hoejvande'
        ? 'Højvande, sendepause'
        : x.tilstand === 'noed'
          ? 'Fælles nødudsendelse'
          : x.p.titel;

// Kanalflise til skærmvæggen
function flise(k, cls = '') {
  const x = paaSkaerm(k.id),
    m = sendeminut(),
    pct = ((m - x.s) / (x.slut - x.s)) * 100;
  return `<button type="button" class="flise ${cls} ${x.tilstand}" data-do="vaelgKanal" data-id="${k.id}" aria-label="${esc(k.navn)}: ${esc(titelFor(x))}">${sceneFor(x, k.type === 'lokal' ? { farve: '#b8405c' } : k)}<span class="ftekst"><b>${esc(k.type === 'lokal' ? REG[k.region].kaelenavn : k.navn)}</b><em>${esc(titelFor(x))}</em></span>${x.tilstand === 'varsling' || x.tilstand === 'reserve' || k.type === 'lokal' ? '' : kmark(k.id, 'bug')}<i style="width:${pct}%"></i></button>`;
}

// --- Markdown -----------------------------------------------------------------------
const slug = s =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
const dokId = f => 'd-' + f.replace(/\.md$/, '').replaceAll('/', '-').toLowerCase();
const DOK = Object.fromEntries(Object.keys(D.docs).map(f => [dokId(f), f]));
const dokTitel = f => D.docs[f].match(/^# (.+)$/m)?.[1] || f;
function md(tekst, fil) {
  const mappe = fil.split('/').slice(0, -1);
  const link = l => {
    if (/^https?:/.test(l)) return `href="${l}"`;
    const [sti, anker] = l.split('#');
    if (!sti) return `href="#${dokId(fil)}" data-anker="${anker}"`;
    const del = [...mappe];
    for (const x of sti.split('/')) x === '..' ? del.pop() : x !== '.' && del.push(x);
    const m = del.join('/');
    if (/^simulator\/[\w-]+\.html$/.test(m)) return `href="${m.slice(10)}"`;
    return D.docs[m]
      ? `href="#${dokId(m)}"${anker ? ` data-anker="${anker}"` : ''}`
      : 'href="#overblik"';
  };
  // Kun simulator/ udgives, så billeder ligger dér, og stien skal være relativ til index.html
  const stiTil = l => {
    if (/^https?:/.test(l)) return l;
    const del = [...mappe];
    for (const x of l.split('/')) x === '..' ? del.pop() : x !== '.' && del.push(x);
    return del.join('/').replace(/^simulator\//, '');
  };
  const inl = s => {
    const kode = [];
    return esc(s)
      .replace(/`([^`]+)`/g, (_, k) => `\u0001${kode.push(k) - 1}\u0001`)
      .replace(/&lt;br\/?&gt;/g, '<br>')
      .replace(
        /!\[([^\]]*)\]\(([^)]+)\)/g,
        (_, t, l) => `<img src="${esc(stiTil(l))}" alt="${t}" loading="lazy">`
      )
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, l) => `<a ${link(l)}>${t}</a>`)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${kode[i]}</code>`);
  };
  const ud = [],
    L = tekst.split('\n');
  let i = 0;
  while (i < L.length) {
    const l = L[i];
    let m;
    if (/^<!--/.test(l) || !l.trim()) i++;
    else if ((m = l.match(/^<a id="([\w-]+)"/))) {
      ud.push(`<a id="x-${m[1]}"></a>`);
      i++;
    } else if ((m = l.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/))) {
      i++;
      const cap = L[i]?.match(/^\*([^*]+)\*\s*$/);
      if (cap) i++;
      ud.push(
        `<figure class="mdbillede"><img src="${esc(stiTil(m[2]))}" alt="${esc(m[1])}" loading="lazy">${cap ? `<figcaption>${inl(cap[1])}</figcaption>` : ''}</figure>`
      );
    } else if ((m = l.match(/^```(\w*)/))) {
      const k = [];
      while (++i < L.length && !/^```/.test(L[i])) k.push(L[i]);
      i++;
      ud.push(
        m[1] === 'mermaid'
          ? `<figure class="mermaid" data-kode="${esc(k.join('\n'))}"><p class="tom">Diagrammet hentes …</p></figure>`
          : `<pre><code>${esc(k.join('\n'))}</code></pre>`
      );
    } else if ((m = l.match(/^(#+) (.+)$/))) {
      ud.push(`<h${m[1].length} id="x-${esc(slug(m[2]))}">${inl(m[2])}</h${m[1].length}>`);
      i++;
    } else if (/^\|/.test(l)) {
      const r = [];
      while (/^\|/.test(L[i] || ''))
        r.push(
          L[i++]
            .slice(1, -1)
            .split(' | ')
            .map(c => c.replace(/^\||\|$/g, '').trim())
        );
      const h = r[0],
        b = r.slice(2),
        tomt = h.every(x => !x);
      ud.push(
        `<div class="rul"><table>${tomt ? '' : `<thead><tr>${h.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead>`}<tbody>${b.map(x => `<tr>${x.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      );
    } else if (/^[-*] /.test(l)) {
      const r = [];
      while (/^[-*] /.test(L[i] || '')) r.push(L[i++].slice(2));
      ud.push(`<ul>${r.map(x => `<li>${inl(x)}</li>`).join('')}</ul>`);
    } else if (/^\d+\. /.test(l)) {
      const r = [];
      while (/^\d+\. /.test(L[i] || '')) r.push(L[i++].replace(/^\d+\. /, ''));
      ud.push(`<ol>${r.map(x => `<li>${inl(x)}</li>`).join('')}</ol>`);
    } else if (/^> /.test(l)) {
      const r = [];
      while (/^> /.test(L[i] || '')) r.push(L[i++].slice(2));
      ud.push(`<blockquote>${inl(r.join(' '))}</blockquote>`);
    } else {
      const r = [];
      while (L[i]?.trim() && !/^(#|\||[-*] |\d+\. |> |```|<!--|!\[)/.test(L[i])) r.push(L[i++]);
      if (r.length)
        ud.push(
          `<p>${inl(r.join('\n')).replace(/\n/g, r.every(x => /^\*\*/.test(x)) ? '<br>' : ' ')}</p>`
        );
      else i++;
    }
  }
  return ud.join('\n');
}

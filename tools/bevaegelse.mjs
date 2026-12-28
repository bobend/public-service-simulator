// Laver CSS og animerede SVG-filer af bevægelserne i data/design.mjs.
const KURVE = 'cubic-bezier(.35,0,.25,1)';
export const varighed = dele => Math.max(...dele.map(x => x.vent + x.tid));

// Bevægelsen spiller kun inde i noget med klassen "spil". Ellers står formen stille.
export const css = (navn, dele, ramme = '.spil ') =>
  dele
    .map((x, i) => {
      const n = `b-${navn}-${i}`,
        k = x.k.map(([p, t]) => `${p}%{transform:${t}}`).join('');
      return `@keyframes ${n}{${k}}\n${ramme}.${n}{transform-origin:${x.o[0]}px ${x.o[1]}px;animation:${n} ${x.tid}ms ${KURVE} ${x.vent}ms both}`;
    })
    .join('\n');

// Former med klasser, som CSS'en ovenfor kan gribe fat i
export const former = (navn, dele) =>
  dele
    .map((x, i) => {
      const p = `<path class="b-${navn}-${i}"${x.fyld ? ` fill="${x.fyld}"` : ''} d="${x.d}"/>`;
      if (!x.klip) return p;
      const [a, b, c, d] = x.klip;
      return `<svg x="${a}" y="${b}" width="${c}" height="${d}" viewBox="${x.klip.join(' ')}" overflow="hidden">${p}</svg>`;
    })
    .join('');

export const svgfil = ({ navn, dele, b = 120, h = 120, farve = '', bund = '', titel, levende }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}"${farve ? ` fill="${farve}"` : ''} role="img"><title>${titel}</title>${
    levende
      ? `<style>${css(navn, dele, '').replaceAll('\n', '')}@media (prefers-reduced-motion:reduce){path{animation:none!important}}</style>`
      : ''
  }${bund ? `<rect width="${b}" height="${h}" fill="${bund}"/>` : ''}${former(navn, dele)}</svg>\n`;

// Kilden, Pulten og Vejrhanen
const STAT = {
  ide: 'Idé',
  arbejde: 'I arbejde',
  godkendelse: 'Til godkendelse',
  godkendt: 'Godkendt',
  udgivet: 'Udgivet',
};

VIEW.kilden = () => {
  const v = S.tip.find(x => x.id === ui('tip')) || S.tip.find(x => x.status === 'ny') || S.tip[0];
  const ok = v ? v.tjek.filter((t, i) => v.set[i] && t[2]).length : 0,
    set = v ? Object.keys(v.set).length : 0;
  return `<div class="to"><section><h2>Indbakke</h2><ul class="liste">${S.tip.map(x => `<li><button type="button" class="raekke${x === v ? ' valgt' : ''}" data-do="aaben" data-k="tip" data-v="${x.id}"><b>${esc(x.titel)}</b><span>${esc(x.kanal)} fra ${esc(x.kilde[0].toLowerCase() + x.kilde.slice(1))}, ${esc(REG[x.region].navn)}. ${tidSiden(x.modt)}</span>${x.status === 'ny' ? '' : maerke(x.status === 'ok' ? 'Verificeret' : 'Afvist', x.status === 'ok' ? 'god' : 'daempet')}</button></li>`).join('')}</ul></section>
  ${
    v
      ? `<section class="kort"><h2>${esc(v.titel)}</h2><p>${esc(v.manchet)}</p><h3>Kildekontrol</h3><ul class="tjek">${v.tjek.map((t, i) => `<li class="${v.set[i] ? (t[2] ? 'ja' : 'nej') : ''}"><div><b>${esc(t[0])}</b>${v.set[i] ? `<span>${esc(t[1])}</span>` : ''}</div>${v.set[i] || v.status !== 'ny' ? '' : knap('tjekTip', 'Kontrollér', { id: v.id, i }, 'lille')}</li>`).join('')}</ul>
  ${v.status === 'ny' ? `<p class="note">${set < 3 ? 'Kontrollér alle tre punkter. Mindst to skal være i orden.' : ok >= 2 ? 'Tippet holder. Det kan sendes til Pulten som udkast.' : 'Tippet holder ikke. Afvis det.'}</p><div class="knapper">${knap('godTip', 'Verificér og opret udkast', { id: v.id, disabled: set < 3 || ok < 2 }, 'primaer')}${knap('afvisTip', 'Afvis tip', { id: v.id })}</div>` : `<p class="note">${v.status === 'ok' ? 'Tippet er verificeret og sendt til Pulten.' : 'Tippet er afvist. Kilden har fået et venligt svar.'}</p>${v.status === 'ok' ? '<a class="knap" href="#pulten">Åbn Pulten</a>' : ''}`}</section>`
      : tom('Ingen tip lige nu.')
  }</div>`;
};
GOER.tjekTip = d => {
  S.tip.find(x => x.id === d.id).set[d.i] = true;
};
GOER.afvisTip = d => {
  S.tip.find(x => x.id === d.id).status = 'afvist';
  besked('Tippet er afvist.');
};
GOER.godTip = d => {
  const x = S.tip.find(y => y.id === d.id);
  x.status = 'ok';
  udsend(
    'tip.verificeret.v1',
    { tip: x.id, titel: x.titel, region: x.region, manchet: x.manchet },
    `Verificeret: ${x.titel}`
  );
  besked('Tippet er verificeret og sendt til Pulten.');
};

VIEW.pulten = () => {
  const fane = ui('pulten', 'historier');
  return (
    faner(
      'pulten',
      [
        ['historier', 'Historier'],
        ['deling', 'Deling: én historie, mange flader'],
        ['koereplan', 'Køreplan: Kvart i Syv'],
      ],
      fane
    ) + (fane === 'historier' ? pultHistorier() : fane === 'deling' ? pultDeling() : pultPlan())
  );
};
function pultHistorier() {
  const v =
      S.historier.find(x => x.id === ui('historie')) ||
      S.historier.find(x => x.status === 'godkendelse') ||
      S.historier[0],
    laas = v.status === 'udgivet' || v.status === 'godkendt';
  return `<div class="tavle">${Object.entries(STAT)
    .map(([k, n]) => {
      const l = S.historier.filter(h => h.status === k);
      return `<section><h3>${n} <small>${l.length}</small></h3>${
        l
          .slice(0, 8)
          .map(
            h =>
              `<button type="button" class="seddel${h === v ? ' valgt' : ''}" data-do="aaben" data-k="historie" data-v="${h.id}"><b>${esc(h.titel)}</b><span>${esc(REG[h.region].navn)}</span></button>`
          )
          .join('') || '<p class="tom">Tom</p>'
      }</section>`;
    })
    .join('')}</div>
  <section class="kort editor"><div class="over"><h2>${esc(v.titel)}</h2>${maerke(STAT[v.status], v.status === 'udgivet' || v.status === 'godkendt' ? 'god' : v.status === 'godkendelse' ? 'obs' : '')}</div>
  <div class="felter"><label for="h-titel">Rubrik<input id="h-titel" value="${esc(v.titel)}" data-felt="historie" data-id="${v.id}" data-k="titel"${laas ? ' disabled' : ''}></label><label for="h-region">Region${valg(
    'h-region',
    D.regioner.map(r => [r.id, r.navn]),
    v.region,
    { 'data-felt': 'historie', 'data-id': v.id, 'data-k': 'region', disabled: laas }
  )}</label></div>
  <label for="h-manchet">Manchet<textarea id="h-manchet" rows="2" data-felt="historie" data-id="${v.id}" data-k="manchet"${laas ? ' disabled' : ''}>${esc(v.manchet)}</textarea></label>
  <label for="h-tekst">Brødtekst<textarea id="h-tekst" rows="5" data-felt="historie" data-id="${v.id}" data-k="tekst"${laas ? ' disabled' : ''}>${esc(v.tekst)}</textarea></label>
  ${v.ai ? '<p class="note">Brødteksten er et forslag fra Bisidderen. Ret den, og kontrollér oplysningerne, før den sendes til godkendelse.</p>' : ''}${/danskerne/i.test(v.titel + v.manchet + v.tekst) ? '<p class="note obs">Du skriver "danskerne". Hvilke?</p>' : ''}
  <div class="knapper">${v.status === 'ide' || v.status === 'arbejde' ? knap('aiTekst', 'Foreslå brødtekst', { id: v.id }) + knap('tilGodk', 'Send til godkendelse', { id: v.id }, 'primaer') : ''}${v.status === 'godkendelse' ? knap('godkend', 'Godkend historien', { id: v.id }, 'primaer') + knap('retur', 'Send retur', { id: v.id }) : ''}${v.status === 'godkendt' ? '<a class="knap primaer" href="#forsiden">Udgiv i Forsiden</a>' : ''}${laas ? knap('tilDeling', 'Lav udgaver til alle flader', { id: v.id }) : ''}</div>
  <p class="note">Skrevet af ${esc(forfatter(v).navn)}${v.godkender ? `, godkendt af ${esc(ROL[v.godkender].navn)}` : '. En anden end forfatteren skal godkende'}.</p></section>`;
}
FELT.historie = (d, val) => {
  const h = S.historier.find(x => x.id === d.id);
  if (!h || h.status === 'udgivet' || h.status === 'godkendt') return;
  h[d.k] = val;
  if (h.status === 'ide') h.status = 'arbejde';
};
GOER.aiTekst = d => {
  if (nede('bisidderen')) return;
  const h = S.historier.find(x => x.id === d.id);
  h.tekst = `${h.manchet}\n\nRedaktionen har talt med flere kilder i ${REG[h.region].navn}. Sagen følges.`;
  h.ai = true;
  h.status = 'arbejde';
};
GOER.tilGodk = d => {
  const h = S.historier.find(x => x.id === d.id);
  if (!h.tekst.trim()) return besked('Historien mangler brødtekst.', 'fejl');
  h.status = 'godkendelse';
  markér('tilGodk');
  besked('Sendt til godkendelse. En redaktør skal se på den.');
};
GOER.retur = d => {
  S.historier.find(x => x.id === d.id).status = 'arbejde';
};
GOER.godkend = d => {
  const h = S.historier.find(x => x.id === d.id);
  if (!maa(['redaktoer'], 'godkende historier')) return;
  if (h.forfatter === S.rolle) return besked('Du kan ikke godkende din egen historie.', 'fejl');
  h.status = 'godkendt';
  h.godkender = S.rolle;
  udsend('historie.godkendt.v1', { historie: h.id, region: h.region }, `Godkendt: ${h.titel}`);
  besked('Historien er godkendt og klar i Forsiden.');
};
const FORM = { studie: 'Live i studiet', direkte: 'Live fra stedet', fil: 'Forproduceret' };
GOER.tilDeling = d => {
  S.ui.pulten = 'deling';
  S.ui.delt = d.id;
};
const laengde = s => Math.floor(s / 60) + ':' + to(s % 60);
function pultPlan() {
  const sum = S.koereplan.reduce((a, x) => a + x.sek, 0),
    max = 2100,
    over = sum - max;
  let t = 18 * 3600 + 45 * 60;
  const ledige = S.historier
    .filter(h => h.status === 'godkendt' || h.status === 'udgivet')
    .filter(h => !S.koereplan.some(x => x.h === h.id));
  const form = Object.keys(FORM).map(k => [
    k,
    S.koereplan.filter(x => (x.form || 'fil') === k).reduce((a, x) => a + x.sek, 0),
  ]);
  return `<div class="tal3"><div><strong>${laengde(sum)}</strong><span>planlagt</span></div><div><strong>35:00</strong><span>til rådighed</span></div><div class="${over > 0 ? 'daarlig' : 'god'}"><strong>${laengde(Math.abs(over))}</strong><span>${over > 0 ? 'for lang' : 'i luft'}</span></div></div><div class="stribe" aria-label="Blanding af live og forproduceret">${S.koereplan.map(x => `<i class="form ${x.form || 'fil'}" style="flex:${x.sek}" title="${esc(x.h ? S.historier.find(h => h.id === x.h).titel : x.navn)}"></i>`).join('')}</div><p class="note">${form.map(([k, n]) => `<span class="form ${k}">${FORM[k]}</span> ${Math.round((n / sum) * 100)} %`).join(' &nbsp; ')}</p>
  <div class="rul"><table class="plan"><thead><tr><th>Start</th><th>Indslag</th><th>Form</th><th>Status</th><th>Varighed</th><th></th></tr></thead><tbody>${S.koereplan
    .map((x, i) => {
      const h = x.h && S.historier.find(y => y.id === x.h),
        st = t;
      t += x.sek;
      return `<tr><td>${to(Math.floor(st / 3600))}.${to(Math.floor(st / 60) % 60)}.${to(st % 60)}</td><td><b>${esc(h ? h.titel : x.navn)}</b></td><td><span class="form ${x.form || 'fil'}">${FORM[x.form || 'fil']}</span></td><td>${h ? maerke(STAT[h.status], h.status === 'godkendt' || h.status === 'udgivet' ? 'god' : 'obs') : 'Fast'}</td><td>${laengde(x.sek)}</td><td class="hoejre">${S.koerelaast ? '' : `${knap('kp', '−30 s', { i, d: 'sek' }, 'lille')}${x.fast ? '' : knap('kp', 'Op', { i, d: 'op', disabled: i < 2 }, 'lille') + knap('kp', 'Ned', { i, d: 'ned', disabled: i > S.koereplan.length - 4 }, 'lille') + knap('kp', 'Fjern', { i, d: 'fjern' }, 'lille')}`}</td></tr>`;
    })
    .join('')}</tbody></table></div>
  <div class="knapper">${
    S.koerelaast
      ? knap('laas', 'Lås køreplanen op')
      : `${
          ledige.length
            ? valg(
                'kp-ny',
                ledige.map(h => [h.id, h.titel])
              ) + knap('kpNy', 'Tilføj historie')
            : ''
        }${knap('laas', 'Lås køreplanen', {}, 'primaer')}`
  }</div><p class="note">Planen kan låses, når den holder tiden, og alle historier er godkendt.</p>`;
}
GOER.kp = d => {
  const p = S.koereplan,
    i = +d.i;
  if (d.d === 'sek') p[i].sek = Math.max(30, p[i].sek - 30);
  else if (d.d === 'fjern') p.splice(i, 1);
  else {
    const j = d.d === 'op' ? i - 1 : i + 1;
    [p[i], p[j]] = [p[j], p[i]];
  }
};
GOER.kpNy = () => {
  const v = document.getElementById('kp-ny')?.value;
  if (v)
    S.koereplan.splice(-2, 0, { h: v, sek: S.historier.find(h => h.id === v).sek, form: 'fil' });
};
GOER.laas = () => {
  if (S.koerelaast) {
    S.koerelaast = false;
    return;
  }
  if (S.koereplan.reduce((a, x) => a + x.sek, 0) > 2100)
    return besked('Køreplanen er for lang. Forkort eller fjern et indslag.', 'fejl');
  const mangler = S.koereplan
    .map(x => S.historier.find(h => h.id === x.h))
    .find(h => h && !['godkendt', 'udgivet'].includes(h.status));
  if (mangler) return besked(`"${mangler.titel}" er ikke godkendt endnu.`, 'fejl');
  if (!maa(['redaktoer'], 'låse køreplanen')) return;
  S.koerelaast = true;
  markér('koereplan');
  besked('Køreplanen er låst og sendt til studiet.');
};

const vejrikon = v =>
  ({
    sol: '<circle cx="12" cy="12" r="6" fill="#f2b500"/>',
    let: '<circle cx="9" cy="9" r="5" fill="#f2b500"/><path d="M6 19a4 4 0 0 1 1-8 6 6 0 0 1 11 1 3.6 3.6 0 0 1 0 7z" fill="#b9c4cc"/>',
    sky: '<path d="M5 18a5 5 0 0 1 1-9 7 7 0 0 1 13 2 3.8 3.8 0 0 1 0 7z" fill="#8896a0"/>',
    regn: '<path d="M5 14a4 4 0 0 1 1-8 6 6 0 0 1 12 1 3.6 3.6 0 0 1 0 7z" fill="#8896a0"/><path d="M8 16l-1 4M12 16l-1 4M16 16l-1 4" stroke="#2b7fc0" stroke-width="2"/>',
    blaest:
      '<path d="M3 9h12a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3" stroke="#4d8aa6" stroke-width="2" fill="none"/>',
    sne: '<path d="M12 4v16M5 8l14 8M19 8L5 16" stroke="#6aa9cf" stroke-width="2"/>',
    taage: '<path d="M4 8h16M6 12h12M4 16h16" stroke="#8896a0" stroke-width="2"/>',
  })[v];
const vikon = v => `<svg class="vikon" viewBox="0 0 24 24" aria-hidden="true">${vejrikon(v)}</svg>`;
VIEW.vejrhanen = () => {
  const p = S.vejr.pakke,
    st = partistoette(p),
    ja = st.filter(x => x.ja).reduce((a, x) => a + x.mandater, 0);
  return `<div class="to bred"><section><h2>Forslag til næste uges vejr</h2><div class="rul"><table><thead><tr><th>Region</th><th>Forslag</th><th>Meteorologernes prognose</th></tr></thead><tbody>${D.regioner.map(r => `<tr><td><b>${esc(r.navn)}</b></td><td class="vejrvalg">${vikon(p[r.id])}${valg('v-' + r.id, Object.entries(D.vejrtyper), p[r.id], { 'data-felt': 'vejr', 'data-id': r.id, 'aria-label': 'Vejr i ' + r.navn })}</td><td class="vejrvalg">${vikon(D.maaltVejr[r.id])}${esc(D.vejrtyper[D.maaltVejr[r.id]])}</td></tr>`).join('')}</tbody></table></div>
  <div class="knapper">${Object.entries({
    sol: 'Alt til Solskinspartiet',
    let: 'Det brede kompromis',
  })
    .map(([k, n]) => knap('vejrAlle', n, { v: k }))
    .join('')}${knap('vejrMaalt', 'Følg prognosen')}</div></section>
  <section class="kort"><h2>${ja >= 90 ? 'Der er flertal' : 'Der mangler ' + (90 - ja) + ' mandater'}</h2><div class="mandat" aria-label="${ja} af 179 mandater"><i style="width:${(ja / 179) * 100}%"></i><u></u></div><p class="note">${ja} af 179 mandater. Flertal ved 90.</p>
  <ul class="partier">${st.map(x => `<li class="${x.ja ? 'ja' : ''}"><b>${esc(x.navn)}</b><span>${x.mandater} mandater</span>${maerke(x.ja ? 'Stemmer for' : 'Stemmer imod', x.ja ? 'god' : 'daempet')}</li>`).join('')}</ul>
  <div class="knapper">${knap('vedtagVejr', 'Registrér vejrforliget', { disabled: ja < 90 }, 'primaer')}</div>
  <p class="note">Mindretalsudtalelse: Forslaget afviger fra prognosen i ${vejrafvigelse(p)} af 7 regioner.${S.vejr.vedtaget !== null ? ` Seneste forlig er registreret kl. ${tidspunkt(S.vejr.vedtaget)}.` : ''}</p></section></div>`;
};
FELT.vejr = (d, v) => {
  S.vejr.pakke[d.id] = v;
};
GOER.vejrAlle = d => {
  for (const r of D.regioner) S.vejr.pakke[r.id] = d.v;
};
GOER.vejrMaalt = () => {
  S.vejr.pakke = { ...D.maaltVejr };
};
GOER.vedtagVejr = () => {
  S.vejr.vedtaget = S.t;
  const p = { ...S.vejr.pakke };
  udsend(
    'vejr.vedtaget.v1',
    { pakke: p, afvigelse: vejrafvigelse(p) },
    `Vejrforlig vedtaget. Afviger fra prognosen i ${vejrafvigelse(p)} regioner`
  );
  besked('Vejret er vedtaget og vist på alle digitale flader.');
};

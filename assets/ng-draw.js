// ---- Numbers in text and tiles ----
dash.draw('kpi', (el) => {
  const d = NG.ready(el, ['headline']); if (!d) { if (dash.data('headline').status !== 'ok') el.textContent = '—'; return; }
  const r = d[0].find(x => x.metric === el.dataset.k);
  if (!r) { el.textContent = '—'; return; }
  el.textContent = r.unit === '%' ? NG.pct(r.value) : (r.unit === 'M' ? r.value + 'M' : (r.unit === '+' ? r.value + '+' : String(r.value)));
});
dash.draw('oxford-change', (el) => { const d = NG.ready(el, ['oxford_change']); el.textContent = d ? String(d[0]) : '—'; });
NG.top = (rows) => rows.filter(s => s.composite != null).sort((a, b) => b.composite - a.composite)[0];
dash.draw('st-lead-name', (el) => { const d = NG.ready(el, ['states']); const t = d && NG.top(d[0]); el.textContent = t ? t.state : '—'; });
dash.draw('st-lead-score', (el) => {
  const d = NG.ready(el, ['states']); const t = d && NG.top(d[0]);
  if (!t) { el.textContent = '—'; return; }
  el.dataset.where = NG.where('state', t.state); el.textContent = String(t.composite);
});
dash.draw('st-found', (el) => { const d = NG.ready(el, ['state_summary']); el.textContent = d ? String(d[0][0].foundational) : '—'; });
dash.draw('st-scored', (el) => { const d = NG.ready(el, ['state_summary']); el.textContent = d ? String(d[0][0].scored) : '—'; });
dash.draw('st-weak-name', (el) => {
  const d = NG.ready(el, ['pillar_avg']); if (!d) { el.textContent = '—'; return; }
  const w = [...d[0]].sort((a, b) => a.avg - b.avg)[0]; el.textContent = w ? w.pillar.toLowerCase() : '—';
});
dash.draw('map-companies-n', (el) => { const d = NG.ready(el, ['map_totals']); el.textContent = d ? String(d[0][0].companies) : '—'; });
dash.draw('map-sectors-n', (el) => { const d = NG.ready(el, ['map_totals']); el.textContent = d ? String(d[0][0].sectors) : '—'; });

dash.draw('top-tool-pct', (el) => { const d = NG.ready(el, ['tools']); const t = d && d[0][0]; if (t) el.dataset.where = NG.where('tool', t.tool); el.textContent = t ? NG.pct(t.pct_all) : '—'; });

// ---- The opening chart: the adoption journey drawn as the logo's rounded bars ----
dash.draw('hero-bars', (el) => {
  const d = NG.ready(el, ['adoption_stage']); if (!d) return;
  const rows = [...d[0]].reverse();
  const max = Math.max(...rows.map(r => r.pct)) || 1;
  const tip = NG.tip(el);
  const wrap = NG.el('div', 'ng-hb'); wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', 'Adoption journey: ' + rows.map(r => r.stage + ' ' + NG.pct(r.pct)).join(', '));
  rows.forEach((r, i) => {
    const col = NG.el('div', 'ng-hb-col');
    const plot = NG.el('div', 'ng-hb-plot');
    const bar = NG.el('div', 'ng-hb-bar'); bar.style.height = Math.max(2, r.pct / max * 100) + '%';
    if (r.pct === max) bar.classList.add('is-top');
    if (i === 0) bar.classList.add('is-first');
    plot.append(bar);
    const v = NG.mark(NG.el('b', 'ng-hb-v', NG.pct(r.pct)), 'adoption_stage', 'pct', 'stage', r.stage);
    col.append(plot, v, NG.el('span', 'ng-hb-l', r.stage));
    col.addEventListener('pointermove', (e) => tip.show(e, r.stage, [NG.pct(r.pct) + ' of respondents', r.n + ' people']));
    col.addEventListener('pointerleave', () => tip.hide());
    wrap.append(col);
  });
  el.replaceChildren(wrap, tip.el);
});

// ---- Startups to watch, as cards ----
NG.suCard = (r) => {
  const b = NG.el('button', 'ng-scard'); b.type = 'button'; b.setAttribute('aria-label', 'Open the ' + r.name + ' page');
  const m = (tag, cls, f, text) => NG.mark(NG.el(tag, cls, text), 'startups', f, 'name', r.name);
  const top = NG.el('div', 'ng-scard-top'); top.append(NG.logo(r), m('span', 'ng-chip', 'sector', r.sector));
  const foot = NG.el('div', 'ng-scard-foot'); const t = NG.el('span', 'ng-co-txt'); t.append(m('b', null, 'name', r.name), m('span', null, 'base', r.base));
  foot.append(t, NG.icon('arrow-right', 'ng-scard-go'));
  b.append(top, m('p', 'ng-scard-what', 'what', r.what), foot);
  b.addEventListener('click', () => NG.openStartup(NG.slugOf(r)));
  return b;
};
dash.draw('watch-cards', (el) => {
  const d = NG.ready(el, ['startups']); if (!d) return;
  el.replaceChildren(...d[0].slice(0, +(el.dataset.limit || 6)).map(NG.suCard));
});

// ---- Part-to-whole bars ----
dash.draw('stack-stage', (el) => {
  const d = NG.ready(el, ['adoption_stage']); if (!d) return;
  const steps = { 'Active use': 100, 'Experimenting / piloting': 58, 'Planning within 12 months': 28 };
  NG.stack(el, { rows: d[0], source: 'adoption_stage', key: 'stage', field: 'pct', label: r => r.stage, val: r => r.pct, fmt: NG.pct,
    color: r => steps[r.stage] ? NG.mix(steps[r.stage]) : 'var(--cds-chart-muted)', tip: r => [NG.pct(r.pct) + ' of respondents', r.n + ' people'] });
});
dash.draw('stack-spend', (el) => {
  const d = NG.ready(el, ['spend']); if (!d) return;
  const n = d[0].length;
  NG.stack(el, { rows: d[0], source: 'spend', key: 'band', field: 'pct', label: r => r.band, val: r => r.pct, fmt: NG.pct,
    color: (r, i) => /know/i.test(r.band) ? 'var(--cds-chart-muted)' : NG.mix(Math.round(22 + (78 * i) / Math.max(1, n - 2))),
    tip: r => [NG.pct(r.pct) + ' of respondents'] });
});
dash.draw('stack-ndpa', (el) => {
  const d = NG.ready(el, ['ndpa']); if (!d) return;
  NG.stack(el, { rows: d[0], source: 'ndpa', key: 'level', field: 'pct', label: r => r.level, val: r => r.pct, fmt: NG.pct,
    color: (r, i) => i === 0 ? 'var(--cds-chart-muted)' : NG.mix([0, 32, 62, 100][i] || 100), tip: r => [NG.pct(r.pct) + ' of respondents'] });
});

// ---- Ranked bars ----
const lim = (el, rows) => el.dataset.limit ? rows.slice(0, +el.dataset.limit) : rows;
dash.draw('bars-tools', (el) => {
  const d = NG.ready(el, ['tools']); if (!d) return;
  NG.bars(el, { rows: lim(el, d[0]), source: 'tools', key: 'tool', field: 'pct_all', label: r => r.tool, val: r => r.pct_all, fmt: NG.pct, max: 100,
    hl: (r, i) => i < 2, tip: r => [NG.pct(r.pct_all) + ' of all respondents', NG.pct(r.pct_active) + ' of active or piloting users', r.n + ' selections'] });
});
dash.draw('bars-barriers', (el) => {
  const d = NG.ready(el, ['barriers']); if (!d) return;
  NG.bars(el, { rows: lim(el, d[0]), source: 'barriers', key: 'barrier', field: 'pct', label: r => r.barrier, val: r => r.pct, fmt: NG.pct, max: 100,
    hl: (r, i) => i === 0, tip: r => [NG.pct(r.pct) + ' of respondents', r.n + ' selections'] });
});
dash.draw('bars-pairs', (el) => {
  const d = NG.ready(el, ['barrier_pairs']); if (!d) return;
  NG.bars(el, { rows: d[0], source: 'barrier_pairs', key: 'pair', field: 'pct', label: r => r.pair, val: r => r.pct, fmt: NG.pct,
    hl: (r, i) => i === 0, tip: r => [NG.pct(r.pct) + ' of respondents picked both'] });
});
dash.draw('bars-tiers', (el) => {
  const d = NG.ready(el, ['state_tiers']); if (!d) return;
  NG.bars(el, { rows: d[0], source: 'state_tiers', key: 'tier', field: 'states', label: r => r.tier + ' · ' + r.range, val: r => r.states, fmt: v => String(v),
    color: r => NG.mix((NG.BANDS.find(b => b.tier === r.tier) || { mix: 100 }).mix),
    tip: r => [r.states + (r.states === 1 ? ' state' : ' states') + ' score ' + r.range + ' of 25'] });
});
dash.draw('bars-pillars', (el) => {
  const d = NG.ready(el, ['pillar_avg']); if (!d) return;
  const lo = Math.min(...d[0].map(r => r.avg));
  NG.bars(el, { rows: d[0], source: 'pillar_avg', key: 'pillar', field: 'avg', label: r => r.pillar, val: r => r.avg, fmt: v => v.toFixed(2) + ' / 5', max: 5,
    hl: r => r.avg === lo, tip: r => ['Average ' + r.avg.toFixed(2) + ' of 5 across scored states'] });
});
dash.draw('bars-unesco', (el) => {
  const d = NG.ready(el, ['unesco_ram', 'headline']); if (!d) return;
  const overall = (d[1].find(r => r.metric === 'unesco_ram') || {}).value;
  NG.bars(el, { rows: d[0], source: 'unesco_ram', key: 'dimension', field: 'score', label: r => r.dimension, val: r => r.score, fmt: v => String(v), max: 100, ref: overall,
    hl: r => r.score >= overall, tip: r => [r.score + ' of 100', (r.score >= overall ? 'Above' : 'Below') + ' the overall score of ' + overall] });
});

// ---- Sectors ----
dash.draw('sector-survey-body', (tb) => {
  const d = dash.data('sector_survey'); if (d.status !== 'ok') { tb.replaceChildren(); return; }
  const rows = [...d.data].sort((a, b) => b.tools - a.tools);
  const maxT = Math.max(...rows.map(r => r.tools));
  tb.replaceChildren(...rows.map((r, i) => {
    const tr = NG.el('tr');
    const name = NG.el('td'); name.append(NG.el('span', 'ng-strong', r.sector));
    tr.append(name, NG.td(String(r.n), 'ng-num ng-muted'),
      NG.barCell(r.rate, 100, NG.pct, r.rate >= 90 ? NG.c0() : 'var(--ng-quiet)'),
      NG.barCell(r.tools, maxT, v => v.toFixed(2), i < 2 ? NG.c0() : 'var(--ng-quiet)'));
    return tr;
  }));
});
dash.draw('sector-maturity', (el) => {
  const d = NG.ready(el, ['sector_maturity']); if (!d) return;
  const list = NG.el('ol', 'ng-mlist');
  [...d[0]].sort((a, b) => a.rank - b.rank).forEach(r => {
    const li = NG.el('li', 'ng-mrow');
    const rank = NG.mark(NG.el('div', 'ng-mrank', String(r.rank)), 'sector_maturity', 'rank', 'sector', r.sector);
    const body = NG.el('div', 'ng-mbody');
    const head = NG.el('div', 'ng-mhead');
    head.append(NG.el('h4', null, r.sector), NG.mark(NG.el('span', 'ng-chip', r.level), 'sector_maturity', 'level', 'sector', r.sector));
    const scores = NG.el('div', 'ng-mscores');
    [['Readiness', 'readiness'], ['Adoption', 'adoption'], ['Maturity', 'maturity']].forEach(([lab, k]) => {
      const s = NG.el('div', 'ng-mscore');
      s.append(NG.el('span', 'ng-muted', lab), NG.segs(r[k]), NG.mark(NG.el('b', null, String(r[k])), 'sector_maturity', k, 'sector', r.sector));
      scores.append(s);
    });
    body.append(head, scores, NG.el('p', 'ng-mnote', r.note));
    li.append(rank, body); list.append(li);
  });
  el.replaceChildren(list);
});

// ---- States ----
NG.pickState = (name, open) => {
  NG.st.sel = name;
  ['states-body', 'state-detail', 'tilemap'].forEach(n => dash.draw(n));
  if (open && NG.openTab) NG.openTab('states');
};
dash.draw('tilemap', (el) => {
  const d = NG.ready(el, ['states']); if (!d) return;
  const by = new Map(d[0].map(r => [r.state, r]));
  const sel = NG.st.sel || (NG.top(d[0]) || {}).state;
  const tip = NG.tip(el);
  const grid = NG.el('div', 'ng-tmap'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Map of states by AI maturity');
  NG.TILES.forEach(([name, abbr, row, col]) => {
    const r = by.get(name); if (!r) return;
    const b = NG.band(r.composite);
    const t = NG.el('button', 'ng-tile' + (r.composite == null ? ' is-none' : '') + (name === sel ? ' is-sel' : ''));
    t.type = 'button'; t.style.gridRow = String(row + 1); t.style.gridColumn = String(col + 1);
    if (b) { t.style.background = NG.mix(b.mix); t.style.color = NG.ink(b.mix); }
    t.setAttribute('aria-label', name + (r.composite == null ? ', not scored' : ', ' + r.composite + ' of 25'));
    t.append(NG.el('b', null, abbr));
    t.append(r.composite == null ? NG.el('span', null, '–') : NG.mark(NG.el('span', null, String(r.composite)), 'states', 'composite', 'state', name));
    t.addEventListener('click', () => NG.pickState(name, el.dataset.open === '1'));
    t.addEventListener('pointermove', (e) => tip.show(e, name, r.composite == null ? ['Not scored in the scorecard'] : [r.composite + ' of 25 · ' + b.tier, r.zone]));
    t.addEventListener('pointerleave', () => tip.hide());
    grid.append(t);
  });
  const legend = NG.el('ul', 'ng-legend ng-legend-row');
  NG.BANDS.forEach(b => { const li = NG.el('li'); const sw = NG.el('i'); sw.style.background = NG.mix(b.mix); li.append(sw, NG.el('span', null, b.tier + ' ' + b.range)); legend.append(li); });
  const none = NG.el('li'); none.append(NG.el('i', 'is-none'), NG.el('span', null, 'Not scored')); legend.append(none);
  el.replaceChildren(grid, legend, tip.el);
});
dash.draw('state-detail', (el) => {
  const d = NG.ready(el, ['states']); if (!d) return;
  const name = NG.st.sel || (NG.top(d[0]) || {}).state;
  const r = d[0].find(x => x.state === name); if (!r) { el.textContent = '—'; return; }
  const m = (tag, cls, f, text) => NG.mark(NG.el(tag, cls, text), 'states', f, 'state', r.state);
  const b = NG.band(r.composite);
  const top = NG.el('div', 'ng-dtop');
  top.append(m('span', 'ng-chip', 'zone', r.zone));
  if (b) { const c = NG.el('span', 'ng-chip ng-chip-fill', b.tier); c.style.background = NG.mix(b.mix); c.style.color = NG.ink(b.mix); top.append(c); }
  const parts = [top, m('h3', 'ng-dname', 'state', r.state)];
  if (r.composite != null) {
    const big = NG.el('div', 'ng-dscore');
    const n = m('span', 'ng-dnum', 'composite', String(r.composite));
    big.append(n, NG.el('span', 'ng-muted', 'of 25'));
    const pl = NG.el('div', 'ng-dpillars');
    [['Talent', 'talent'], ['Infrastructure', 'infrastructure'], ['Investment', 'investment'], ['Regulation', 'regulation'], ['Adoption', 'adoption']].forEach(([lab, k]) => {
      pl.append(NG.el('span', null, lab), NG.segs(r[k]), m('b', null, k, String(r[k])));
    });
    parts.push(big, pl);
  } else {
    parts.push(NG.el('p', 'ng-muted', 'Profiled in the report, but not scored in its scorecard table.'));
  }
  const q = NG.el('blockquote', 'ng-dquote'); q.append(m('span', null, 'highlight', r.highlight)); parts.push(q);
  if (r.profile_page != null) { const p = NG.el('p', 'ng-cap'); p.append(document.createTextNode('Full profile on page '), m('span', null, 'profile_page', String(r.profile_page)), document.createTextNode(' of the report')); parts.push(p); }
  el.replaceChildren(...parts);
});
NG.stRows = () => {
  const d = dash.data('states'); if (d.status !== 'ok') return [];
  const s = NG.st, q = s.q.trim().toLowerCase(), k = s.sort;
  return d.data.filter(r => (!s.zone || r.zone === s.zone) && (!q || r.state.toLowerCase().includes(q))).sort((a, b) => {
    if (k === 'state') return a.state.localeCompare(b.state);
    const av = a[k], bv = b[k];
    if (av == null && bv == null) return a.state.localeCompare(b.state);
    if (av == null) return 1; if (bv == null) return -1;
    return (bv - av) || ((b.composite || 0) - (a.composite || 0)) || a.state.localeCompare(b.state);
  });
};
dash.draw('states-body', (tb) => {
  const d = dash.data('states'); if (d.status !== 'ok') { tb.replaceChildren(); return; }
  const rows = NG.stRows();
  if (!rows.length) { const tr = NG.el('tr'); const td = NG.td('No state matches these filters.', 'ng-muted'); td.colSpan = 8; tr.append(td); tb.replaceChildren(tr); return; }
  const sel = NG.st.sel || (NG.top(d.data) || {}).state;
  tb.replaceChildren(...rows.map(r => {
    const tr = NG.el('tr', 'is-click' + (r.state === sel ? ' is-sel' : ''));
    tr.tabIndex = 0; tr.setAttribute('aria-label', r.state + ', show profile');
    const nm = NG.el('td'); nm.append(NG.el('span', 'ng-strong', r.state));
    tr.append(nm, NG.td(r.zone, 'ng-hide-sm ng-muted'));
    ['talent', 'infrastructure', 'investment', 'regulation', 'adoption'].forEach(k => tr.append(NG.heatCell(r[k])));
    if (r.composite == null) tr.append(NG.td('Not scored', 'ng-muted'));
    else { const b = NG.band(r.composite); tr.append(NG.barCell(r.composite, 25, v => String(v), NG.mix(b.mix))); }
    tr.addEventListener('click', () => NG.pickState(r.state));
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); NG.pickState(r.state); } });
    return tr;
  }));
});

// ---- Startups ----
dash.draw('map-chart', (el) => {
  const d = NG.ready(el, ['map_counts', 'startup_map']); if (!d) return;
  const sel = NG.mapSel || (d[0][0] || {}).sector;
  const names = (s) => d[1].filter(x => x.sector === s).map(x => x.company);
  NG.bars(el, { rows: NG.mapAll ? d[0] : d[0].slice(0, 10), source: 'map_counts', key: 'sector', field: 'listings', label: r => r.sector, val: r => r.listings, fmt: v => String(v),
    max: d[0].length ? d[0][0].listings : 1, hl: r => r.sector === sel,
    onClick: (r) => { NG.mapSel = r.sector; dash.draw('map-chart'); dash.draw('map-list'); }, selected: r => r.sector === sel,
    tip: r => { const n = names(r.sector); return [n.slice(0, 5).join(', ') + (n.length > 5 ? ' and ' + (n.length - 5) + ' more' : '')]; } });
});
dash.draw('map-list', (el) => {
  const d = NG.ready(el, ['startup_map', 'map_counts']); if (!d) return;
  const sector = NG.mapSel || (d[1][0] || {}).sector; if (!sector) { el.textContent = '—'; return; }
  const comps = d[0].filter(r => r.sector === sector).map(r => r.company).sort((a, b) => a.localeCompare(b));
  const ul = NG.el('ul', 'ng-names'); comps.forEach(c => ul.append(NG.el('li', null, c)));
  el.replaceChildren(NG.el('h3', 'ng-h3', sector), NG.el('p', 'ng-cap', comps.length + (comps.length === 1 ? ' company' : ' companies') + ' listed in this sector of the map'), ul);
});
dash.draw('watch-n', (el) => { const d = NG.ready(el, ['watch_totals']); el.textContent = d ? String(d[0][0].startups) : '—'; });
dash.draw('watch-sectors-n', (el) => { const d = NG.ready(el, ['watch_totals']); el.textContent = d ? String(d[0][0].sectors) : '—'; });

// One table row per startup: logo, name and base, sector, what they build, report page, and a way in.
NG.suRow = (r, compact) => {
  const tr = NG.el('tr', 'is-click'); tr.tabIndex = 0; tr.setAttribute('aria-label', 'Open the ' + r.name + ' page');
  const co = NG.el('td'); const w = NG.el('div', 'ng-co'); const t = NG.el('div', 'ng-co-txt');
  t.append(NG.el('b', null, r.name), NG.el('span', null, r.base)); w.append(NG.logo(r), t); co.append(w);
  const sec = NG.el('td'); sec.append(NG.el('span', 'ng-chip ng-chip-tint', r.sector));
  tr.append(co, sec);
  if (!compact) {
    const wh = NG.el('td', 'ng-what ng-hide-sm'); wh.append(NG.el('span', null, r.what)); tr.append(wh);
    tr.append(NG.td(String(r.page), 'ng-num ng-muted ng-hide-sm'));
  }
  const act = NG.el('td', 'ng-act'); const b = NG.el('span', 'ng-view', 'View'); b.append(NG.icon('arrow-right')); b.setAttribute('aria-hidden', 'true'); act.append(b); tr.append(act);
  const go = () => NG.openStartup(NG.slugOf(r));
  tr.addEventListener('click', go);
  tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  return tr;
};
dash.draw('watch-body', (tb) => {
  const d = dash.data('startups'); if (d.status !== 'ok') { tb.replaceChildren(); return; }
  const q = NG.suQ.trim().toLowerCase();
  const rows = d.data.filter(r => (!NG.suSector || r.sector === NG.suSector) && (!q || [r.name, r.sector, r.base, r.what].join(' ').toLowerCase().includes(q)));
  if (!rows.length) { const tr = NG.el('tr'); const td = NG.td('No startup matches these filters.', 'ng-muted'); td.colSpan = 5; tr.append(td); tb.replaceChildren(tr); return; }
  tb.replaceChildren(...rows.map(r => NG.suRow(r)));
});
dash.draw('watch-preview', (tb) => {
  const d = dash.data('startups'); if (d.status !== 'ok') { tb.replaceChildren(); return; }
  tb.replaceChildren(...d.data.slice(0, +(tb.dataset.limit || 5)).map(r => NG.suRow(r, true)));
});

// A page for each startup: a centred profile, and the report's case for it in a side panel.
dash.draw('startup-page', (el) => {
  const d = NG.ready(el, ['startups', 'watch_map']); if (!d) return;
  const rows = d[0];
  let i = rows.findIndex(r => NG.slugOf(r) === NG.suSel); if (i < 0) i = 0;
  const r = rows[i]; if (!r) { el.textContent = '—'; return; }
  const m = (tag, cls, f, text) => NG.mark(NG.el(tag, cls, text), 'startups', f, 'name', r.name);
  const mapRow = d[1].find(x => x.name === r.name) || { map_sectors: 0, sectors: '' };

  const main = NG.el('div', 'ng-su-main');
  const back = NG.el('button', 'ng-crumb'); back.type = 'button'; back.append(NG.icon('arrow-left'), document.createTextNode('All startups'));
  back.addEventListener('click', () => NG.openTab('startups'));
  const head = NG.el('div', 'ng-su-head');
  const tags = NG.el('p', 'ng-su-tags'); tags.append(m('span', null, 'sector', r.sector), m('span', null, 'base', r.base));
  const acts = NG.el('div', 'ng-su-acts');
  const url = NG.safeUrl(r.website);
  if (url) { const a = NG.el('a', 'ng-btn ng-btn-ink', 'Visit website'); a.append(NG.icon('arrow-up-right')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; acts.append(a); }
  else acts.append(NG.el('span', 'ng-cap', 'No website found'));
  head.append(NG.logo(r, 'lg'), m('h2', 'ng-su-name', 'name', r.name), tags, m('p', 'ng-su-lede', 'what', r.what), acts);
  const strip = NG.el('div', 'ng-strip');
  const cell = (big, lab, sub) => { const c = NG.el('div', 'ng-strip-cell'); big.classList.add('ng-strip-big'); c.append(big, NG.el('span', null, lab), NG.el('small', null, sub)); return c; };
  strip.append(
    cell(m('b', null, 'sector', r.sector), 'Sector', 'on the watchlist'),
    cell(m('b', null, 'base', r.base), 'Based in', 'headquarters'),
    cell(NG.mark(NG.el('b', null, String(mapRow.map_sectors)), 'watch_map', 'map_sectors', 'name', r.name), mapRow.map_sectors === 1 ? 'Map sector' : 'Map sectors', 'on the startup map'),
    cell(m('b', null, 'page', String(r.page)), 'Report page', 'full profile'));
  const nav = NG.el('nav', 'ng-pager'); nav.setAttribute('aria-label', 'Other startups');
  const step = (j, label, icon) => {
    const p = rows[(j + rows.length) % rows.length];
    const b = NG.el('button', 'ng-pager-btn'); b.type = 'button';
    const tx = NG.el('span', 'ng-co-txt'); tx.append(NG.el('span', null, label), NG.el('b', null, p.name));
    b.append(NG.icon(icon), NG.logo(p), tx); b.addEventListener('click', () => NG.openStartup(NG.slugOf(p))); return b;
  };
  nav.append(step(i - 1, 'Previous', 'arrow-left'), NG.el('span', 'ng-cap', (i + 1) + ' of ' + rows.length), step(i + 1, 'Next', 'arrow-right'));
  main.append(back, head, strip, nav);

  const side = NG.el('aside', 'ng-su-side');
  const why = NG.el('section', 'ng-card ng-why');
  const rp = NG.el('p', 'ng-cap'); rp.append('From page ', m('b', null, 'page', String(r.page)), ' of the Nigeria AI Landscape Report 2026');
  why.append(NG.el('h3', null, 'Why it’s on the watchlist'), m('p', 'ng-proof', 'proof', r.proof), rp);
  const mapc = NG.el('section', 'ng-card');
  const secs = mapRow.sectors ? mapRow.sectors.split(' · ') : [];
  const sl = NG.el('div', 'ng-chip-row'); sl.dataset.source = 'watch_map';
  secs.forEach(x => sl.append(NG.el('span', 'ng-chip', x)));
  const peers = rows.filter(x => x.sector === r.sector && x.name !== r.name);
  const pl = NG.el('div', 'ng-peers');
  peers.forEach(p => {
    const b = NG.el('button', 'ng-peer'); b.type = 'button';
    const tx = NG.el('span', 'ng-co-txt'); tx.append(NG.el('b', null, p.name), NG.el('span', null, p.base));
    b.append(NG.logo(p), tx, NG.icon('arrow-right')); b.addEventListener('click', () => NG.openStartup(NG.slugOf(p)));
    pl.append(b);
  });
  mapc.append(NG.el('h3', null, 'On the startup map'), secs.length ? sl : NG.el('p', 'ng-cap', 'Not found on the map.'),
    NG.el('h3', 'ng-mt', 'More in ' + r.sector), peers.length ? pl : NG.el('p', 'ng-cap', 'No other watchlist startup is in this sector.'));
  side.append(why, mapc);
  const grid = NG.el('div', 'ng-su'); grid.append(main, side);
  el.replaceChildren(grid);
});

// ---- Global context ----
dash.draw('oxford-line', (el) => {
  const d = NG.ready(el, ['oxford_rank']); if (!d) return;
  const rows = [...d[0]].sort((a, b) => a.year - b.year);
  const W = Math.max(260, el.clientWidth), H = +(el.dataset.h || 240), m = { t: 34, r: 24, b: 30, l: 40 };
  const x = d3.scalePoint().domain(rows.map(r => r.year)).range([m.l, W - m.r]).padding(0.35);
  const y = d3.scaleLinear().domain([160, 50]).range([H - m.b, m.t]);
  const svg = d3.create('svg').attr('width', W).attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
    .attr('aria-label', 'Nigeria’s global rank in the Oxford Government AI Readiness Index: ' + rows.map(r => r.year + ' #' + r.rank).join(', '));
  [60, 100, 140].forEach(v => {
    svg.append('line').attr('x1', m.l).attr('x2', W - m.r).attr('y1', y(v)).attr('y2', y(v)).style('stroke', 'var(--cds-chart-grid)');
    svg.append('text').attr('x', m.l - 8).attr('y', y(v)).attr('dy', '0.32em').attr('text-anchor', 'end').text('#' + v);
  });
  rows.forEach(r => svg.append('text').attr('x', x(r.year)).attr('y', H - 8).attr('text-anchor', 'middle').text(r.year));
  svg.append('path').datum(rows).attr('d', d3.area().x(r => x(r.year)).y0(H - m.b).y1(r => y(r.rank)))
    .style('fill', NG.c0()).style('fill-opacity', 0.12);
  svg.append('path').datum(rows).attr('d', d3.line().x(r => x(r.year)).y(r => y(r.rank)))
    .style('fill', 'none').style('stroke', NG.c0()).style('stroke-width', 2.5).style('stroke-linejoin', 'round');
  const tip = NG.tip(el);
  const g = svg.selectAll('g.pt').data(rows).join('g');
  g.append('circle').attr('cx', r => x(r.year)).attr('cy', r => y(r.rank)).attr('r', 6)
    .style('fill', NG.c0()).style('stroke', 'var(--color-panel)').style('stroke-width', 3);
  g.append('text').attr('class', 'ng-ptlabel').attr('x', r => x(r.year)).attr('y', r => y(r.rank) - 14).attr('text-anchor', 'middle')
    .attr('data-source', 'oxford_rank').attr('data-field', 'rank').attr('data-where', r => NG.where('year', r.year)).text(r => '#' + r.rank);
  g.append('circle').attr('cx', r => x(r.year)).attr('cy', r => y(r.rank)).attr('r', 20).style('fill', 'transparent')
    .on('pointermove', (e, r) => tip.show(e, String(r.year), ['#' + r.rank + ' of 193 countries']))
    .on('pointerleave', () => tip.hide());
  el.replaceChildren(svg.node(), tip.el);
});
dash.draw('africa-body', (tb) => {
  const d = dash.data('africa_scorecard'); if (d.status !== 'ok') { tb.replaceChildren(); return; }
  tb.replaceChildren(...[...d.data].sort((a, b) => b.overall - a.overall).map(r => {
    const tr = NG.el('tr', r.country === 'Nigeria' ? 'is-ng' : '');
    const nm = NG.el('td'); nm.append(NG.el('span', 'ng-strong', r.country)); tr.append(nm);
    ['governance', 'infrastructure', 'talent', 'research', 'investment', 'enterprise'].forEach(k => tr.append(NG.heatCell(r[k])));
    tr.append(NG.td(r.overall.toFixed(1), 'ng-num ng-strong'), NG.td('#' + r.oxford_rank, 'ng-num ng-muted'));
    return tr;
  }));
});

// ---- Tabs and controls (listen and toggle only) ----
(function () {
  // Light and dark: start on the reader's own theme; the switch in the top bar overrides it.
  const root = document.querySelector('.ng');
  const probe = document.querySelector('.ng-probe');
  const hostDark = () => {
    if (!probe) return false;
    const m = getComputedStyle(probe).color.match(/[0-9.]+/g);
    if (!m) return false;
    return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) > 128;
  };
  let chosen = null;
  try { chosen = window.localStorage.getItem('ng-theme'); } catch (e) { chosen = null; }
  const setTheme = (t) => {
    if (!root) return;
    root.classList.toggle('is-dark', t === 'dark'); root.classList.toggle('is-light', t !== 'dark');
    document.querySelectorAll('.ng-theme-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === t ? 'true' : 'false'));
  };
  setTheme(chosen === 'dark' || chosen === 'light' ? chosen : (hostDark() ? 'dark' : 'light'));
  document.querySelectorAll('.ng-theme-btn').forEach(b => b.addEventListener('click', () => {
    chosen = b.dataset.theme; setTheme(chosen);
    try { window.localStorage.setItem('ng-theme', chosen); } catch (e) { /* the choice lasts this visit */ }
  }));
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!chosen) setTimeout(() => setTheme(hostDark() ? 'dark' : 'light'), 50); });
  const ids = [...document.querySelectorAll('.ng-panel')].map(p => p.id);
  const lift = () => { if (root && root.getBoundingClientRect().top < 0 && root.scrollIntoView) root.scrollIntoView({ block: 'start' }); };
  NG.openTab = (id) => {
    if (!ids.includes(id)) id = ids[0];
    document.querySelectorAll('.ng-panel').forEach(p => { p.hidden = p.id !== id; });
    const tabFor = id === 'startup' ? 'startups' : id;
    document.querySelectorAll('.ng-tab').forEach(b => {
      const on = b.dataset.tab === tabFor;
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.toggle('is-on', on);
    });
    NG.tab = id;
    try { dash.setLink(id === 'startup' && NG.suSel ? 'startup-' + NG.suSel : id); } catch (e) { /* links are optional */ }
  };
  NG.openStartup = (slug) => {
    NG.suSel = slug;
    if (NG.tab === 'startup') { dash.draw('startup-page'); try { dash.setLink('startup-' + slug); } catch (e) { /* optional */ } }
    else NG.openTab('startup');
    lift();
  };
  const tabs = [...document.querySelectorAll('.ng-tab')];
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => NG.openTab(b.dataset.tab));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      NG.openTab(n.dataset.tab); n.focus();
    });
  });
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => { NG.openTab(b.dataset.goto); lift(); }));
  const h = decodeURIComponent((location.hash || '').slice(1));
  if (h.startsWith('startup-')) { NG.suSel = h.slice(8); NG.openTab('startup'); }
  else {
    const target = h && document.getElementById(h);
    const panel = target && (target.classList.contains('ng-panel') ? target : target.closest('.ng-panel'));
    NG.openTab(panel ? panel.id : ids[0]);
  }

  document.querySelectorAll('#st-zone').forEach(s => s.addEventListener('change', () => { NG.st.zone = s.value; dash.draw('states-body'); }));
  document.querySelectorAll('#st-sort').forEach(s => s.addEventListener('change', () => { NG.st.sort = s.value; dash.draw('states-body'); }));
  document.querySelectorAll('#st-q').forEach(s => s.addEventListener('input', () => { NG.st.q = s.value; dash.draw('states-body'); }));
  document.querySelectorAll('#su-sector').forEach(s => s.addEventListener('change', () => { NG.suSector = s.value; dash.draw('watch-body'); }));
  document.querySelectorAll('#su-q').forEach(s => s.addEventListener('input', () => { NG.suQ = s.value; dash.draw('watch-body'); }));
  const setAll = (on) => {
    NG.mapAll = on;
    document.querySelectorAll('#map-more').forEach(b => { b.hidden = on; });
    document.querySelectorAll('#map-less').forEach(b => { b.hidden = !on; });
    dash.draw('map-chart');
  };
  document.querySelectorAll('#map-more').forEach(b => b.addEventListener('click', () => setAll(true)));
  document.querySelectorAll('#map-less').forEach(b => b.addEventListener('click', () => setAll(false)));
  let wasAll = false, wasTab = 'overview';
  let wasTheme = null;
  window.addEventListener('beforeprint', () => {
    wasAll = NG.mapAll; wasTab = NG.tab; setAll(true);
    if (root && wasTheme === null) { wasTheme = root.classList.contains('is-dark') ? 'dark' : 'light'; setTheme('light'); }
    document.querySelectorAll('.ng-panel').forEach(p => { p.hidden = false; });
  });
  window.addEventListener('afterprint', () => { setAll(wasAll); NG.openTab(wasTab); if (wasTheme) { setTheme(wasTheme); wasTheme = null; } });
})();

(function () {
  const NG = window.NG = window.NG || {};
  NG.st = { zone: '', sort: 'composite', q: '', sel: null };
  NG.mapAll = false; NG.mapSel = null; NG.suSector = ''; NG.suQ = ''; NG.suSel = null; NG.tab = 'overview';
  // Series colours are the logo's own (iris, magenta, blue), set per theme in the page's CSS.
  NG.c0 = () => 'var(--ng-a)';
  NG.c1 = () => 'var(--ng-b)';
  NG.c2 = () => 'var(--ng-c)';
  NG.mix = (p, c) => `color-mix(in oklab, ${c || NG.c0()} ${p}%, var(--color-panel))`;
  NG.where = (col, val) => encodeURIComponent(col) + '=' + encodeURIComponent(String(val));
  NG.el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  NG.mark = (e, source, field, key, val) => { e.dataset.source = source; e.dataset.field = field; if (key) e.dataset.where = NG.where(key, val); return e; };
  NG.pct = (v) => (Math.round(v * 10) / 10) + '%';
  // One stroke icon set, drawn as SVG (no glyphs standing in for icons).
  NG.ICONS = {
    'arrow-right': 'M5 12h14M13 6l6 6-6 6',
    'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
    'arrow-up-right': 'M7 17 17 7M9 7h8v8',
    'trend-up': 'M4 16l6-6 4 4 6-7M15 7h5v5',
  };
  NG.icon = (name, cls) => {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ng-i' + (cls ? ' ' + cls : ''));
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', NG.ICONS[name] || ''); s.append(p);
    return s;
  };

  // Startup logos and links come from data: only uploaded images and web links are used.
  NG.safeImg = (u) => (typeof u === 'string' && (u.startsWith('/assets/logos/') || u.startsWith('data:image/'))) ? u : null;
  NG.safeUrl = (u) => (typeof u === 'string' && (u.startsWith('https://') || u.startsWith('http://'))) ? u : null;
  NG.initials = (n) => String(n).split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  NG.slugOf = (r) => r.slug || String(r.name).toLowerCase().split(' ').join('-');
  NG.logo = (r, size) => {
    const box = NG.el('span', 'ng-logo' + (size ? ' ng-logo-' + size : ''));
    const mono = () => { box.replaceChildren(NG.el('b', null, NG.initials(r.name))); box.classList.add('is-mono'); box.style.color = NG.c0(); };
    const src = NG.safeImg(r.logo);
    if (src) { const img = NG.el('img'); img.alt = r.name + ' logo'; img.decoding = 'async'; img.addEventListener('error', mono); img.src = src; box.append(img); }
    else mono();
    return box;
  };

  // Sequential steps of the brand hue. Heat: pillar scores 1–5. Bands: composite score.
  NG.HEAT = [0, 16, 32, 52, 74, 100];
  NG.BANDS = [
    { tier: 'Foundational', range: '5–9', lo: 5, hi: 9, mix: 32 },
    { tier: 'Nascent to emerging', range: '10–12', lo: 10, hi: 12, mix: 52 },
    { tier: 'Emerging', range: '13–17', lo: 13, hi: 17, mix: 74 },
    { tier: 'High maturity', range: '18–24', lo: 18, hi: 24, mix: 100 },
  ];
  NG.band = (c) => c == null ? null : (NG.BANDS.find(b => c >= b.lo && c <= b.hi) || (c >= 25 ? { tier: 'Advanced', mix: 100 } : NG.BANDS[0]));
  NG.ink = (p) => p >= 70 ? '#fff' : 'var(--color-fg)';

  NG.ready = (el, ids) => {
    const ds = ids.map(id => dash.data(id));
    if (ds.some(d => d.status === 'loading')) { el.classList.add('dash-skeleton'); return null; }
    el.classList.remove('dash-skeleton');
    const bad = ds.find(d => d.status !== 'ok');
    if (bad) {
      if (bad.status === 'error' || bad.status === 'missing') el.replaceChildren(NG.el('div', 'ng-err', 'This part couldn’t load its data.'));
      else el.replaceChildren(document.createTextNode('—'));
      return null;
    }
    return ds.map(d => d.data);
  };

  NG.tip = (host) => {
    const t = NG.el('div', 'ng-tip'); t.hidden = true;
    return {
      el: t,
      show(evt, title, lines) {
        t.replaceChildren(NG.el('b', null, title), ...lines.map(l => NG.el('span', null, l)));
        t.hidden = false;
        const r = host.getBoundingClientRect();
        const w = t.offsetWidth, h = t.offsetHeight;
        let x = evt.clientX - r.left + 14, y = evt.clientY - r.top + 16;
        if (x + w > host.clientWidth) x = Math.max(0, evt.clientX - r.left - w - 14);
        if (y + h > host.clientHeight + 24) y = Math.max(0, evt.clientY - r.top - h - 12);
        t.style.left = x + 'px'; t.style.top = y + 'px';
      },
      hide() { t.hidden = true; }
    };
  };

  // Ranked bars: label and value above a rounded bar; highlighted rows in the brand colour.
  NG.bars = (el, o) => {
    const tip = NG.tip(el);
    const max = o.max != null ? o.max : (Math.max(...o.rows.map(o.val)) || 1);
    const list = NG.el('div', 'ng-bars'); list.setAttribute('role', 'list');
    o.rows.forEach((r, i) => {
      const hl = o.hl ? o.hl(r, i) : true;
      const row = NG.el('div', 'ng-bar' + (hl ? ' is-hl' : '')); row.setAttribute('role', 'listitem');
      const top = NG.el('div', 'ng-bar-top');
      const val = NG.mark(NG.el('span', 'ng-bar-val', o.fmt(o.val(r))), o.source, o.field, o.key, r[o.key]);
      top.append(NG.el('span', 'ng-bar-label', o.label(r)), val);
      const track = NG.el('div', 'ng-bar-track');
      const fill = NG.el('div', 'ng-bar-fill');
      fill.style.width = Math.max(1.2, (o.val(r) / max) * 100) + '%';
      fill.style.background = o.color ? o.color(r, i) : (hl ? NG.c0() : 'var(--ng-quiet)');
      track.append(fill);
      if (o.ref != null) { const ref = NG.el('div', 'ng-bar-ref'); ref.style.left = (o.ref / max * 100) + '%'; track.append(ref); }
      row.append(top, track);
      if (o.onClick) {
        row.classList.add('is-click'); row.tabIndex = 0;
        if (o.selected && o.selected(r)) row.classList.add('is-sel');
        row.addEventListener('click', () => o.onClick(r));
        row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onClick(r); } });
      }
      row.addEventListener('pointermove', (e) => tip.show(e, o.label(r), o.tip ? o.tip(r) : [o.fmt(o.val(r))]));
      row.addEventListener('pointerleave', () => tip.hide());
      list.append(row);
    });
    el.replaceChildren(list, tip.el);
  };

  // Part-to-whole: one segmented bar plus a legend that carries every value.
  NG.stack = (el, o) => {
    const tip = NG.tip(el);
    const bar = NG.el('div', 'ng-stack'); bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', o.rows.map(r => o.label(r) + ' ' + o.fmt(o.val(r))).join(', '));
    const legend = NG.el('ul', 'ng-legend');
    o.rows.forEach((r, i) => {
      const c = o.color(r, i);
      const seg = NG.el('div', 'ng-seg'); seg.style.flexGrow = String(o.val(r)); seg.style.background = c;
      seg.addEventListener('pointermove', (e) => tip.show(e, o.label(r), o.tip ? o.tip(r) : [o.fmt(o.val(r))]));
      seg.addEventListener('pointerleave', () => tip.hide());
      bar.append(seg);
      const li = NG.el('li'); const sw = NG.el('i'); sw.style.background = c;
      li.append(sw, NG.el('span', null, o.label(r)), NG.mark(NG.el('b', null, o.fmt(o.val(r))), o.source, o.field, o.key, r[o.key]));
      legend.append(li);
    });
    el.replaceChildren(bar, legend, tip.el);
  };

  // A heat chip for a 1–5 score.
  NG.heat = (v) => {
    const s = NG.el('span', 'ng-heat', v == null ? '–' : String(v));
    if (v != null) { const p = NG.HEAT[v] || 0; s.style.background = NG.mix(p); s.style.color = NG.ink(p); }
    return s;
  };
  NG.heatCell = (v) => { const td = NG.el('td', 'ng-c'); td.append(NG.heat(v)); return td; };
  NG.td = (text, cls) => NG.el('td', cls, text);
  NG.barCell = (v, max, fmt, color) => {
    const td = NG.el('td'); const w = NG.el('div', 'ng-cellbar');
    const t = NG.el('div', 'ng-cellbar-track'); const b = NG.el('div', 'ng-cellbar-fill');
    b.style.background = color || NG.c0(); b.style.width = Math.max(3, v / max * 100) + '%';
    t.append(b); w.append(NG.el('span', null, fmt(v)), t); td.append(w); return td;
  };
  NG.segs = (v, max) => {
    const m = NG.el('span', 'ng-segs'); m.setAttribute('aria-hidden', 'true');
    for (let i = 1; i <= (max || 5); i++) { const s = NG.el('i'); if (v != null && i <= v) s.style.background = NG.c0(); m.append(s); }
    return m;
  };

  // Tile map: one square per state, placed roughly where it sits in Nigeria.
  NG.TILES = [
    ['Sokoto', 'SOK', 0, 2], ['Katsina', 'KAT', 0, 3], ['Jigawa', 'JIG', 0, 4], ['Yobe', 'YOB', 0, 5], ['Borno', 'BOR', 0, 6],
    ['Kebbi', 'KEB', 1, 1], ['Zamfara', 'ZAM', 1, 2], ['Kano', 'KAN', 1, 3], ['Bauchi', 'BAU', 1, 4], ['Gombe', 'GOM', 1, 5], ['Adamawa', 'ADA', 1, 6],
    ['Niger', 'NIG', 2, 2], ['Kaduna', 'KAD', 2, 3], ['Plateau', 'PLA', 2, 4], ['Taraba', 'TAR', 2, 5],
    ['Oyo', 'OYO', 3, 0], ['Kwara', 'KWA', 3, 1], ['FCT', 'FCT', 3, 2], ['Nasarawa', 'NAS', 3, 3], ['Benue', 'BEN', 3, 4],
    ['Ogun', 'OGU', 4, 0], ['Osun', 'OSU', 4, 1], ['Ekiti', 'EKI', 4, 2], ['Kogi', 'KOG', 4, 3], ['Enugu', 'ENU', 4, 4],
    ['Lagos', 'LAG', 5, 0], ['Ondo', 'OND', 5, 1], ['Edo', 'EDO', 5, 2], ['Anambra', 'ANA', 5, 3], ['Ebonyi', 'EBO', 5, 4], ['Cross River', 'CRV', 5, 5],
    ['Delta', 'DEL', 6, 2], ['Imo', 'IMO', 6, 3], ['Abia', 'ABI', 6, 4], ['Akwa Ibom', 'AKW', 6, 5],
    ['Bayelsa', 'BAY', 7, 2], ['Rivers', 'RIV', 7, 3],
  ];
})();

// ---- Values worked out from the report's tables ----
dash.calc('oxford_change', {
  inputs: ['oxford_rank'],
  title: 'Places gained in the Oxford index since 2022',
  description: 'Earliest rank minus latest rank in the Oxford Government AI Readiness Index.',
  fn: (ranks) => { const s = [...ranks].sort((a, b) => a.year - b.year); return s[0].rank - s[s.length - 1].rank; }
});
dash.calc('state_tiers', {
  inputs: ['states'],
  title: 'States by maturity band',
  description: 'Scored states counted by composite score, using the bands in the report’s map legend.',
  fn: (states) => {
    const bands = [
      { tier: 'Foundational', range: '5–9', lo: 5, hi: 9 },
      { tier: 'Nascent to emerging', range: '10–12', lo: 10, hi: 12 },
      { tier: 'Emerging', range: '13–17', lo: 13, hi: 17 },
      { tier: 'High maturity', range: '18–24', lo: 18, hi: 24 },
    ];
    const scored = states.filter(s => s.composite != null);
    return bands.map(b => ({ tier: b.tier, range: b.range, states: scored.filter(s => s.composite >= b.lo && s.composite <= b.hi).length }));
  }
});
dash.calc('state_summary', {
  inputs: ['states'],
  title: 'State scorecard summary',
  description: 'How many states have a score, and how many score 5–9 (foundational).',
  fn: (states) => {
    const scored = states.filter(s => s.composite != null);
    return [{ scored: scored.length, unscored: states.length - scored.length, foundational: scored.filter(s => s.composite <= 9).length }];
  }
});
dash.calc('pillar_avg', {
  inputs: ['states'],
  title: 'Average state score by pillar',
  description: 'Mean pillar score (1–5) across states that have a score, rounded to two decimals.',
  fn: (states) => {
    const scored = states.filter(s => s.composite != null);
    const mean = (k) => Math.round(scored.reduce((a, s) => a + s[k], 0) / scored.length * 100) / 100;
    return [['Talent', 'talent'], ['Infrastructure', 'infrastructure'], ['Investment', 'investment'], ['Regulation', 'regulation'], ['Adoption', 'adoption']]
      .map(([pillar, k]) => ({ pillar, avg: mean(k) }));
  }
});
dash.calc('map_counts', {
  inputs: ['startup_map'],
  title: 'AI companies per sector',
  description: 'Companies listed under each sector of the report’s startup map.',
  fn: (map) => {
    const m = new Map();
    map.forEach(r => m.set(r.sector, (m.get(r.sector) || 0) + 1));
    return [...m].map(([sector, listings]) => ({ sector, listings })).sort((a, b) => b.listings - a.listings || a.sector.localeCompare(b.sector));
  }
});
dash.calc('watch_totals', {
  inputs: ['startups'],
  title: 'Watchlist totals',
  description: 'Startups on the report’s watchlist, and how many sectors they cover.',
  fn: (startups) => [{ startups: startups.length, sectors: new Set(startups.map(r => r.sector)).size }]
});
dash.calc('watch_map', {
  inputs: ['startups', 'startup_map'],
  title: 'Watchlist startups on the startup map',
  description: 'For each watchlist startup, the startup-map sectors it is listed under (company names matched ignoring case).',
  fn: (startups, map) => startups.map(s => {
    const secs = [...new Set(map.filter(m => String(m.company).toLowerCase() === String(s.name).toLowerCase()).map(m => m.sector))].sort();
    return { name: s.name, map_sectors: secs.length, sectors: secs.join(' · ') };
  })
});
dash.calc('map_totals', {
  inputs: ['startup_map'],
  title: 'Startup map totals',
  description: 'Distinct companies and sectors on the report’s startup map.',
  fn: (map) => [{ companies: new Set(map.map(r => r.company)).size, sectors: new Set(map.map(r => r.sector)).size, listings: map.length }]
});

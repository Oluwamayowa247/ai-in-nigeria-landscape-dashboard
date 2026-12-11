// A small stand-in for the dashboard runtime the page was built on.
// It serves the report's tables from data.js, works out derived values,
// redraws charts when a tab opens or the window resizes, and keeps a link per tab.
(function () {
  const DATA = window.NG_DATA || {};
  const calcs = {};
  const draws = {};
  const cache = {};

  function data(id) {
    if (Object.prototype.hasOwnProperty.call(DATA, id)) return { status: 'ok', data: DATA[id] };
    const c = calcs[id];
    if (c) {
      if (!(id in cache)) {
        try { cache[id] = c.fn(...c.inputs.map((i) => data(i).data)); }
        catch (e) { console.error('calc ' + id, e); return { status: 'error', data: [] }; }
      }
      return { status: 'ok', data: cache[id] };
    }
    return { status: 'missing', data: [] };
  }

  function draw(name, fn) {
    if (fn) draws[name] = fn;
    const f = draws[name];
    if (!f) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      if (el.closest('[hidden]')) return;
      try { f(el); } catch (e) { console.error('draw ' + name, e); }
    });
  }
  const drawAll = () => Object.keys(draws).forEach((n) => draw(n));

  function setLink(id) {
    if (window.history && history.replaceState) history.replaceState(null, '', '#' + id);
    setTimeout(drawAll, 0);
  }

  window.dash = { data, calc: (id, o) => { calcs[id] = o; }, draw, setLink };

  let t = null;
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(t);
    t = setTimeout(drawAll, 150);
  });
})();

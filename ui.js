/* Drawing and control helpers shared by every interactive figure. */
const U = (() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  let uid = 0;
  const VIZ = {};
  const f2 = v => Number.isFinite(v) ? (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en') : v.toFixed(2)) : 'n/a';
  const pct = v => Number.isFinite(v) ? Math.round(v * 100) + '%' : 'n/a';

  function slider(p, o) {
    const id = 's' + ++uid, box = el('div', 'ctl', `<label for="${id}">${o.label}</label><output for="${id}"></output><input id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.step || 1}">`);
    const inp = box.querySelector('input'), out = box.querySelector('output'), show = () => out.textContent = (o.fmt || (v => v))(+inp.value);
    inp.value = o.val; show(); inp.addEventListener('input', () => { show(); o.on(+inp.value); }); p.append(box);
    return { get v() { return +inp.value; }, set(v) { inp.value = v; show(); }, box };
  }
  function btn(p, label, fn, cls = '') { const b = el('button', 'btn ' + cls, label); b.type = 'button'; b.addEventListener('click', () => fn(b)); p.append(b); return b; }
  function seg(p, label, opts, val, fn) {
    const box = el('div', 'seg'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', label); let cur = val;
    const paint = () => box.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', opts[i][0] === cur));
    opts.forEach(([v, t]) => { const b = el('button', '', t); b.type = 'button'; b.addEventListener('click', () => { cur = v; paint(); fn(v); }); box.append(b); });
    p.append(box); paint(); return { get v() { return cur; }, set(v) { cur = v; paint(); } };
  }
  const row = (p, cls = 'row') => { const r = el('div', cls); p.append(r); return r; };
  function read(p) { const r = el('div', 'read'); r.setAttribute('aria-live', 'polite'); p.append(r); return items => { r.innerHTML = items.map(([k, v, t]) => `<div${t ? ` class="${t}"` : ''}><b>${v}</b><span>${k}</span></div>`).join(''); }; }
  function say(p) { const r = el('p', 'say'); r.setAttribute('aria-live', 'polite'); p.append(r); return t => r.innerHTML = t; }
  const key = (p, items) => { const k = el('div', 'key', items.map(([c, t]) => `<span><i class="${c}"></i>${t}</span>`).join('')); p.append(k); return k; };

  /* A responsive SVG chart. draw(c) returns SVG markup; c.x and c.y map data to pixels. */
  function chart(p, o) {
    const box = el('div', 'chart'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', o.label); box.append(svg); p.append(box);
    let c = null;
    const draw = () => {
      const W = box.clientWidth; if (!W) return; const H = typeof o.h === 'function' ? o.h(W) : o.h || 300, m = { l: o.yl === null ? 12 : 44, r: 12, t: 14, b: o.xl === null ? 12 : 42, ...o.m };
      const xd = typeof o.xd === 'function' ? o.xd() : o.xd, yd = typeof o.yd === 'function' ? o.yd() : o.yd;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
      const x = v => m.l + (v - xd[0]) / (xd[1] - xd[0]) * (W - m.l - m.r), y = v => H - m.b - (v - yd[0]) / (yd[1] - yd[0]) * (H - m.t - m.b);
      const id = 'c' + (svg._id ||= ++uid);
      c = { x, y, W, H, m, xd, yd, clip: `clip-path="url(#${id})"`, ix: px => xd[0] + (px - m.l) / (W - m.l - m.r) * (xd[1] - xd[0]), iy: py => yd[0] + (H - m.b - py) / (H - m.t - m.b) * (yd[1] - yd[0]),
        path: (pts, cls) => `<path class="${cls}" clip-path="url(#${id})" d="${pts.map((q, i) => (i ? 'L' : 'M') + x(q[0]).toFixed(1) + ' ' + Math.max(-2e4, Math.min(2e4, y(q[1]))).toFixed(1)).join('')}"/>`,
        dot: (a, b, cls, r = 5) => `<circle class="${cls}" cx="${x(a).toFixed(1)}" cy="${y(b).toFixed(1)}" r="${r}"/>`,
        line: (a, b, a2, b2, cls) => `<line class="${cls}" clip-path="url(#${id})" x1="${x(a)}" y1="${y(b)}" x2="${x(a2)}" y2="${y(b2)}"/>`,
        text: (a, b, t, cls = 'lab', an = 'middle', dx = 0, dy = 0) => `<text class="${cls}" x="${x(a) + dx}" y="${y(b) + dy}" text-anchor="${an}">${t}</text>`,
        rect: (a, b, a2, b2, cls, st = '') => `<rect class="${cls}" ${st} x="${Math.min(x(a), x(a2))}" y="${Math.min(y(b), y(b2))}" width="${Math.abs(x(a2) - x(a))}" height="${Math.abs(y(b2) - y(b))}"/>` };
      let g = `<defs><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>`;
      const tk = (d, n) => { const s = (d[1] - d[0]) / n, e = 10 ** Math.floor(Math.log10(s)), k = [1, 2, 5, 10].map(q => q * e).find(q => q >= s * .99), r = []; for (let v = Math.ceil(d[0] / k - 1e-9) * k; v <= d[1] + 1e-9; v += k) r.push(+v.toFixed(6)); return r; };
      if (o.yl !== null) { for (const t of o.yt || tk(yd, 4)) g += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text class="tick" x="${m.l - 7}" y="${y(t) + 4}" text-anchor="end">${(o.yf || (v => v))(t)}</text>`; }
      if (o.xl !== null) { for (const t of o.xt || tk(xd, W < 420 ? 4 : 6)) g += `<text class="tick" x="${x(t)}" y="${H - m.b + 17}" text-anchor="middle">${(o.xf || (v => v))(t)}</text>`; g += `<line class="axis" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/><text class="axl" x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle">${o.xl}</text>`; }
      if (o.yl) g += `<text class="axl" x="${m.l}" y="${m.t - 3}" text-anchor="start">${o.yl}</text>`;
      svg.innerHTML = g + o.draw(c);
    };
    if (o.yl) o.m = { t: 24, ...o.m };
    if (o.drag || o.tap) {
      const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * c.W / r.width, (e.clientY - r.top) * c.H / r.height]; };
      let hold = -1; const near = e => { const [px, py] = pos(e); let b = -1, bd = 26; (o.drag ? o.drag.points() : []).forEach((q, i) => { const d = Math.hypot(c.x(q[0]) - px, c.y(q[1]) - py); if (d < bd) { bd = d; b = i; } }); return b; };
      svg.addEventListener('touchstart', e => { if (o.drag && near(e.touches[0]) >= 0) e.preventDefault(); }, { passive: false });
      svg.addEventListener('pointerdown', e => { hold = near(e); if (hold >= 0) { svg.setPointerCapture(e.pointerId); e.preventDefault(); } });
      svg.addEventListener('pointermove', e => { if (hold < 0) { svg.style.cursor = near(e) >= 0 ? 'grab' : o.tap ? 'crosshair' : ''; return; } const [px, py] = pos(e); o.drag.move(hold, Math.max(c.xd[0], Math.min(c.xd[1], c.ix(px))), Math.max(c.yd[0], Math.min(c.yd[1], c.iy(py)))); });
      svg.addEventListener('pointerup', () => hold = -1); svg.addEventListener('pointercancel', () => hold = -1);
      if (o.tap) svg.addEventListener('click', e => { if (near(e) >= 0 && o.drag) return; const [px, py] = pos(e); const a = c.ix(px), b = c.iy(py); if (a >= c.xd[0] && a <= c.xd[1] && b >= c.yd[0] && b <= c.yd[1]) o.tap(a, b); });
    }
    const ro = new ResizeObserver(draw); ro.observe(box); return { draw, box };
  }
  const curve = (f, a, b, n = 160) => ML.range(a, b, n).map(x => [x, f(x)]);
  const mount = root => root.querySelectorAll('[data-viz]').forEach(n => { try { VIZ[n.dataset.viz](n); } catch (e) { console.error(n.dataset.viz, e); n.append(el('p', 'say', 'This figure could not start. Reload the page to try again.')); } });
  return { el, slider, btn, seg, row, read, say, key, chart, curve, f2, pct, VIZ, mount };
})();

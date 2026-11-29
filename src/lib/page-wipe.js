/*
 * Per-page wipes for page changes (approved in the "Katou Page Transitions" mockup).
 *
 * Navigation already uses a cross-document view transition (site.css). On arrival this drives its
 * snapshots with one signature per destination page:
 *   Home     a slanted slab sweeps along the left shelf
 *   Works    a wall rises through a slanted horizontal edge
 *   Clients  a diagonal fan toward the bottom-left corner
 *   Pricing  a diamond iris with a turn
 *   Terms    unrolls from the centre line
 *   Contact  blooms out of the Contact button
 * Going forward the old page wipes away; going back (to a page earlier in the nav) the page you return
 * to wipes in over it. Lime and gold ribbons trail the edge, the page underneath parallaxes and dims,
 * and the nav highlight slides and stretches to the new item. Only uniform scaling is used.
 * Pages outside the nav, reduced motion and browsers without view transitions keep the plain fade.
 * On the cheaper effects tier (fx-lite: no GPU or a slow device) the same signature runs as a short slide and
 * fade of the page snapshot only: no clipping, ribbons, dimming filter or nav slide, so the compositor does the work.
 */
(() => {
const html = document.documentElement;
const ORDER = ['home', 'works', 'clients', 'pricing', 'terms', 'contact'];
const PATHS = { '/': 'home', '/works': 'works', '/clients': 'clients', '/pricing': 'pricing', '/terms': 'terms', '/contact': 'contact' };
const pageOf = (path) => PATHS[path.replace(/\/+$/, '') || '/'];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const bez = (x1, y1, x2, y2) => (t) => {
  if (t <= 0) return 0; if (t >= 1) return 1;
  let lo = 0, hi = 1, m = .5;
  for (let i = 0; i < 30; i++) { m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
  m = (lo + hi) / 2; return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
};
const easeWipe = bez(.76, 0, .24, 1);

const D = 1150; // wipe length, ms
const STEPS = 56;

function signatures(W, H, btn) {
  // rect ∩ {nx*x + ny*y <= s}
  const hp = (nx, ny, s) => {
    const R = [[0, 0], [W, 0], [W, H], [0, H]], out = [];
    for (let i = 0; i < 4; i++) {
      const a = R[i], b = R[(i + 1) % 4], da = nx * a[0] + ny * a[1] - s, db = nx * b[0] + ny * b[1] - s;
      if (da <= 0) out.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  const LH = H * .218, LV = W * .0893, SK = W * .0578;
  const B = btn || new DOMRect(W - 180, -50, 150, 40);
  return {
    home: { shape: (q) => hp(1, LH / H, (W + LH) * (1 - q)), top: (q) => ({ x: -.2 * W * q, s: 1 - .05 * q }), bot: (r) => ({ x: .1 * W * r, s: 1 - .06 * r }), rib: [['#c6f432', .05], ['#f3c443', .095]] },
    works: { shape: (q) => hp(LV / W, 1, (H + LV) * (1 - q)), top: (q) => ({ y: -.14 * H * q, s: 1 - .04 * q }), bot: (r) => ({ y: .09 * H * r, s: 1 - .05 * r }), rib: [['#c6f432', .055], ['#f3c443', .1]] },
    clients: { shape: (q) => hp(1, -.7, W - q * (W + .7 * H)), top: (q) => ({ x: -.12 * W * q, y: .07 * H * q }), bot: (r) => ({ x: .08 * W * r, y: -.05 * H * r, s: 1 - .05 * r }), rib: [['#ff5b34', .04], ['#f3c443', .075]] },
    pricing: {
      shape: (q, d) => { const cx = W / 2, cy = H / 2, rx = W * (1 - q), ry = H * (1 - q), a = d * q * .55, c = Math.cos(a), s = Math.sin(a);
        return [[0, -ry], [rx, 0], [0, ry], [-rx, 0]].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]); },
      top: (q, d) => ({ s: 1 - .14 * q, rot: d * 10 * q }), bot: (r) => ({ s: 1 + .1 * r }), rib: [['#c6f432', .04], ['#f3c443', .075]] },
    terms: {
      shape: (q) => { const cx = W / 2, hw = (W / 2 + SK) * (1 - q); return [[cx - hw + SK, 0], [cx + hw + SK, 0], [cx + hw - SK, H], [cx - hw - SK, H]]; },
      top: (q) => ({ s: 1 - .08 * q }), bot: (r) => ({ s: 1 + .06 * r }), rib: [['#f3c443', .04], ['#eef1f6', .08]] },
    contact: {
      bloom: true,
      shape: (q) => { const L = lerp(0, B.left, q), Tt = lerp(0, B.top, q), R = lerp(W, B.right, q), Bb = lerp(H, B.bottom, q); return [[L, Tt], [R, Tt], [R, Bb], [L, Bb]]; },
      top: (q) => ({ x: .06 * W * q, y: -.1 * H * q, s: 1 - .12 * q, o: '100% 0' }), bot: (r) => ({ s: 1 - .06 * r }), rib: [['#f4b590', .05], ['#eef1f6', .09]] },
  };
}
const pts = (p) => p.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',');
const poly = (p) => (p.length < 3 ? 'polygon(0px 0px,0px 0px,0px 0px)' : `polygon(${pts(p)})`);
// the strip between two shapes: where a ribbon shows just outside the moving edge
const band = (outer, inner) => {
  if (outer.length < 3) return 'polygon(0px 0px,0px 0px,0px 0px)';
  if (inner.length < 3) return poly(outer);
  const o0 = `${outer[0][0].toFixed(1)}px ${outer[0][1].toFixed(1)}px`, i0 = `${inner[0][0].toFixed(1)}px ${inner[0][1].toFixed(1)}px`;
  return `polygon(evenodd,${pts(outer)},${o0},${pts(inner)},${i0},${o0})`;
};
const tf = (o) => `translate(${(o.x || 0).toFixed(1)}px,${(o.y || 0).toFixed(1)}px) rotate(${(o.rot || 0).toFixed(2)}deg) scale(${(o.s || 1).toFixed(4)})`;

/* ---------- the nav highlight slides and stretches from the old item to the new one ---------- */
function slidePill(from, to) {
  const nav = document.querySelector('.bar .nav');
  if (!nav || nav.offsetParent === null) return;
  const navBox = nav.getBoundingClientRect();
  const scale = navBox.width / (nav.offsetWidth || navBox.width) || 1;
  const slot = (p) => {
    const a = document.querySelector(`.bar [data-p="${p}"]`); if (!a) return null;
    const r = a.getBoundingClientRect(); return { x: (r.left - navBox.left) / scale, w: r.width / scale };
  };
  const s0 = slot(from), s1 = slot(to); if (!s0 || !s1) return;
  const pill = document.createElement('i');
  pill.className = 'nav-slide';
  nav.append(pill);
  html.classList.add('vt-pill');
  const c0 = s0.x + s0.w / 2, c1 = s1.x + s1.w / 2;
  const frames = Array.from({ length: 31 }, (_, i) => {
    const p = easeWipe(i / 30), cc = lerp(c0, c1, p), ww = lerp(s0.w, s1.w, p) + Math.abs(c1 - c0) * .38 * Math.sin(Math.PI * p);
    // on Contact the lime fades so the button reads as an outline, as before
    const op = to === 'contact' ? 1 - clamp((p - .6) / .4) : from === 'contact' ? clamp(p / .4) : 1;
    return { left: `${(cc - ww / 2).toFixed(1)}px`, width: `${ww.toFixed(1)}px`, opacity: op };
  });
  const run = pill.animate(frames, { duration: 800, delay: 260, easing: 'linear', fill: 'both' });
  setTimeout(() => html.classList.add('vt-pill-on'), 260 + 400);
  run.finished.catch(() => undefined).finally(() => { pill.remove(); html.classList.remove('vt-pill', 'vt-pill-on'); });
}

/* ---------- arrival ---------- */
function fromPath() {
  try {
    const nav = window.navigation;
    const url = nav?.activation?.from?.url; if (url) return new URL(url).pathname;
  } catch (err) { /* fall back below */ }
  try { return sessionStorage.getItem('nk-from'); } catch (err) { return null; }
}
addEventListener('pageswap', (e) => { if (e.viewTransition) try { sessionStorage.setItem('nk-from', location.pathname); } catch (err) { /* ignore */ } });

addEventListener('pagereveal', (e) => {
  const vt = e.viewTransition;
  if (!vt) return;
  const to = pageOf(location.pathname), fp = fromPath(), from = fp ? pageOf(fp) : undefined;
  if (!to || !from || to === from) return; // keep the plain fade
  const dir = ORDER.indexOf(to) > ORDER.indexOf(from) ? 1 : -1;
  const W = innerWidth, H = innerHeight;
  const btnEl = document.querySelector('.bar-right [data-p="contact"]');
  const burger = document.querySelector('#burger');
  const btnBox = btnEl && btnEl.offsetParent !== null ? btnEl.getBoundingClientRect() : burger ? burger.getBoundingClientRect() : null;
  const S = signatures(W, H, btnBox)[to];
  const topIn = dir < 0 || !!S.bloom; // going back, the page you return to wipes in over the other
  html.classList.add('vt-wipe', topIn ? 'vt-new-top' : 'vt-old-top');
  html.style.setProperty('--e-dir', String(dir));
  if (html.classList.contains('fx-lite')) {
    vt.ready.then(() => {
      const q0 = topIn ? 1 : 0, q1 = topIn ? 0 : 1, t0 = S.top(q0, dir), t1 = S.top(q1, dir);
      html.animate([{ transform: tf(t0), transformOrigin: t0.o || '50% 50%', opacity: 1 - q0 }, { transform: tf(t1), transformOrigin: t1.o || '50% 50%', opacity: 1 - q1 }],
        { duration: 560, easing: 'cubic-bezier(.76, 0, .24, 1)', fill: 'both', pseudoElement: topIn ? '::view-transition-new(root)' : '::view-transition-old(root)' });
    }).catch(() => undefined);
    vt.finished.catch(() => undefined).finally(() => {
      html.classList.remove('vt-wipe', 'vt-new-top', 'vt-old-top');
      setTimeout(() => html.classList.add('entered'), 500);
    });
    return;
  }
  html.classList.add('vt-ribs');
  const ribs = Array.from(document.querySelectorAll('.nk-rib'));
  ribs.forEach((r, i) => { r.style.background = S.rib[i][0]; });
  slidePill(from, to);

  vt.ready.then(() => {
    const topSel = topIn ? '::view-transition-new(root)' : '::view-transition-old(root)';
    const botSel = topIn ? '::view-transition-old(root)' : '::view-transition-new(root)';
    const top = [], bot = [], rib = [[], []];
    for (let i = 0; i <= STEPS; i++) {
      const p = easeWipe(i / STEPS), q = topIn ? 1 - p : p, r = topIn ? p : 1 - p;
      const ts = S.top(q, dir), bs = S.bot(r), shade = topIn ? p : 1 - p;
      const shape = S.shape(q, dir), env = clamp((1 - q) * 6);
      top.push({ offset: i / STEPS, clipPath: poly(shape), transform: tf(ts), transformOrigin: ts.o || '50% 50%' });
      bot.push({ offset: i / STEPS, transform: tf(bs), transformOrigin: '50% 50%', filter: `brightness(${(1 - .42 * shade).toFixed(3)})` });
      S.rib.forEach(([, lag], k) => rib[k].push({ offset: i / STEPS, clipPath: band(S.shape(Math.max(0, q - lag * env), dir), shape), transform: tf(ts), transformOrigin: ts.o || '50% 50%' }));
    }
    const opts = (pseudoElement) => ({ duration: D, easing: 'linear', fill: 'both', pseudoElement });
    html.animate(top, opts(topSel));
    html.animate(bot, opts(botSel));
    rib.forEach((k, i) => html.animate(k, opts(`::view-transition-new(nk-rib${i + 1})`)));
  }).catch(() => undefined);

  vt.finished.catch(() => undefined).finally(() => {
    html.classList.remove('vt-wipe', 'vt-new-top', 'vt-old-top', 'vt-ribs');
    // the page entrance (site.css, html:not(.entered)) runs longer after a wipe; end it once it has played
    setTimeout(() => html.classList.add('entered'), 700);
  });
});

})();

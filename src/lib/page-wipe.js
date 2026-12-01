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
 * and the nav highlight slides and stretches to the new item. Only uniform scaling is used on the pages.
 * The navbar is never covered: it stays on top and solid, and every shape is laid out in the area below it.
 * Shapes are measured against the real snapshot box, with slant angles and ribbon thickness that do not
 * change with the window ratio.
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

/* W x H is the area below the navbar; y = 0 is the navbar's bottom edge. */
function signatures(W, H, btn) {
  // The clipped rectangle reaches past the area, so a shape that is scaled or shifted still meets the edges.
  const M = .15 * Math.max(W, H);
  // rect ∩ {nx*x + ny*y <= s}
  const hp = (nx, ny, s) => {
    const R = [[-M, -M], [W + M, -M], [W + M, H + M], [-M, H + M]], out = [];
    for (let i = 0; i < 4; i++) {
      const a = R[i], b = R[(i + 1) % 4], da = nx * a[0] + ny * a[1] - s, db = nx * b[0] + ny * b[1] - s;
      if (da <= 0) out.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  // Slants are fixed angles (set by height, or a plain ratio), so a wide or tall window never flattens them.
  const LH = H * .218, LV = W * .0893, SK = H * .103;
  // travel: how far the moving edge goes from start to end, used to turn a ribbon's pixel width into a head start
  return {
    home: { shape: (q) => hp(1, LH / H, (W + LH) * (1 - q)), travel: W + LH, top: (q) => ({ x: -.2 * W * q, s: 1 - .05 * q }), bot: (r) => ({ x: .1 * W * r, s: 1 - .06 * r }), rib: ['#c6f432', '#f3c443'] },
    works: { shape: (q) => hp(LV / W, 1, (H + LV) * (1 - q)), travel: H + LV, top: (q) => ({ y: -.14 * H * q, s: 1 - .04 * q }), bot: (r) => ({ y: .09 * H * r, s: 1 - .05 * r }), rib: ['#c6f432', '#f3c443'] },
    clients: { shape: (q) => hp(1, -.7, W - q * (W + .7 * H)), travel: (W + .7 * H) / Math.hypot(1, .7), top: (q) => ({ x: -.12 * W * q, y: .07 * H * q }), bot: (r) => ({ x: .08 * W * r, y: -.05 * H * r, s: 1 - .05 * r }), rib: ['#ff5b34', '#f3c443'] },
    pricing: {
      // the diamond turns before it is stretched to the window, so it looks the same on every ratio
      shape: (q, d) => { const cx = W / 2, cy = H / 2, k = 1 - q, a = d * q * .55, c = Math.cos(a), s = Math.sin(a);
        return [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y]) => [cx + (x * c - y * s) * W * k, cy + (x * s + y * c) * H * k]); },
      travel: W * H / Math.hypot(W, H), top: (q, d) => ({ s: 1 - .14 * q, rot: d * 10 * q }), bot: (r) => ({ s: 1 + .1 * r }), rib: ['#c6f432', '#f3c443'] },
    terms: {
      // runs past the top and bottom, so the stripes stay whole while the page scales
      shape: (q) => { const cx = W / 2, hw = (W / 2 + SK) * (1 - q), e = H * .12, k = SK * 1.24;
        return [[cx - hw + k, -e], [cx + hw + k, -e], [cx + hw - k, H + e], [cx - hw - k, H + e]]; },
      travel: W / 2 + SK, top: (q) => ({ s: 1 - .08 * q }), bot: (r) => ({ s: 1 + .06 * r }), rib: ['#f3c443', '#eef1f6'] },
    contact: {
      bloom: true,
      // opens out of the navbar's bottom edge, under the Contact button
      shape: (q) => { const L = lerp(0, btn.left, q), R = lerp(W, btn.right, q), Bb = lerp(H, 0, q); return [[L, 0], [R, 0], [R, Bb], [L, Bb]]; },
      travel: Math.max(W, H), top: (q) => ({ x: .06 * W * q, y: -.1 * H * q, s: 1 - .12 * q, o: [1, 0] }), bot: (r) => ({ s: 1 - .06 * r }), rib: ['#f4b590', '#eef1f6'] },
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
// where points land under tf(o) around `origin` (ribbons take the transform in their outline, so their layer stays full size)
const move = (list, o, origin) => {
  const a = (o.rot || 0) * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), k = o.s || 1;
  return list.map(([x, y]) => {
    const dx = (x - origin[0]) * k, dy = (y - origin[1]) * k;
    return [origin[0] + (o.x || 0) + dx * c - dy * n, origin[1] + (o.y || 0) + dx * n + dy * c];
  });
};

/* ---------- the nav highlight slides and stretches from the old item to the new one ----------
   Only transform and opacity move it, so it stays smooth while the page is busy. Each label turns dark
   exactly while the highlight is under it. */
const NAV_FONT = 'italic 800 18px "Barlow Condensed"';
function slidePill(from, to, delay) {
  const nav = document.querySelector('.bar .nav');
  if (!nav || nav.offsetParent === null) return null;
  const navBox = nav.getBoundingClientRect();
  const scale = navBox.width / (nav.offsetWidth || navBox.width) || 1;
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left - navBox.left) / scale, w: r.width / scale }; };
  const slot = (p) => { const a = document.querySelector(`.bar [data-p="${p}"]`); return a ? box(a) : null; };
  const s0 = slot(from), s1 = slot(to); if (!s0 || !s1) return null;
  const links = Array.from(nav.querySelectorAll('a')).map((el) => { const b = box(el); return { el, c: b.x + b.w / 2, frames: [] }; });
  const css = getComputedStyle(html), dark = css.getPropertyValue('--void').trim(), mute = css.getPropertyValue('--mute').trim();
  const pill = document.createElement('i');
  pill.className = 'nav-slide';
  pill.style.width = `${s1.w.toFixed(1)}px`;
  const c0 = s0.x + s0.w / 2, c1 = s1.x + s1.w / 2, slant = Math.tan(18 * Math.PI / 180);
  const frames = Array.from({ length: 31 }, (_, i) => {
    const p = easeWipe(i / 30), cc = lerp(c0, c1, p), ww = lerp(s0.w, s1.w, p) + Math.abs(c1 - c0) * .38 * Math.sin(Math.PI * p);
    // on Contact the lime fades so the button reads as an outline, as before
    const op = to === 'contact' ? 1 - clamp((p - .6) / .4) : from === 'contact' ? clamp(p / .4) : 1;
    const k = ww / s1.w;
    links.forEach((l) => l.frames.push({ offset: i / 30, color: op > .5 && Math.abs(l.c - cc) < ww / 2 ? dark : mute }));
    // the skew is eased by the stretch, so the slant keeps its angle at every width
    return { offset: i / 30, transform: `translateX(${(cc - s1.w / 2).toFixed(1)}px) scaleX(${k.toFixed(4)}) skewX(${(-Math.atan(slant / k) * 180 / Math.PI).toFixed(2)}deg)`, opacity: op };
  });
  const opts = { duration: 800, delay, easing: 'linear', fill: 'both' };
  nav.append(pill);
  const runs = [pill.animate(frames, opts), ...links.map((l) => l.el.animate(l.frames, opts))];
  const end = () => { runs.forEach((a) => a.cancel()); pill.remove(); };
  return { end, done: runs[0].finished };
}

// Start the highlight once the navbar font is in: measured with the fallback font, the items are far wider.
function startPill(from, to, run) {
  const t0 = performance.now();
  html.classList.add('vt-pill'); // the new item keeps its own highlight hidden until the sliding one arrives
  const go = () => {
    if (run !== current) return;
    // still no font: skip the slide, so it never travels to the wrong place
    const ready = !document.fonts || document.fonts.check(NAV_FONT);
    const slide = ready && slidePill(from, to, Math.max(0, 260 - (performance.now() - t0)));
    const release = () => {
      if (slide) slide.end();
      if (run === current) { html.classList.remove('vt-pill'); endPill = null; }
    };
    if (!slide) { release(); return; }
    endPill = slide.end;
    slide.done.then(release, release);
  };
  if (!document.fonts || document.fonts.check(NAV_FONT)) go();
  else Promise.race([document.fonts.load(NAV_FONT), new Promise((r) => setTimeout(r, 200))]).then(go, go);
}

/* ---------- a page restored by Back or Forward must not keep a half-finished change ---------- */
let current = 0, endPill = null;
function reset() {
  current += 1;
  if (endPill) endPill();
  endPill = null;
  const stale = document.getElementById('nk-ghost'); if (stale) stale.remove();
  html.classList.remove('vt-live', 'vt-wipe', 'vt-new-top', 'vt-old-top', 'vt-ribs', 'vt-pill', 'vt-ghost');
}

/* ---------- leaving Clients: its backdrop keeps running while the wipe moves it ----------
   The old page of a page change is only ever a still picture, so a moving backdrop would freeze. Instead the new page
   carries a live copy of the Clients backdrop (panel and speed lines, from the state client-pick.ts saved as it left),
   and the wipe moves that copy in the old page's place. */
function makeGhost() {
  let st = null;
  try { st = JSON.parse(sessionStorage.getItem('nk-ghost') || 'null'); sessionStorage.removeItem('nk-ghost'); } catch (err) { st = null; }
  if (!st || !st.lines || Date.now() - st.ts > 6000) return false;
  const NS = 'http://www.w3.org/2000/svg';
  const g = document.createElement('div'), panel = document.createElement('div'), svg = document.createElementNS(NS, 'svg');
  g.id = 'nk-ghost'; g.className = 'nk-ghost'; g.setAttribute('aria-hidden', 'true'); g.style.viewTransitionName = 'nk-ghost';
  panel.className = 'nk-ghost-panel'; panel.style.cssText = `top:${st.top}px;width:${st.W}px;height:${st.H}px`;
  svg.setAttribute('width', st.W); svg.setAttribute('height', st.H);
  const rects = st.lines.map((l) => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('y', (l.y * st.H).toFixed(0)); r.setAttribute('width', l.len.toFixed(0)); r.setAttribute('height', l.w.toFixed(1));
    r.setAttribute('fill', l.c); r.setAttribute('opacity', l.a.toFixed(2)); svg.append(r); return r;
  });
  panel.append(svg); g.append(panel); document.body.append(g);
  const step = () => {
    if (!g.isConnected) return;
    const t = st.t + (Date.now() - st.ts); // the same clock the lines were on when the page was left
    rects.forEach((r, i) => { const l = st.lines[i]; r.setAttribute('x', (((l.o * st.W + t * l.v) % (st.W + l.len * 2)) - l.len).toFixed(0)); });
    requestAnimationFrame(step);
  };
  step();
  return true;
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
  reset();
  // Other scripts (the Clients roster) wait on this so their own intro starts once the page change is over, not under it.
  window.nkRevealed = true;
  // nkArrival: the moment those scripts may start, a little after the change has begun (nkLead, set below), so what
  // they play overlaps the end of the wipe instead of waiting for it to finish.
  window.nkLead = 0;
  window.nkArrival = vt ? vt.ready.then(() => new Promise((go) => setTimeout(go, window.nkLead))).catch(() => undefined) : undefined;
  if (!vt) return;
  const run = current;
  html.classList.add('vt-live'); // navbar solid for the whole change (site.css)
  const done = (extra) => vt.finished.catch(() => undefined).finally(() => {
    if (run !== current) return;
    const ghost = document.getElementById('nk-ghost'); if (ghost) ghost.remove();
    html.classList.remove('vt-live', 'vt-wipe', 'vt-new-top', 'vt-old-top', 'vt-ribs', 'vt-ghost');
    if (extra) extra();
  });
  const to = pageOf(location.pathname), fp = fromPath(), from = fp ? pageOf(fp) : undefined;
  if (!to || !from || to === from) { done(); return; } // keep the plain fade
  const dir = ORDER.indexOf(to) > ORDER.indexOf(from) ? 1 : -1;
  const bar = document.querySelector('.bar');
  const barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
  const shown = (sel) => { const el = document.querySelector(sel); return el && el.offsetParent !== null ? el.getBoundingClientRect() : null; };
  const btnBox = shown('.bar-right [data-p="contact"]') || shown('#burger');
  const topIn = dir < 0 || to === 'contact'; // going back (and into Contact), the arriving page wipes in over the other
  // vt-enter stays on: it times the page entrance (site.css), which outlasts the wipe and must not be retimed midway
  html.classList.add('vt-enter', 'vt-wipe', topIn ? 'vt-new-top' : 'vt-old-top');
  window.nkLead = html.classList.contains('fx-lite') ? 620 : 800;
  html.style.setProperty('--e-dir', String(dir));
  // the page entrance runs longer after a wipe; end it once it has played
  const settle = (ms) => () => setTimeout(() => html.classList.add('entered'), ms);

  // Measured from the snapshot box, which can differ from the window (scrollbar space, a phone's collapsing toolbar).
  const layout = () => {
    const g = getComputedStyle(html, '::view-transition-group(root)');
    const W = parseFloat(g.width) || innerWidth, full = parseFloat(g.height) || innerHeight;
    const y0 = clamp(barBottom, 0, full * .5), H = full - y0;
    const btn = btnBox ? { left: btnBox.left, right: btnBox.right } : { left: W - 64, right: W - 16 };
    const S = signatures(W, H, btn)[to];
    // transforms pivot on the middle of the area below the navbar (Contact: its top right corner)
    const pivot = (t) => (t.o ? [t.o[0] * W, y0 + t.o[1] * H] : [W / 2, y0 + H / 2]);
    const frame = (t) => { const o = pivot(t); return { transform: tf(t), transformOrigin: `${o[0].toFixed(1)}px ${o[1].toFixed(1)}px` }; };
    const shape = (q) => S.shape(q, dir).map(([x, y]) => [x, y + y0]);
    return { W, H, S, shape, frame, pivot };
  };

  if (html.classList.contains('fx-lite')) {
    vt.ready.then(() => {
      const L = layout(), q0 = topIn ? 1 : 0, q1 = topIn ? 0 : 1;
      html.animate([{ ...L.frame(L.S.top(q0, dir)), opacity: 1 - q0 }, { ...L.frame(L.S.top(q1, dir)), opacity: 1 - q1 }],
        { duration: 560, easing: 'cubic-bezier(.76, 0, .24, 1)', fill: 'both', pseudoElement: topIn ? '::view-transition-new(root)' : '::view-transition-old(root)' });
    }).catch(() => undefined);
    done(settle(500));
    return;
  }
  html.classList.add('vt-ribs');
  const ribs = Array.from(document.querySelectorAll('.nk-rib'));
  const colours = signatures(1, 1, { left: 0, right: 0 })[to].rib;
  ribs.forEach((r, i) => { r.style.background = colours[i]; }); // set before the ribbons are captured
  startPill(from, to, run);
  const ghost = from === 'clients' && makeGhost(); // before the page is captured
  if (ghost) html.classList.add('vt-ghost');

  vt.ready.then(() => {
    const { W, H, S, shape, frame, pivot } = layout();
    // ribbon edges, in px past the page edge: sized from the window's short side, so they match on every ratio
    const short = Math.min(W, H), lags = [0, short * .1, short * .18].map((px) => px / S.travel);
    const oldSel = ghost ? '::view-transition-new(nk-ghost)' : '::view-transition-old(root)';
    const topSel = topIn ? '::view-transition-new(root)' : oldSel;
    const botSel = topIn ? oldSel : '::view-transition-new(root)';
    const top = [], bot = [], rib = [[], []];
    for (let i = 0; i <= STEPS; i++) {
      const p = easeWipe(i / STEPS), q = topIn ? 1 - p : p, r = topIn ? p : 1 - p;
      const ts = S.top(q, dir), bs = S.bot(r), shade = topIn ? p : 1 - p;
      const env = clamp((1 - q) * 6);
      top.push({ offset: i / STEPS, clipPath: poly(shape(q)), ...frame(ts) });
      bot.push({ offset: i / STEPS, ...frame(bs), filter: `brightness(${(1 - .42 * shade).toFixed(3)})` });
      // each ribbon starts where the one inside it ends, so both colours show
      const rings = lags.map((lag) => move(shape(Math.max(0, q - lag * env)), ts, pivot(ts)));
      rib.forEach((k, n) => k.push({ offset: i / STEPS, clipPath: band(rings[n + 1], rings[n]) }));
    }
    const opts = (pseudoElement) => ({ duration: D, easing: 'linear', fill: 'both', pseudoElement });
    html.animate(top, opts(topSel));
    html.animate(bot, opts(botSel));
    rib.forEach((k, i) => html.animate(k, opts(`::view-transition-new(nk-rib${i + 1})`)));
  }).catch(() => undefined);

  done(settle(700));
});

})();

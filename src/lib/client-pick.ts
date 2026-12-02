/**
 * Clients page: anime cut-in client pick (approved in the "Katou Clients Transition" mockup).
 *
 * Every visit to /clients opens on a roster: a slanted card per client flies in over a deep-blue
 * panel with speed lines, then the timeline holds. Hover, arrow keys or a tap pick out a card (its
 * frame traces itself around it, its name slides in at the bottom-right); click, Enter or a tap picks.
 * The lock-in plays on that card (frame snap, focus lines, impact frame, sparkles, glitch), then the
 * card opens out into that client's page while her model slides to her spot on the page.
 * Leaving /clients plays it backwards before the normal page change.
 *
 * Rules from the approved mockup: site colours only, no added visible text, models keep their
 * proportions (uniform scale only), models break out of the card on the left and top and hide behind
 * the card's right edge and bottom, each card shows the exact slice of its client's page background,
 * the page never zooms when the card opens, the navbar is never covered.
 */
type Pal = { slab: string; deep: string; acc: string; rim: string };
type Client = { name: string; pal: Pal; skins: { art: string | null }[] };
// Provided by src/components/ClientGallery.astro: the client list, an instant switch, the current client,
// a copy of a client's stage background (no character), the stage box, and the art currently on the page.
type Api = { list: Client[]; show(i: number): void; current(): number; stageCopy(i: number): HTMLElement; stageRect(): DOMRect; art(): HTMLImageElement | null };
declare global {
  interface Window { nkClients?: Api }
}

const api = window.nkClients;
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ov = document.getElementById('cpick');
const top = document.getElementById('cpick-top');

/* ---------- maths ---------- */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bez = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
  if (t <= 0) return 0; if (t >= 1) return 1;
  let lo = 0, hi = 1, m = .5;
  for (let i = 0; i < 30; i++) { m = (lo + hi) / 2; const x = 3 * (1 - m) * (1 - m) * m * x1 + 3 * (1 - m) * m * m * x2 + m * m * m; if (x < t) lo = m; else hi = m; }
  m = (lo + hi) / 2; return 3 * (1 - m) * (1 - m) * m * y1 + 3 * (1 - m) * m * m * y2 + m * m * m;
};
const easeWipe = bez(.76, 0, .24, 1), easeIn = bez(.22, 1, .36, 1), XR = bez(.7, 0, .2, 1), XB = bez(.2, 1.35, .4, 1), XO = bez(.25, 1.2, .5, 1);
const TN = Math.tan(12 * Math.PI / 180);
type P = [number, number];
const pg = (cx: number, cy: number, w: number, h: number): P[] => { const k = TN * h / 2; return [[cx - w / 2 + k, cy - h / 2], [cx + w / 2 + k, cy - h / 2], [cx + w / 2 - k, cy + h / 2], [cx - w / 2 - k, cy + h / 2]]; };
const pts = (p: P[]) => p.map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`).join(' ');
const poly = (p: P[]) => `polygon(${p.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',')})`;
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const hexA = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const EDGE = ['#c6f432', '#8fc8ff', '#f3c443'];
// Cheaper effects tier (no GPU, weak CPU, or slow frames seen): see Site.astro and the frame check in arrive().
const lite = () => html.classList.contains('fx-lite');
// Touch screens: a tap only selects a card; the Select button confirms (no instant jump on one tap).
const touchUI = () => matchMedia('(hover: none), (pointer: coarse)').matches;
const SELECT_SPACE = 92; // room kept free under the cards for the Select button on touch screens
const NS = 'http://www.w3.org/2000/svg';

if (api && ov && top && !reduced) init(api, ov, top);

function init(api: NonNullable<Window['nkClients']>, ov: HTMLElement, top: HTMLElement) {
  const list = api.list.filter((c) => c.skins[0]?.art);
  const N = list.length;
  (window as unknown as { nkPick?: boolean }).nkPick = true;
  if (N < 2) { html.classList.remove('cp-on', 'cp-still'); return; }

  /* ---------- build the overlay ---------- */
  ov.innerHTML = '';
  const el = (tag: string, cls: string, parent: Element) => { const e = document.createElement(tag); e.className = cls; parent.append(e); return e; };
  const sv = (tag: string, parent: Element, attrs: Record<string, string> = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
  el('div', 'cp-panel', ov);
  const fxs = sv('svg', ov, { class: 'cp-svg' }) as SVGSVGElement;
  const spdG = sv('g', fxs), focG = sv('g', fxs);
  const impactEl = el('div', 'cp-impact', ov);
  const cards = list.map((c, k) => {
    const b = el('button', 'cp-card', ov) as HTMLButtonElement;
    b.type = 'button'; b.setAttribute('aria-label', c.name); b.dataset.k = String(k);
    // the card shows that client's own stage background, positioned exactly where it sits on the page
    const bg = el('div', 'cp-bg', b); bg.append(api.stageCopy(api.list.indexOf(c)));
    const edge = el('i', 'cp-edge', b); edge.style.setProperty('--edge', EDGE[k % EDGE.length]);
    return { b, bg, edge };
  });
  const frs = sv('svg', ov, { class: 'cp-svg' }) as SVGSVGElement;
  const HF = list.map(() => sv('polygon', frs, { class: 'cp-hf', opacity: '0' }));
  const FMS = sv('polygon', frs, { class: 'cp-fm split', stroke: '#8fc8ff', opacity: '0' });
  const FMC = sv('polygon', frs, { class: 'cp-fm split', stroke: '#c6f432', opacity: '0' });
  const FM = sv('polygon', frs, { class: 'cp-fm', opacity: '0' });
  const models = list.map((c, k) => {
    const w = el('div', 'cp-model', ov);
    const img = el('img', '', w) as HTMLImageElement; img.src = c.skins[0].art!; img.alt = ''; img.decoding = 'async';
    const nm = el('div', 'cp-name', w); nm.textContent = c.name;
    nm.style.setProperty('--edge', EDGE[k % EDGE.length]); nm.style.setProperty('--shade', hexA(c.pal.deep, .88));
    nm.setAttribute('aria-hidden', 'true');
    return { w, img, nm };
  });
  const tops = sv('svg', ov, { class: 'cp-svg' }) as SVGSVGElement;
  const clipId = 'cp-cc';
  const cp = sv('clipPath', sv('defs', tops), { id: clipId });
  const ccp = sv('polygon', cp);
  const grad = sv('linearGradient', tops.querySelector('defs')!, { id: 'cp-swg', x1: '0', x2: '1' });
  [['0', '0'], ['.5', '.9'], ['1', '0']].forEach(([o, a]) => sv('stop', grad, { offset: o, 'stop-color': o === '.5' ? '#eaffb0' : '#fff', 'stop-opacity': a }));
  const clipG = sv('g', tops, { 'clip-path': `url(#${clipId})` });
  const SWK = sv('polygon', clipG, { fill: 'url(#cp-swg)', opacity: '0', style: 'mix-blend-mode:screen' });
  const BARS = sv('g', clipG);
  const STAR = 'M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z';
  const SPK = ['#eef1f6', '#c6f432', '#f3c443', '#eef1f6', '#8fc8ff', '#c6f432', '#f3c443', '#eef1f6'].map((c) => { const g = sv('g', tops, { opacity: '0', class: 'cp-spk' }); sv('path', g, { d: STAR, fill: c, transform: 'translate(-12,-12)' }); return g; });
  // Select button (touch screens only, appears once a card has been tapped)
  const selectBtn = el('button', 'cp-select', ov) as HTMLButtonElement;
  selectBtn.type = 'button'; selectBtn.textContent = 'Select'; selectBtn.tabIndex = -1;
  // the model that slides between card and page lives above the overlay
  top.innerHTML = '';
  const flyW = el('div', 'cp-flyw', top); const FLY = el('img', 'cp-fly', flyW) as HTMLImageElement; FLY.alt = '';

  /* speed lines and focus lines */
  const SL = Array.from({ length: 34 }, () => ({ y: rnd(), len: 220 + rnd() * 620, w: 1 + rnd() * 3.2, v: 2.4 + rnd() * 2.6, o: rnd() * 2, c: rnd() < .18 ? '#c6f432' : (rnd() < .5 ? '#8fc8ff' : '#eef1f6'), a: .25 + rnd() * .5 }));
  const SLR = SL.map(() => sv('rect', spdG));
  const NF = 96; const FOP = Array.from({ length: NF }, () => sv('polygon', focG));

  /* ---------- layout (re-run on resize) ---------- */
  let W = 0, H = 0, CW = 0, CH = 0, stacked = false, barh = 64;
  let CX: number[] = [], CY: number[] = [], HPER = 0, artRatio = 916 / 991;
  let FULL = { w: 0, h: 0 };
  let SEL = 0;
  const geo = (e: number, pad = 0) => pg(lerp(CX[SEL], W / 2, e), lerp(CY[SEL], H / 2, e), lerp(CW + pad, FULL.w, e), lerp(CH + pad, FULL.h, e));
  function layout() {
    // real on-screen pixels: the overlay undoes the site's --ui-scale zoom (client-pick.css), so it is laid out against the viewport
    barh = (document.querySelector('.bar') as HTMLElement | null)?.getBoundingClientRect().height || 64;
    ov.style.top = top.style.top = `${barh}px`;
    W = document.documentElement.clientWidth; H = innerHeight - barh;
    stacked = W < 760 || W < H * .95;
    const HC = touchUI() ? H - SELECT_SPACE : H; // height the cards are laid out in
    if (!stacked) {
      CH = Math.min(HC * .79, W * .92 / (N * .725 * 1.6 - .725 * .6 + 2 * TN));
      CW = CH * .725;
      CX = list.map((_, k) => W / 2 + (k - (N - 1) / 2) * CW * 1.6); CY = list.map(() => HC / 2);
    } else {
      CH = Math.min(HC * .86 / (N * 1.12 - .12), (W * .86) / (1.25 + 2 * TN));
      CW = Math.min(W * .86 - 2 * TN * CH, CH * 1.25);
      CX = list.map(() => W / 2); CY = list.map((_, k) => HC / 2 + (k - (N - 1) / 2) * CH * 1.12);
    }
    FULL = { w: W + TN * (H + 60) + 120, h: H + 60 };
    ov.style.setProperty('--ch', `${CH}px`); ov.style.setProperty('--edge-h', `${Math.max(3, CH * .0087).toFixed(1)}px`);
    for (const s of [fxs, frs, tops]) { s.setAttribute('width', String(W)); s.setAttribute('height', String(H)); s.setAttribute('viewBox', `0 0 ${W} ${H}`); }
    const scr = api.stageRect();
    const k2 = TN * CH / 2, BW = CW + 2 * k2;
    cards.forEach((c, k) => {
      const L = CX[k] - BW / 2, T = CY[k] - CH / 2;
      Object.assign(c.b.style, { left: `${L}px`, top: `${T}px`, width: `${BW}px`, height: `${CH}px`, clipPath: `polygon(${2 * k2}px 0,${BW}px 0,${CW}px ${CH}px,0 ${CH}px)`, transformOrigin: '50% 50%' });
      Object.assign(c.bg.style, { left: `${scr.left - L}px`, top: `${scr.top - barh - T}px`, width: `${scr.width}px`, height: `${scr.height}px` });
      // the model: chest-level, same framing for every client, masked by the card's right edge and bottom only
      const m = models[k], mh = CH * 1.242, mw = mh * artRatio, bot = CY[k] + CH / 2;
      Object.assign(m.img.style, { left: `${CX[k] - mw / 2}px`, top: `${CY[k] - CH / 2 - CH * .0717}px`, width: `${mw}px`, height: `${mh}px` });
      const xr = (y: number) => CX[k] + CW / 2 + TN * (CY[k] - y);
      m.w.style.clipPath = poly([[-3000, -3000], [xr(-3000), -3000], [xr(bot), bot], [-3000, bot]]);
      m.w.style.transformOrigin = `${CX[k]}px ${CY[k]}px`;
      const yb = bot - CH * .055, rx = CX[k] + CW / 2 - CH * .0435 + TN * (CY[k] - (yb - CH * .049));
      Object.assign(m.nm.style, { right: `${W - rx}px`, top: `${yb - CH * .0986}px` });
      HF[k].setAttribute('points', pts(pg(CX[k], CY[k], CW + 22, CH + 22)));
    });
    const p = pg(0, 0, CW + 22, CH + 22); HPER = 0;
    for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4]; HPER += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    HF.forEach((h) => { h.setAttribute('stroke-dasharray', HPER.toFixed(1)); });
    ccp.setAttribute('points', pts(pg(CX[SEL], CY[SEL], CW, CH)));
    SWK.setAttribute('points', `0,0 ${CW * .26},0 ${-CW * .06},${H} ${-CW * .32},${H}`);
  }

  /* ---------- effect pieces ---------- */
  function speed(op: number, t: number) {
    if (lite()) op = 0;
    spdG.setAttribute('opacity', op.toFixed(3)); if (op <= 0) return;
    SL.forEach((l, i) => { const x = ((l.o * W + t * l.v) % (W + l.len * 2)) - l.len; const r = SLR[i];
      r.setAttribute('x', x.toFixed(0)); r.setAttribute('y', (l.y * H).toFixed(0)); r.setAttribute('width', l.len.toFixed(0)); r.setAttribute('height', l.w.toFixed(1)); r.setAttribute('fill', l.c); r.setAttribute('opacity', l.a.toFixed(2)); });
  }
  function focus(op: number, t: number, grow: number) {
    if (lite()) op = 0;
    focG.setAttribute('opacity', op.toFixed(3)); if (op <= 0) return;
    let s2 = Math.floor(t / 45) * 977 + 13; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    const ex = CX[SEL], ey = CY[SEL], R = Math.hypot(W, H) * 1.2;
    FOP.forEach((p, i) => { const a = (i / NF) * Math.PI * 2 + r2() * .05, wd = .006 + r2() * .016, ri = (lerp(.68, .54, grow) + r2() * .17) * CH;
      p.setAttribute('points', pts([[ex + Math.cos(a - wd) * R, ey + Math.sin(a - wd) * R], [ex + Math.cos(a + wd) * R, ey + Math.sin(a + wd) * R], [ex + Math.cos(a) * ri * .86, ey + Math.sin(a) * ri]]));
      p.setAttribute('fill', i % 7 === 0 ? '#c6f432' : (i % 5 === 0 ? '#8fc8ff' : '#eef1f6')); p.setAttribute('opacity', (.35 + r2() * .55).toFixed(2)); });
  }
  function card(k: number, dx: number, dy: number, sc: number, br: number, op: number, bob = 0) {
    const c = cards[k], m = models[k], tr = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    // cheap tier dims with opacity (composited) instead of a brightness filter, and the model does not bob
    const cheap = lite(), fl = !cheap && br < .999 ? `brightness(${br.toFixed(3)})` : '', o = cheap ? op * lerp(.5, 1, clamp((br - .45) / .55)) : op;
    if (cheap) bob = 0;
    c.b.style.transform = tr; c.b.style.filter = fl; c.b.style.opacity = String(o);
    m.w.style.transform = `translate(${dx.toFixed(1)}px,${(dy + bob).toFixed(1)}px) scale(${sc.toFixed(4)})`; m.w.style.filter = fl; m.w.style.opacity = String(o);
  }
  const frameAt = (p: P[], op: number) => { [FM, FMC, FMS].forEach((f) => f.setAttribute('points', pts(p))); FM.setAttribute('opacity', op.toFixed(3)); };
  function glitch(on: boolean, t: number) {
    if (lite()) on = false;
    const fl = Math.floor(t / 40) % 2, j = (Math.floor(t / 40) % 5) - 2;
    FMC.setAttribute('opacity', on && fl ? '.9' : '0'); FMS.setAttribute('opacity', on && !fl ? '.9' : '0');
    FMC.setAttribute('transform', `translate(${-10 + j * 4},${j * 2})`); FMS.setAttribute('transform', `translate(${10 - j * 4},${-j * 2})`);
  }
  let lastBars = -1;
  function bars(on: boolean, t: number) {
    if (lite()) on = false;
    const bi = on ? Math.floor(t / 40) : -1; if (bi === lastBars) return; lastBars = bi;
    BARS.innerHTML = bi < 0 ? '' : Array.from({ length: 5 }, (_, k) => { const y = CY[SEL] - CH / 2 + rnd() * CH, hh = 6 + rnd() * 26, x = CX[SEL] - CW / 2 - TN * CH / 2 + rnd() * CW * .4;
      return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(CW * .5 + rnd() * CW * .7).toFixed(0)}" height="${hh.toFixed(0)}" fill="${k % 2 ? '#8fc8ff' : '#c6f432'}" opacity=".55" style="mix-blend-mode:screen"/>`; }).join('');
  }
  const streak = (q: number) => { if (lite()) q = -1; SWK.setAttribute('opacity', q > 0 && q < 1 ? '1' : '0'); SWK.setAttribute('transform', `translate(${lerp(CX[SEL] - CW, CX[SEL] + CW * .9, XR(clamp(q))).toFixed(1)},0)`); };
  const impact = (t: number, at: number) => { const k = t - at; impactEl.style.opacity = k >= 0 && k < 120 ? '1' : '0'; impactEl.className = 'cp-impact ' + (k >= 0 && k < 60 ? 'i1' : 'i2'); };
  const SPP: [number, number, number][] = [[-.48, -.36, 58], [.43, -.43, 42], [.49, .25, 52], [-.52, .33, 40], [-.25, -.52, 28], [.32, .48, 30], [.58, -.12, 26], [-.61, -.03, 24]];
  function sparkles(t: number, at: number) {
    SPK.forEach((s, i) => { const [x, y, sz] = SPP[i], a = clamp((t - at - i * 28) / 420), e = a < .35 ? XB(a / .35) : 1, f = a < .35 ? 1 : 1 - (a - .35) / .65, z = CH / 690;
      s.setAttribute('transform', `translate(${(CX[SEL] + x * CH * (1 + .25 * a)).toFixed(1)},${(CY[SEL] + y * CH * (1 + .25 * a)).toFixed(1)}) rotate(${(a * 90).toFixed(1)}) scale(${(e * sz * z / 24 * (a > 0 ? 1 : 0)).toFixed(3)})`);
      s.setAttribute('opacity', (a > 0 && a < 1 ? f : 0).toFixed(3)); });
  }
  // the overlay with a card-shaped hole: the real page shows through the hole as it opens
  function hole(e: number | null) {
    if (e === null) { ov.style.clipPath = ''; ov.style.opacity = ''; return; }
    // cheap tier: the roster fades away over the page instead of a card-shaped hole growing every frame
    if (lite()) { ov.style.clipPath = ''; ov.style.opacity = (1 - e).toFixed(3); return; }
    const g = geo(e);
    ov.style.clipPath = `polygon(evenodd,0px 0px,${W}px 0px,${W}px ${H}px,0px ${H}px,0px 0px,${g.map((v) => `${v[0].toFixed(1)}px ${v[1].toFixed(1)}px`).join(',')},${g[0][0].toFixed(1)}px ${g[0][1].toFixed(1)}px,0px 0px)`;
  }
  // the sliding model hides behind the opening card's right edge and bottom, like it does in the card
  const upClip = (e: number) => { const g = geo(e), [x1, y1] = g[1], [x2, y2] = g[2], xa = x1 + (x2 - x1) * (-3000 - y1) / (y2 - y1); return poly([[-3000, -3000], [xa, -3000], [x2, y2], [-3000, y2]]); };
  type R = { x: number; y: number; w: number; h: number };
  const rectIn = (e: Element): R => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top - barh, w: r.width, h: r.height }; };
  function fly(a: R, b: R, e: number, clip: string, pal: Pal) {
    // the image keeps its resting size; position and (uniform) scale move by transform, which the compositor can handle
    Object.assign(FLY.style, { left: `${b.x.toFixed(1)}px`, top: `${b.y.toFixed(1)}px`, width: `${b.w.toFixed(1)}px`, height: `${b.h.toFixed(1)}px`, transformOrigin: '0 0' });
    const sc = lerp(a.w, b.w, e) / b.w;
    FLY.style.transform = `translate(${(lerp(a.x, b.x, e) - b.x).toFixed(1)}px,${(lerp(a.y, b.y, e) - b.y).toFixed(1)}px) scale(${sc.toFixed(4)})`;
    if (lite()) { FLY.style.filter = 'drop-shadow(12px 16px 0 rgb(0 0 0 / .3))'; flyW.style.clipPath = 'none'; return; }
    // the card's soft cast shadow grows into the page's own rim light, glow and cast shadow
    FLY.style.filter = `drop-shadow(0 0 ${(1.5 * e).toFixed(2)}px ${pal.rim}) drop-shadow(0 0 ${(26 * e).toFixed(1)}px ${hexA(pal.acc, .6 * e)}) drop-shadow(${lerp(10, 16, e).toFixed(1)}px ${lerp(12, 22, e).toFixed(1)}px ${lerp(14, 20, e).toFixed(1)}px rgba(0,0,0,.42))`;
    flyW.style.clipPath = clip;
  }
  // where the art is actually drawn on the page (object-fit: contain, anchored to the bottom)
  function restRect(): R {
    const img = api.art(); if (!img) return { x: CX[SEL] - CW / 2, y: CY[SEL] - CH / 2, w: CW, h: CW / artRatio };
    const r = img.getBoundingClientRect(), ratio = img.naturalWidth ? img.naturalWidth / img.naturalHeight : artRatio;
    const w = Math.min(r.width, r.height * ratio), h = w / ratio;
    return { x: r.left + (r.width - w) / 2, y: r.bottom - h - barh, w, h };
  }
  // the page's shared entrance (site.css, html:not(.entered)) replays as the card opens
  function replayEntrance() {
    html.classList.add('entered'); void html.offsetWidth; html.classList.remove('entered');
    setTimeout(() => html.classList.add('entered'), 1000);
  }
  function resetFx() {
    lastBars = -1; BARS.innerHTML = ''; impactEl.style.opacity = '0'; streak(-1); glitch(false, 0); focus(0, 0, 0); speed(0, 0); frameAt(pg(0, 0, 1, 1), 0);
    SPK.forEach((s) => s.setAttribute('opacity', '0'));
    HF.forEach((h) => { h.setAttribute('opacity', '0'); h.setAttribute('stroke-dashoffset', HPER.toFixed(1)); });
    cards.forEach((c, k) => { card(k, 0, 0, 1, 1, 0); c.edge.style.opacity = ''; models[k].nm.classList.remove('on'); models[k].w.style.visibility = ''; });
    flyW.style.visibility = 'hidden'; hole(null);
    selectBtn.classList.remove('on'); selectBtn.tabIndex = -1;
  }

  /* ---------- state ---------- */
  type Pick = { hover(k: number): void; choose(k: number): void; hv(): number };
  let PICK: Pick | null = null, raf = 0, running = false;
  // display (not visibility): the stage copy's scene layers set their own visibility, which would show through a hidden overlay
  const show = (on: boolean) => { html.classList.toggle('cp-on', on); ov.style.display = ''; };
  const scrollLock = (on: boolean) => html.classList.toggle('cp-lock', on);

  /* ---------- arriving: roster, hold, pick, open into the page ---------- */
  // Starts at once: the blue backdrop with its speed lines is already moving while the page change plays. The cards
  // follow when the returned function is called (decoded models, and the page change far enough along).
  function arrive(): () => void {
    cancelAnimationFrame(raf); running = true;
    SEL = 0; layout(); resetFx(); show(true); scrollLock(true); scrollTo(0, 0);
    html.classList.add('cp-on', 'cp-still');
    const delay = html.classList.contains('wipe-arrive') ? 420 : 60;
    const tArr = performance.now();
    let sa = 0, lastF = tArr; // the speed lines' own clock, so they keep flowing from the first frame to the pick
    let t0 = Infinity, picked = false, tc = 0, hv = 0, swapped = false, landed = false;
    let flyA: R | null = null, rest: R | null = null, pal = list[0].pal;
    const hs = list.map(() => ({ sc: 1, br: 1, bob: 0 })); let snap: typeof hs | null = null;
    const hOn = list.map(() => -1), hOp = list.map(() => 0);
    const TP = 640; // the roster has landed: the timeline holds here
    const choose = (k: number) => {
      if (picked) return; picked = true; PICK = null; ov.classList.remove('picking');
      selectBtn.classList.remove('on'); selectBtn.tabIndex = -1;
      SEL = k; pal = list[k].pal; ccp.setAttribute('points', pts(pg(CX[k], CY[k], CW, CH)));
      snap = hs.map((h) => ({ ...h })); tc = performance.now() - t0;
      FLY.src = models[k].img.src;
      api.show(api.list.indexOf(list[k])); // the page under the overlay switches to the picked client
    };
    const startPick = () => {
      ov.classList.add('picking');
      PICK = { hover: (k) => { hv = k; }, choose, hv: () => hv };
      if (document.activeElement === document.body || !document.activeElement) cards[hv].b.focus({ preventScroll: true });
    };
    let lastNow = 0; const gaps: number[] = [];
    function frame(now: number) {
      const t = isFinite(t0) ? now - t0 : -1e9; // before the cards are released
      // if this device cannot keep up while the cards fly in, switch to the cheaper tier for the rest of the visit and after
      if (!lite() && t > 0 && t < 700) {
        if (lastNow) gaps.push(now - lastNow);
        if (gaps.length === 24) { const g = [...gaps].sort((x, y) => x - y)[17]; if (g > 30) { html.classList.add('fx-lite'); try { localStorage.setItem('nk-fx', 'lite'); } catch { /* ignore */ } } }
      }
      lastNow = now;
      let tt = Math.max(0, t);
      if (!picked) { if (t >= TP) { tt = TP; if (!PICK) startPick(); } } else tt = TP + (t - tc);
      const u = picked ? tt - TP : -1;              // time since the pick
      const waiting = !picked && t >= TP;
      sa += (now - lastF) * (waiting || picked ? .25 : 1); lastF = now;
      speed(waiting ? .4 : (picked ? .4 * (1 - clamp(u / 160)) : clamp((now - tArr) / 250) * .65), sa);
      const m = picked ? easeIn(clamp((u - 10) / 240)) : 0, ex = picked ? easeWipe(clamp((u - 230) / 440)) : 0;
      const blend = snap ? clamp(u / 160) : 1;
      cards.forEach((c, k) => {
        const dl = (!picked ? k === 0 : k === SEL) ? 160 : 40, a = clamp((tt - dl) / 470), e = XO(a);
        const sgx = stacked ? 0 : Math.sign(CX[k] - CX[SEL]) || 1, sgy = stacked ? Math.sign(CY[k] - CY[SEL]) || 1 : 0;
        let dx = W * .85 * (1 - e), dy = 0; const sc = lerp(1.1, 1, e); let br = 1;
        if (picked && k !== SEL) { dx += sgx * (60 * m + W * .7 * ex); dy += sgy * (40 * m + H * .7 * ex); br = 1 - .55 * m; }
        const h = hs[k];
        if (waiting) {
          const on = k === hv;
          h.sc += ((on ? 1.035 : .97) - h.sc) * .18; h.br += ((on ? 1 : .55) - h.br) * .18; h.bob = on ? Math.sin(t / 520) * CH * .007 : h.bob * .85;
          card(k, dx, dy, h.sc, h.br, 1, h.bob); models[k].nm.classList.toggle('on', on);
          // hover highlight: the frame traces itself around the card, the one left behind fades where it is
          if (on && hOn[k] < 0) hOn[k] = t; if (!on) hOn[k] = -1;
          if (on) { const q = clamp((t - hOn[k]) / 260); hOp[k] = 1; HF[k].setAttribute('stroke-dashoffset', (HPER * (1 - easeIn(q))).toFixed(1));
            const s = h.sc * lerp(1.07, 1, XB(q)); HF[k].setAttribute('transform', `translate(${CX[k]},${CY[k]}) scale(${s.toFixed(4)}) translate(${-CX[k]},${-CY[k]})`); }
          else hOp[k] = Math.max(0, hOp[k] - .12);
          HF[k].setAttribute('opacity', hOp[k].toFixed(3));
        } else if (snap) {
          card(k, dx, dy, lerp(snap[k].sc, sc, blend), lerp(snap[k].br, br, blend), a > 0 ? 1 : 0, lerp(snap[k].bob, 0, blend));
          HF[k].setAttribute('opacity', (hOp[k] * (1 - clamp(u / 90))).toFixed(3));
        } else if (a > 0 || lite()) card(k, dx, dy, sc, br, a > 0 ? 1 : 0);
        // Warm-up: until a card is released it sits in place at 1% opacity, so the stage copy, the model and its drop shadow
        // are already rasterised while the page change plays. Fully hidden or off screen layers are skipped by the browser,
        // which made the first visible frame of the fly-in freeze for a moment.
        else card(k, 0, 0, 1, 1, .01);
      });
      if (picked) {
        if (u >= 110) models.forEach((md) => md.nm.classList.remove('on'));
        cards[SEL].edge.style.opacity = (1 - clamp((u - 110) / 120)).toFixed(3);
        focus(u >= 10 ? clamp((u - 10) / 60) * (1 - clamp((u - 260) / 160)) : 0, tt, clamp((u - 10) / 250));
        const fs = lerp(1.3, 1, XB(clamp((u - 10) / 230)));
        frameAt(u < 230 ? pg(CX[SEL], CY[SEL], (CW + 16) * fs, (CH + 16) * fs) : geo(ex, 16), u >= 10 ? clamp((u - 10) / 70) * (1 - ex) : 0);
        glitch(u >= 10 && u < 170, tt); bars(u >= 15 && u < 150, tt); streak((u - 70) / 260);
        impact(u, 10); sparkles(u, 40);
        if (!swapped && u >= 230) {
          swapped = true;
          flyA = rectIn(models[SEL].img); rest = restRect();
          models[SEL].w.style.visibility = 'hidden'; flyW.style.visibility = 'visible';
          html.classList.add('cp-glide'); html.classList.remove('cp-still'); replayEntrance();
        }
        if (swapped) {
          hole(ex < 1 ? ex : null);
          if (ex >= 1) ov.style.display = 'none';
          const me = easeWipe(clamp((u - 230) / 620));
          if (!landed) {
            fly(flyA!, rest!, me, ex < 1 ? upClip(ex) : 'none', pal);
            if (me >= 1) { landed = true; flyW.style.visibility = 'hidden'; html.classList.add('cp-landed'); html.classList.remove('cp-glide'); }
          }
        }
        if (landed && u > 1500) { finish(); return; }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    function finish() {
      running = false; show(false); resetFx(); scrollLock(false);
      html.classList.remove('cp-still', 'cp-glide');
    }
    return () => { if (isFinite(t0)) return; layout(); t0 = performance.now() + delay; };
  }

  /* ---------- leaving: fold the page back into its card, cards fly off, then the normal wipe ---------- */
  let passThrough = false;
  // fromRoster: leaving while the roster is still waiting for a pick. There is no page to fold back into a card, so the exit
  // starts at the moment the fold would have ended (the cut-in flash, then the cards fly off).
  function leave(go: () => void, fromRoster = false) {
    cancelAnimationFrame(raf); running = true; PICK = null;
    SEL = Math.max(0, list.findIndex((c) => c === api.list[api.current()]));
    layout(); resetFx(); show(true); ov.classList.remove('picking');
    const pal = list[SEL].pal;
    ccp.setAttribute('points', pts(pg(CX[SEL], CY[SEL], CW, CH)));
    const rest = restRect(), flyA = rectIn(models[SEL].img);
    FLY.src = models[SEL].img.src;
    if (!fromRoster) { flyW.style.visibility = 'visible'; models[SEL].w.style.visibility = 'hidden'; html.classList.add('cp-glide'); }
    cards.forEach((c, k) => card(k, 0, 0, 1, 1, 1));
    cards[SEL].edge.style.opacity = '0';
    const t0 = performance.now() - (fromRoster ? 440 : 0); let folded = fromRoster, went = false;
    function frame(now: number) {
      const t = now - t0, ex = 1 - easeWipe(clamp(t / 440));
      if (!folded) { hole(ex); fly(flyA, rest, ex, upClip(ex), pal); if (t >= 440) { folded = true; hole(null); flyW.style.visibility = 'hidden'; models[SEL].w.style.visibility = ''; } }
      const br = easeIn(clamp((t - 440) / 220));
      cards.forEach((c, k) => {
        const dl = k === SEL ? 600 : 680, a = clamp((t - dl) / 380), e = XR(a);
        const sgx = stacked ? 0 : Math.sign(CX[k] - CX[SEL]) || 1, sgy = stacked ? Math.sign(CY[k] - CY[SEL]) || 1 : 0;
        let dx = -W * .95 * e, dy = 0; if (k !== SEL) { dx += sgx * (60 * (1 - br) + W * .7 * ex); dy += sgy * (40 * (1 - br) + H * .7 * ex); }
        card(k, dx, dy, lerp(1, .9, e), k === SEL ? 1 : .45 + .55 * br, 1);
      });
      cards[SEL].edge.style.opacity = clamp((t - 440) / 160).toFixed(3);
      focus(folded ? clamp((t - 440) / 60) * (1 - clamp((t - 640) / 140)) : 0, t, clamp((t - 440) / 250));
      const rel = clamp((t - 540) / 200);
      frameAt(!folded ? geo(ex, 16) : pg(CX[SEL], CY[SEL], (CW + 16) * (1 + .25 * rel), (CH + 16) * (1 + .25 * rel)), clamp(t / 260) * (1 - rel));
      glitch(t >= 440 && t < 580, t); bars(t >= 445 && t < 560, t);
      impact(t, 440); sparkles(t, 470);
      speed(clamp((t - 620) / 160), t);
      // The cards are off screen by now. Hand the backdrop's state to the next page, which keeps it running (page-wipe.js).
      if (!went && t >= 940) {
        went = true;
        if (!lite()) { try { sessionStorage.setItem('nk-ghost', JSON.stringify({ ts: Date.now(), t, W, H, top: barh, lines: SL })); } catch { /* ignore */ } }
        go();
      }
      if (t < 1600) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  let lastPointer = '';
  cards.forEach((c, k) => {
    c.b.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; });
    c.b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') PICK?.hover(k); });
    c.b.addEventListener('focus', () => PICK?.hover(k));
    c.b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!PICK) return;
      const touch = lastPointer === 'touch' || (lastPointer === '' && touchUI());
      lastPointer = '';
      // touch: the first tap selects (a second tap on the same card, or Select, confirms); mouse picks at once
      if (touch && !(selectBtn.classList.contains('on') && PICK.hv() === k)) {
        PICK.hover(k);
        selectBtn.setAttribute('aria-label', `Select ${list[k].name}`);
        selectBtn.classList.add('on'); selectBtn.tabIndex = 0;
        return;
      }
      PICK.hover(k); PICK.choose(k);
    });
  });
  selectBtn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if (PICK) PICK.choose(PICK.hv()); });
  // while the roster waits, arrows move the highlight and Enter picks; the page's own arrow switching is held back
  addEventListener('keydown', (e) => {
    if (!running) return;
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown', prev = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (next || prev || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!PICK) return;
      if (next || prev) { const k = (PICK.hv() + (next ? 1 : -1) + N) % N; PICK.hover(k); cards[k].b.focus({ preventScroll: true }); }
      else PICK.choose(PICK.hv());
    }
  }, true);
  // links to other pages: play the fold first, then let the browser change page as usual
  addEventListener('click', (e) => {
    if (passThrough || (running && !PICK) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    const norm = (p: string) => p.replace(/\/+$/, '') || '/';
    if (url.origin !== location.origin || norm(url.pathname) === norm(location.pathname) || url.pathname.startsWith('/admin')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    leave(() => { passThrough = true; a.click(); passThrough = false; }, !!PICK);
  }, true);
  addEventListener('resize', () => { if (running) layout(); });
  // back/forward cache: every visit opens on the roster again
  addEventListener('pageshow', (e) => { if (e.persisted) arrive()(); });
  // The cards' fly-in is the page's own arrival: it waits until the page change (wipe or fade) is part of the way
  // through (src/lib/page-wipe.js), so it overlaps the end of the wipe instead of playing out hidden underneath it.
  // The backdrop itself does not wait. A visit with no page change starts at once.
  const changeOver = () => new Promise<void>((done) => {
    const w = window as unknown as { nkRevealed?: boolean; nkArrival?: Promise<void> };
    const go = () => { (w.nkArrival ?? Promise.resolve()).then(() => done()); };
    if (w.nkRevealed) go(); else { addEventListener('pagereveal', go, { once: true }); setTimeout(go, 1500); }
    setTimeout(done, 3500); // never hold the page hostage
  });
  // preload both models before the roster flies in
  const release = arrive();
  Promise.all([...models.map((m) => m.img.decode().catch(() => undefined)), changeOver()]).then(() => {
    const im = models[0].img; if (im.naturalWidth) artRatio = im.naturalWidth / im.naturalHeight;
    release();
  });
}

export {};

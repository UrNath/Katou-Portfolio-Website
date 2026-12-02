// Generates the client backdrop art as layered SVG files:
//   public/banners/<client>/*.svg  Works profile banner (1600 x 200 frame)
//   public/scenes/<client>/*.svg   Meet the Clients stage (1600 x 900 frame)
// Each layer is a separate file so the page can animate it with transform and opacity only.
// Seeded random: running it again gives the same files.  Run: node scripts/gen-scenes.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const f = (n) => Math.round(n * 10) / 10;
function out(path, w, h, body, defs = '') {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`);
}
// A soft glow without SVG filters: the same stroke drawn wider and fainter underneath.
const glowStroke = (d, color, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * 7}" opacity=".08" ${extra}/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w * 3}" opacity=".18" ${extra}/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
const circ = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-r * 2)} 0`;
const flakes = (r, w, h, n, color, max = 1.8) => { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(r() * max + .4)}" fill="${color}" opacity="${f(.25 + r() * .7)}"/>`; return s; };
const paw = (fill) => `<g fill="${fill}"><ellipse cx="50" cy="60" rx="17" ry="14"/><circle cx="31" cy="38" r="7"/><circle cx="44" cy="30" r="7"/><circle cx="58" cy="30" r="7"/><circle cx="70" cy="39" r="7"/></g>`;
const bat = (x, y, k, fill, o = 1) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" opacity="${o}" fill="${fill}" d="M0 0C-6-6-14-8-22-4C-18-2-17 2-18 6C-14 3-10 3-8 6C-6 3-3 2 0 4C3 2 6 3 8 6C10 3 14 3 18 6C17 2 18-2 22-4C14-8 6-6 0 0Z"/>`;
const petal = (x, y, k, rot, o, fill = '#ffb8d4') => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(k)})" opacity="${f(o)}" fill="${fill}" d="M0-10C6-8 8-2 6 4C4 8 1 10 0 7C-1 10-4 8-6 4C-8-2-6-8 0-10Z"/>`;
// Reticle drawn in a square box of size `s`.
function reticle(s, color, o) {
  const c = s / 2, R = s * .4; let g = `<g stroke="${color}" fill="none" opacity="${o}">`;
  g += `<circle cx="${c}" cy="${c}" r="${f(R)}" stroke-width="1.6"/><circle cx="${c}" cy="${c}" r="${f(R * .7)}" stroke-width="1" stroke-dasharray="4 7"/><circle cx="${c}" cy="${c}" r="${f(R * .08)}" stroke-width="2"/>`;
  g += `<path d="M${f(c - R * 1.35)} ${c}H${f(c - R * .2)}M${f(c + R * .2)} ${c}H${f(c + R * 1.35)}M${c} ${f(c - R * 1.35)}V${f(c - R * .2)}M${c} ${f(c + R * .2)}V${f(c + R * 1.35)}" stroke-width="1.6"/>`;
  for (let a = 0; a < 360; a += 10) { const k = a % 30 === 0 ? R * .12 : R * .05, t = a * Math.PI / 180; g += `<path d="M${f(c + Math.cos(t) * R)} ${f(c + Math.sin(t) * R)}L${f(c + Math.cos(t) * (R - k))} ${f(c + Math.sin(t) * (R - k))}" stroke-width="1.2"/>`; }
  return g + '</g>';
}
// Blood sigil drawn in a square box of size `s`; glow baked in, no filters.
function sigil(s, seed) {
  const r = rng(seed), c = s / 2, R = s * .46; let g = '';
  const ring = (rr, w) => glowStroke(circ(c, c, rr), '#ff6b78', w);
  g += ring(R, 2) + ring(R * .905, 1) + ring(R * .57, 2) + ring(R * .19, 1.5);
  const tri = (off) => 'M' + [0, 1, 2].map((i) => { const t = (i * 120 + off) * Math.PI / 180; return `${f(c + Math.cos(t) * R * .905)} ${f(c + Math.sin(t) * R * .905)}`; }).join('L') + 'Z';
  g += glowStroke(tri(-90), '#ff6b78', 1.5) + glowStroke(tri(90), '#ff6b78', 1.5);
  let runes = '';
  for (let a = 0; a < 360; a += 7.5) { const t = a * Math.PI / 180, x = c + Math.cos(t) * R * .952, y = c + Math.sin(t) * R * .952, k = s * .009;
    runes += r() > .5 ? `M${f(x - k)} ${f(y - k * 1.3)}L${f(x + k)} ${f(y)}L${f(x - k)} ${f(y + k * 1.3)}` : `M${f(x)} ${f(y - k * 1.6)}V${f(y + k * 1.6)}`; }
  g += glowStroke(runes, '#ff6b78', 1.2);
  return g;
}

// ===================== Works banners: 1600 x 200 =====================
const BW = 1600, BH = 200;
// Focal point sits between the name and the search box on desktop.
const FX = 1000, FY = 100;

{ // Pidgeira: Frostline Scope
  const r = rng(7), p = 'banners/pidgeira/';
  out(p + 'base.svg', BW, BH, `<rect width="${BW}" height="${BH}" fill="url(#g)"/><rect width="${BW}" height="${BH}" fill="url(#h)"/>`,
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#131d3a"/><stop offset=".6" stop-color="#1d3363"/><stop offset="1" stop-color="#2b4378"/></linearGradient>
     <radialGradient id="h" cx="${FX / BW}" cy=".5" r=".4"><stop offset="0" stop-color="#8fc8ff" stop-opacity=".42"/><stop offset="1" stop-color="#8fc8ff" stop-opacity="0"/></radialGradient>`);
  let s = '';
  for (let i = 0; i < 16; i++) {
    const y = r() * BH, x = 520 + r() * 1080, len = 110 + r() * 240, o = .18 + r() * .4;
    s += `<g opacity="${f(o)}" transform="rotate(-12 ${f(x)} ${f(y)})"><path d="M${f(x - len)} ${f(y)}H${f(x)}" stroke="#eef7ff" stroke-width="${f(1 + r() * 1.4)}"/><path d="M${f(x)} ${f(y)}l-10-4v8z" fill="#eef7ff"/></g>`;
  }
  out(p + 'streaks.svg', BW, BH, s);
  s = '';
  for (let i = 0; i < 26; i++) {
    const x = 640 + r() * 960, h = 40 + r() * 135, w = 14 + r() * 34, lean = (r() - .5) * 40;
    s += `<path d="M${f(x - w)} ${BH + 4}L${f(x + lean)} ${f(BH - h)}L${f(x + w * .6)} ${f(BH - h * .55)}L${f(x + w)} ${BH + 4}Z" fill="url(#s)" opacity="${f(.35 + r() * .5)}" stroke="#eef7ff" stroke-opacity=".5" stroke-width=".8"/>`;
  }
  out(p + 'shards.svg', BW, BH, s, `<linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef7ff" stop-opacity=".95"/><stop offset=".5" stop-color="#8fc8ff" stop-opacity=".55"/><stop offset="1" stop-color="#2b4378" stop-opacity=".2"/></linearGradient>`);
  out(p + 'reticle.svg', 300, 300, reticle(300, '#cfe6ff', .75));
  out(p + 'snow.svg', 400, 200, flakes(r, 400, 200, 34, '#eef7ff', 1.6));
}

{ // Chiseyi: Blood Sigil
  const r = rng(11), p = 'banners/chiseyi/';
  out(p + 'base.svg', BW, BH, `<rect width="${BW}" height="${BH}" fill="url(#g)"/>` +
    `<path d="M620 ${BH}L760 0" stroke="#ff6b78" stroke-width="2" opacity=".5"/><path d="M652 ${BH}L792 0" stroke="#ff6b78" stroke-width="12" opacity=".1"/>`,
    `<radialGradient id="g" cx="${FX / BW}" cy=".5" r=".75" gradientTransform="translate(${FX / BW} .5) scale(.25 1) translate(${-FX / BW} -.5)"><stop offset="0" stop-color="#6a1a28"/><stop offset="1" stop-color="#1a050a"/></radialGradient>`);
  out(p + 'sigil.svg', 400, 400, sigil(400, 11));
  out(p + 'paw.svg', 100, 100, paw('#ffe9ec'));
  let s = '';
  for (let i = 0; i < 30; i++) { const t = r() * Math.PI * 2, d = 230 + r() * 330; s += `<circle cx="${f(FX + Math.cos(t) * d)}" cy="${f(FY + Math.sin(t) * d * .32)}" r="${f(1 + r() * 6)}" fill="#b3202f" opacity="${f(.4 + r() * .5)}"/>`; }
  out(p + 'splatter.svg', BW, BH, s);
  out(p + 'motes.svg', 400, 200, flakes(r, 400, 200, 22, '#ff6b78', 2));
}

{ // Miu: Sakura Oni
  const r = rng(5), p = 'banners/miu/';
  out(p + 'base.svg', BW, BH, `<rect width="${BW}" height="${BH}" fill="url(#g)"/><rect width="${BW}" height="${BH}" fill="url(#h)"/>` +
    `<path d="M560 ${BH}Q760 120 960 158T1600 128V${BH}Z" fill="#3a1838" opacity=".85"/>`,
    `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1630"/><stop offset=".65" stop-color="#6b2d52"/><stop offset="1" stop-color="#c25a86"/></linearGradient>
     <radialGradient id="h" cx="${FX / BW}" cy="1" r=".45" gradientTransform="translate(${FX / BW} 1) scale(.3 1) translate(${-FX / BW} -1)"><stop offset="0" stop-color="#ffd2e4" stop-opacity=".75"/><stop offset="1" stop-color="#ffd2e4" stop-opacity="0"/></radialGradient>`);
  const tx = FX;
  out(p + 'torii.svg', BW, BH, `<g fill="#1c0b1c">
    <path d="M${tx - 180} 34Q${tx} 20 ${tx + 180} 34L${tx + 192} 22V46Q${tx} 36 ${tx - 192} 46V22Z"/>
    <rect x="${tx - 150}" y="64" width="300" height="12"/><rect x="${tx - 12}" y="46" width="24" height="20"/>
    <rect x="${tx - 130}" y="42" width="20" height="${BH}"/><rect x="${tx + 110}" y="42" width="20" height="${BH}"/></g>`);
  let s = `<path d="M1600 8Q1500 26 1450 66Q1420 92 1370 100" stroke="#1c0b1c" stroke-width="6" fill="none"/><path d="M1490 34Q1520 66 1510 100" stroke="#1c0b1c" stroke-width="4" fill="none"/>`;
  for (let i = 0; i < 30; i++) s += petal(1350 + r() * 250, 6 + r() * 100, .9 + r() * .6, r() * 360, .92);
  out(p + 'branch.svg', BW, BH, s);
  s = ''; for (let i = 0; i < 14; i++) s += petal(r() * 400, r() * 200, .45 + r() * .6, r() * 360, .35 + r() * .5);
  out(p + 'petals.svg', 400, 200, s);
}

// ===================== Clients stage scenes: 1600 x 900 =====================
// The character stands on the right; her head is near (1170, 330).
const SW = 1600, SH = 900, HX = 1170, HY = 330;

{ // Pidgeira: frozen night
  const r = rng(31), p = 'scenes/pidgeira/';
  out(p + 'base.svg', SW, SH, `<rect width="${SW}" height="${SH}" fill="url(#g)"/><rect width="${SW}" height="${SH}" fill="url(#h)"/>`,
    `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1229"/><stop offset=".55" stop-color="#18295a"/><stop offset="1" stop-color="#2b4378"/></linearGradient>
     <radialGradient id="h" cx="${HX / SW}" cy=".62" r=".5" gradientTransform="translate(${HX / SW} .62) scale(1 1.6) translate(${-HX / SW} -.62)"><stop offset="0" stop-color="#8fc8ff" stop-opacity=".38"/><stop offset="1" stop-color="#8fc8ff" stop-opacity="0"/></radialGradient>`);
  let s = '';
  const bands = [['#8fffe0', 120, .5], ['#8fc8ff', 190, .55], ['#c9a8ff', 250, .35]];
  bands.forEach(([col, y, o], i) => {
    const d = `M-100 ${y + 60}C300 ${y - 80} 600 ${y + 120} 900 ${y}S1400 ${y - 120} 1750 ${y + 30}`;
    s += `<path d="${d}" fill="none" stroke="url(#a${i})" stroke-width="140" opacity="${o * .25}"/><path d="${d}" fill="none" stroke="url(#a${i})" stroke-width="60" opacity="${o * .45}"/><path d="${d}" fill="none" stroke="url(#a${i})" stroke-width="8" opacity="${o * .3}"/>`;
  });
  out(p + 'aurora.svg', SW, SH, s, bands.map(([col], i) => `<linearGradient id="a${i}" x1="0" x2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity=".15"/></linearGradient>`).join(''));
  s = '';
  // Far glacier ridge, then nearer spires.
  s += `<path d="M0 640L140 600L260 630L420 560L560 610L700 540L860 590L980 520L1120 575L1260 505L1400 560L1520 520L1600 545V900H0Z" fill="#1f3468" opacity=".9"/>`;
  s += `<path d="M0 640L140 600L260 630L420 560L560 610L700 540L860 590L980 520L1120 575L1260 505L1400 560L1520 520L1600 545" fill="none" stroke="#cfe6ff" stroke-width="1.5" opacity=".45"/>`;
  for (let i = 0; i < 30; i++) {
    const x = 380 + r() * 1260, h = 120 + r() * 300, w = 26 + r() * 60, lean = (r() - .5) * 60;
    s += `<path d="M${f(x - w)} ${SH + 6}L${f(x + lean)} ${f(SH - h)}L${f(x + w * .6)} ${f(SH - h * .55)}L${f(x + w)} ${SH + 6}Z" fill="url(#s)" opacity="${f(.3 + r() * .45)}" stroke="#eef7ff" stroke-opacity=".45" stroke-width="1"/>`;
  }
  out(p + 'spires.svg', SW, SH, s, `<linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef7ff" stop-opacity=".9"/><stop offset=".5" stop-color="#8fc8ff" stop-opacity=".45"/><stop offset="1" stop-color="#2b4378" stop-opacity=".15"/></linearGradient>`);
  out(p + 'reticle.svg', 800, 800, reticle(800, '#cfe6ff', .4));
  out(p + 'snow-a.svg', 600, 600, flakes(r, 600, 600, 46, '#eef7ff', 2));
  out(p + 'snow-b.svg', 600, 600, flakes(r, 600, 600, 26, '#eef7ff', 3.2));
}

{ // Chiseyi: blood moon and sigil
  const r = rng(41), p = 'scenes/chiseyi/';
  out(p + 'base.svg', SW, SH, `<rect width="${SW}" height="${SH}" fill="url(#g)"/>` +
    `<path d="M0 760Q400 690 800 740T1600 700V900H0Z" fill="#14040a" opacity=".85"/>`,
    `<radialGradient id="g" cx="${HX / SW}" cy="${HY / SH}" r=".75" gradientTransform="translate(${HX / SW} ${HY / SH}) scale(.6 1) translate(${-HX / SW} ${-HY / SH})"><stop offset="0" stop-color="#6a1a28"/><stop offset=".55" stop-color="#3a0c16"/><stop offset="1" stop-color="#16040a"/></radialGradient>`);
  let s = `<circle cx="400" cy="400" r="390" fill="url(#gl)"/><circle cx="400" cy="400" r="210" fill="url(#m)"/>`;
  for (let i = 0; i < 9; i++) s += `<circle cx="${f(300 + r() * 200)}" cy="${f(300 + r() * 200)}" r="${f(10 + r() * 28)}" fill="#8f1424" opacity=".22"/>`;
  out(p + 'moon.svg', 800, 800, s,
    `<radialGradient id="m" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe9ec"/><stop offset=".35" stop-color="#ff8a94"/><stop offset="1" stop-color="#b3202f"/></radialGradient>
     <radialGradient id="gl"><stop offset=".5" stop-color="#ff6b78" stop-opacity=".45"/><stop offset="1" stop-color="#ff6b78" stop-opacity="0"/></radialGradient>`);
  out(p + 'sigil.svg', 1000, 1000, sigil(1000, 41));
  s = '';
  [[420, 150, 3], [560, 230, 2], [1450, 140, 2.6], [1530, 260, 1.6], [760, 110, 1.8], [1380, 520, 1.4], [300, 330, 1.3]].forEach(([x, y, k]) => { s += bat(x, y, k, '#12040a', .92); });
  for (let i = 0; i < 26; i++) { const x = 560 + r() * 1040, l = 16 + r() * 70, w = 5 + r() * 8; s += `<path d="M${f(x - w)} 0L${f(x - w * .6)} ${f(l)}A${f(w * .9)} ${f(w * .9)} 0 1 0 ${f(x + w * .6)} ${f(l)}L${f(x + w)} 0Z" fill="#8f1424"/>`; }
  s += `<rect x="0" y="0" width="${SW}" height="9" fill="#8f1424"/>`;
  out(p + 'bats.svg', SW, SH, s);
  out(p + 'motes-a.svg', 600, 600, flakes(r, 600, 600, 30, '#ff6b78', 2.4));
  out(p + 'motes-b.svg', 600, 600, flakes(r, 600, 600, 14, '#ffb3ba', 3.4));
}
console.log('scene art written to public/banners and public/scenes');

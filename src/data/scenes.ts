/**
 * Layered backdrop art made by scripts/gen-scenes.mjs.
 * `banners`: the Works profile header strip. `scenes`: the Meet the Clients stage.
 * Each layer is a separate SVG so it can be animated with transform and opacity only.
 *
 * Layer fields (all positions in the art's own units, the frame is w x h):
 * - src: a full-frame layer, or a square one when `box` is set: [centre x, centre y, size].
 * - tile: [width, height] repeats `src` as a drifting texture instead.
 * - intro: entrance animation on the Works banner (see scene-art.css).
 * - loop: ambient motion: spin, sway, pulse, bob, down, up, drift.
 */
export interface SceneLayer {
  src: string;
  box?: [number, number, number];
  tile?: [number, number];
  intro?: 'fade' | 'rise' | 'streak' | 'scope' | 'sigil' | 'pop' | 'burst' | 'slide';
  loop?: 'spin' | 'sway' | 'pulse' | 'bob' | 'down' | 'up' | 'drift';
  /** Left out on the cheaper effects tier (fx-lite). */
  extra?: boolean;
  /** Intro delay in ms. */
  delay?: number;
}

export interface SceneArt {
  w: number;
  h: number;
  /** Which part stays in view when the frame is cropped: 0 = left/top, 1 = right/bottom. */
  anchor: [number, number];
  layers: SceneLayer[];
}

const b = (id: string, file: string) => `/banners/${id}/${file}.svg`;
const s = (id: string, file: string) => `/scenes/${id}/${file}.svg`;

export const banners: Record<string, SceneArt> = {
  pidgeira: {
    w: 1600, h: 200, anchor: [1, .5],
    layers: [
      { src: b('pidgeira', 'base'), intro: 'fade' },
      { src: b('pidgeira', 'streaks'), intro: 'streak', delay: 180 },
      { src: b('pidgeira', 'reticle'), box: [1000, 100, 300], intro: 'scope', delay: 260 },
      { src: b('pidgeira', 'shards'), intro: 'rise', delay: 120 },
      { src: b('pidgeira', 'snow'), tile: [400, 200], intro: 'fade', loop: 'down', delay: 400 },
    ],
  },
  chiseyi: {
    w: 1600, h: 200, anchor: [1, .5],
    layers: [
      { src: b('chiseyi', 'base'), intro: 'fade' },
      { src: b('chiseyi', 'sigil'), box: [1000, 100, 400], intro: 'sigil', loop: 'spin', delay: 120 },
      { src: b('chiseyi', 'splatter'), intro: 'burst', delay: 520 },
      { src: b('chiseyi', 'paw'), box: [1000, 104, 56], intro: 'pop', delay: 600 },
      { src: b('chiseyi', 'motes'), tile: [400, 200], intro: 'fade', loop: 'up', delay: 500 },
    ],
  },
  miu: {
    w: 1600, h: 200, anchor: [1, .5],
    layers: [
      { src: b('miu', 'base'), intro: 'fade' },
      { src: b('miu', 'torii'), intro: 'rise', delay: 160 },
      { src: b('miu', 'branch'), intro: 'slide', delay: 300 },
      { src: b('miu', 'petals'), tile: [400, 200], intro: 'fade', loop: 'drift', delay: 420 },
    ],
  },
};

// The character stands on the right of the stage; her head is near (1170, 330).
export const scenes: Record<string, SceneArt> = {
  pidgeira: {
    w: 1600, h: 900, anchor: [.72, .5],
    layers: [
      { src: s('pidgeira', 'base') },
      { src: s('pidgeira', 'aurora'), loop: 'sway' },
      { src: s('pidgeira', 'reticle'), box: [1170, 360, 800], loop: 'spin' },
      { src: s('pidgeira', 'spires') },
      { src: s('pidgeira', 'snow-a'), tile: [600, 600], loop: 'down' },
      { src: s('pidgeira', 'snow-b'), tile: [600, 600], loop: 'down', extra: true },
    ],
  },
  chiseyi: {
    w: 1600, h: 900, anchor: [.72, .5],
    layers: [
      { src: s('chiseyi', 'base') },
      { src: s('chiseyi', 'moon'), box: [1170, 330, 800], loop: 'pulse' },
      { src: s('chiseyi', 'sigil'), box: [1170, 330, 1000], loop: 'spin' },
      { src: s('chiseyi', 'bats'), loop: 'bob' },
      { src: s('chiseyi', 'motes-a'), tile: [600, 600], loop: 'up' },
      { src: s('chiseyi', 'motes-b'), tile: [600, 600], loop: 'up', extra: true },
    ],
  },
};

/**
 * Pricing page content that is not in the service markdown files:
 * single edits beyond the short (video, MV), monthly bundles, monthly slots,
 * Creator Hub wording and the FAQ. Edit src/data/pricing.json.
 * The short edit, add-ons and the take lists stay in src/content/services/editing.md;
 * Creator Hub prices stay in src/content/services/web-design.md.
 */
import raw from './pricing.json';

export type Row = [string, string];

export interface BundleSize { shorts: number; highlights: number; thumbnails: number; price: number; usd: number; save: number }

export const pricing = raw as typeof raw & {
  edits: { id: string; name: string; who: string; price: string; usd: string; unit: string; from: boolean; note: string; rows: Row[]; cta: string; contact: string }[];
  bundles: { id: string; name: string; tag: string; who: string; note: string; sizes: BundleSize[]; start: number; rows: Row[]; cta: string; contact: string }[];
  hub: { intro: string; tiers: { name: string; tag?: string; who: string; points: string[] }[]; care: { name: string; text: string; price: string }; bigger: string };
};

/** Open monthly slots. 0 turns the bundle buttons into "Join the waitlist". */
export const slots = {
  total: raw.slots.total,
  open: Math.max(0, raw.slots.total - raw.slots.taken),
};

export const php = (n: number) => `PHP ${n.toLocaleString('en-US')}`;

/** A row whose value is empty is not set yet, so it is left off the page. */
export const filled = (rows: Row[]) => rows.filter(([, value]) => value.trim() !== '');

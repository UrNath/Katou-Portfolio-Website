# Proposal: Pricing page, monthly retainers, and one clear identity

Status: draft for Katou's approval. Nothing here is live yet. Every price marked **(confirm)** is a suggestion, not a decision.

Scope: copy, section structure and service packaging. Colours, fonts, the dark stage look and existing animations stay. The Pricing page also gets a new layout (asked for separately).

---

## 1. One identity: editor first, web design as the creator upgrade

**What's wrong today.** The Home hero gives "Video editor" and "UI/UX Developer" equal weight, and the tagline is "VTuber clip editor & creator web designer." A creator landing there can't tell which one is the main job. "UI/UX Developer" also reads like a job title for tech companies, not a service for streamers.

**Proposed hierarchy**

| Place | Now | Proposed |
|---|---|---|
| Home tags | Video editor · UI/UX Developer · Commissions open | VTuber clip editor · Creator websites · X monthly slots open |
| Home tagline | VTuber clip editor & creator web designer. | I turn your streams into shorts, highlights and thumbnails that keep people watching. |
| Home service buttons | Editing · UI/UX Developer | Monthly clips (→ Pricing, retainers) · Creator websites (→ Pricing, Creator Hub) |
| Home Featured sub | Shorts for TikTok and YouTube, with dynamic subtitles, motion graphics, and comedic timing. | Unchanged (already editor-first). |
| Site role (`site-settings.json`) | Short-form VTuber clip editor & creator web designer. | VTuber clip editor. Also builds creator websites. |
| Web design wording everywhere | "Sites, stores, and web apps for creators" | "Creator Hub: your own site for lore, commissions, clips and links" |

Web design keeps its own section and tiers, but every line talks about creator needs: a lore page, a commission page with your prices, a clip wall, a link hub. "Stores and full web apps" move to a small "Bigger project? Ask me" line instead of leading.

---

## 2. New Pricing page layout

**Revised 2026-12-02 after Katou's feedback:** most clients are small, growing VTubers, so pay-per-edit leads. The order is now: Video editing (Short edit PHP 1,000 · Video edit PHP 3,000 for 8 to 15 min · MV edit by quote) → Monthly bundles (the retainers, framed as "once you like my edits") → Creator Hub → FAQ. Home's service button reads "Video editing, from PHP 1,000" and the hero chip stays "Commissions open"; the slot count appears only on the bundles. Video and MV turnaround, and the MV price, are still to be set. The numbered list below is the first draft.

Order follows what a visitor decides first: *can I book you → what do I get each month → can I try one first → what else can you do*.

1. **Header strip**
   Title "Pricing", plus an availability readout: `Editing · 2 of 4 monthly slots open` and `Creator Hub · Open`. Jump tabs: **Monthly** · **Single edits** · **Creator Hub**.

2. **How monthly works** (one line of three steps, small)
   Pick a plan → send your VODs or timestamps → get your clips in batches all month.

3. **Monthly retainers** (the main section, two big cards side by side, one column on phones)
   Each card leads with the deliverable counts as big numbers, so a creator sees "12 shorts + 12 thumbnails" before reading any detail.

   | | Starter Clip Retainer | Growth Streamer Retainer |
   |---|---|---|
   | For | Streamers starting shorts, 1 to 2 streams a week | Weekly streamers who want shorts *and* a YouTube channel |
   | Shorts / month | 8 to 12 (you pick 8, 10 or 12) | 16 to 20 |
   | Highlight videos | — | 2 to 4 |
   | Thumbnails | One per short | Thumbnail pack: one per short and per highlight |
   | Revisions | Unlimited minor, 2 major per clip (same as now) | Same |
   | Delivery | In weekly batches | In weekly batches |
   | Price | **(confirm)** | **(confirm)** |
   | Button | Pick Starter → contact form with "Starter retainer" preselected | Pick Growth → "Growth retainer" |

   Under the cards: "Not sure which? Message me on Discord and tell me how often you stream."

4. **Single edits** (smaller, below the retainers: "Want to try one first?")
   The existing Short edit card (PHP 1,000, up to 1 min, 9:16, 1 to 3 days), the add-ons (extra major revision PHP 250, thumbnail PHP 500), and the I take / I don't take lists. The MV card stays hidden until MV pricing is real (today it says "Placeholder").

5. **Creator Hub** (web design as the upgrade)
   Headline: "Give your community a home." Three tiers, renamed for creators, existing prices kept:
   - **Link Hub** — $60 (≈ ₱3,800): one page with links, schedule, clips.
   - **Creator Portfolio** — $200 (≈ ₱12,500): lore/about, clip grid, contact form. Marked "Most creators pick this" only if you want that claim.
   - **Full Creator Hub** — $450 (≈ ₱28,000): lore, commission/pricing page, filterable clips, animation. "This site is one."
   Add-on shown prominently, not hidden in a list: **Monthly care: $20/month** (updates, new clips, price changes). Process strip: Brief → Design → Build → Launch.

6. **Short FAQ** (4 questions, links to Terms)
   What counts as a revision · How payment works for monthly plans · What if I stream less one month · Can I switch plans.

7. **Closing band**: "Ready? Pick a plan or just say hi on Discord." Two buttons.

---

## 3. Contact flow

- Service dropdown becomes: Starter retainer · Growth retainer · Single edit · Creator Hub (Link Hub / Portfolio / Full) · Not sure yet. Pricing buttons preselect the right one, as the current `?service=` link already does.
- The Discord card's status chips change to the same slot readout as Pricing: `2 of 4 monthly slots open`.
- When slots hit 0, retainer buttons say "Join the waitlist" (the existing closed/waitlist behaviour, reused).
- Slot numbers live in `src/data/status.json` (`slotsTotal`, `slotsTaken`), one place to update.

---

## 4. Your answers (2026-12-02), worked into prices

Rule: about 15% off single rates, thumbnails included. Single rates: short + thumbnail PHP 1,500; highlight (8 to 15 min) PHP 3,000 + thumbnail PHP 500 = PHP 3,500. Dollar lines use the site's rate, ₱3,800 = $60.

| Plan | Contents per month | Single-rate value | Retainer price |
|---|---|---|---|
| Starter 8 | 8 shorts + 8 thumbnails | PHP 12,000 | **PHP 10,000** (≈ $158) |
| Starter 10 | 10 shorts + 10 thumbnails | PHP 15,000 | **PHP 12,500** (≈ $197) |
| Starter 12 | 12 shorts + 12 thumbnails | PHP 18,000 | **PHP 15,000** (≈ $237) |
| Growth 16 | 16 shorts + 2 highlights + 18 thumbnails | PHP 31,000 | **PHP 26,500** (≈ $418) |
| Growth 18 | 18 shorts + 3 highlights + 21 thumbnails | PHP 37,500 | **PHP 32,000** (≈ $505) |
| Growth 20 | 20 shorts + 4 highlights + 24 thumbnails | PHP 44,000 | **PHP 37,500** (≈ $592) |

Note: the earlier question guessed Growth at "roughly PHP 25,000 to 30,000". Applying the same 15% rule properly gives PHP 26,500 to 37,500.

The cards show a size picker (8 / 10 / 12 and 16 / 18 / 20) that updates the price, and say "Save PHP 2,000 to 6,500 a month vs single edits".

Slots: 4 total, 0 taken → "4 of 4 monthly slots open".
Rules: paid upfront each month before work starts; unused clips roll over for one month.

## 5. Original open questions

1. **Retainer prices.** Today one short is PHP 1,000 and one thumbnail PHP 500. Starter at 10 shorts + 10 thumbnails is PHP 15,000 at single rates; Growth at 18 shorts + 3 highlights + 21 thumbnails is more, but highlight videos have no price yet.
2. **How many monthly slots** you can take, and how many are taken right now.
3. **Highlight video length** (e.g. 8 to 15 minutes) so the Growth card can say what one is.
4. **Monthly rules**: do unused clips roll over to next month, and is payment monthly upfront?
5. **Renaming** "UI/UX Developer" to "Creator websites" on Home.

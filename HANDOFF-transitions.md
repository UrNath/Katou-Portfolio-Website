# Handoff: page-transition mockups for the NassuKatou site

Paste this file (or its path on branch `katou/loving-ptolemy-vie4im`) into a new chat. It supersedes `NOTES-transitions.md`.

## 1. What the user wants
Reference mockups (artifacts) for the live site's page-switch animations, so they can be fed to the real editor.
- Based on yejji.net's About<->Contact swipe: smooth slide plus slanted clip-path wipe, x-scale squash at start and end.
- A different switch animation per destination page: Home, Works, Clients, Pricing, Terms, Contact.
- Adaptive entrance animations: when a page loads or navigates in, its main elements animate in with motion + scale that matches that page's switch animation.
- Artifacts show only the site at a fixed ratio (1904x952, scaled to fit any window). No instruction text, labels or captions.
- Exact pixel layout matters: "don't change the ratio". The user's screen is 1904x952 (taskbar and browser tabs ignored).

## 2. Artifacts (both private; read them with the Artifact tool `action: "read"`, they hold the full HTML/JS)
| Artifact | URL | Version | State |
|---|---|---|---|
| Main (all six pages) | https://claude.ai/artifact/1KibmKPomrwN1A6HWpxiAf | v3 | Done. Clients entrance is intentionally blank here (user's instruction). |
| Clients special transition | https://claude.ai/artifact/3SasPSoJhtJ2eSfRfXMqRx | v2 | Same site mockup, but any switch to or from Clients plays the special transition. |

To change either: read it, edit, republish with the same `url` (keeps the link). Both are single self-contained HTML files with the images embedded as base64 (about 390 KB and 400 KB).

## 3. How the artifacts work (so you can edit without rebuilding)
- Fixed `#stage` 1904x952 scaled to the window. Header (81px) is persistent; six `.page` layers (871px tall) stack in `#pages`.
- Engine: `go(to)` runs a requestAnimationFrame timeline (about 1150 ms, ease `cubic-bezier(.76,0,.24,1)`). `SIG` holds each destination's clip-path shape + parallax + ribbon colours:
  - Home: slanted slab along the left shelf
  - Works: wall rises through a slanted horizontal edge
  - Clients (main artifact): diagonal fan to the bottom-left
  - Pricing: rotating diamond iris
  - Terms: unrolls from the centre line with an x-scale breathe
  - Contact: blooms out of the nav CONTACT button
- Going backward (to a lower index) puts the destination page on top and reverses the wipe, like yejji.
- Entrances: `EN[page][group](dir, centre, index)` returns `{dx, dy, s/sx/sy, o (origin), dl, du}`; elements carry `data-e="group"`. Applied via `translate`/`scale` CSS properties.
- Nav pill (lime) slides and stretches between items; on Contact it fades out so the button reads as an outline.
- Clients special artifact only: `goClients()` overrides `go()` for to/from Clients. Cover = slanted slats (12 degree slant matching the nav) dropping from alternating top/bottom in site blues with lime/gold edge lines. Swap = diamond lattice pops out from the centre, light streak, then signal tear (lime/sky channel split, scanlines, SVG static, tear bars). Reveal = slats leave the opposite way, then the Clients entrance runs (name slams in oversized, art cuts in from right, tags/quote/tabs/strip slide, reels and socials rise).
- Honours `prefers-reduced-motion` (falls back to a fade).

## 4. Source of truth for layouts
- Real navbar geometry (fixed spacing, no overlaps): Home x944.9 w98.2, Works 1043.1/113, Clients 1156.1/125.9, Pricing 1282/122.5, Terms 1404.5/109.6, diamond icons at 1530.3 and 1600.3 (60.1 box), Contact 1672.8 w156.8, height 50 at y15. Logo at x80.6.
- Newest repo branch with the navbar fix: `origin/katou/nifty-pasteur-rsp1om` (Astro site). Works, Terms and Clients layers were rebuilt from it by measuring the running dev server at a 1919 px viewport (1904 + 15 px scrollbar).
- Latest live preview (Vercel, protected; needs the share link the user pasted in chat): `https://nassukatou-site-6rq0v380l-ano19.vercel.app/contact?_vercel_share=...`. Contact and Clients layers match it. If you need it again, ask the user for a fresh share link.
- Pricing, Home: invented designs the user approved. Pricing is liked and must stay as is.
- Clients layer now matches the live page: diamond reel buttons (Reel 01-03 at y~645, labels y720), weapon strip y756, socials y819, name y219.
- Real data used: creators Miu (@miuonivt, 38 edits), Pidgeira (@pidgeira, 8), Chiseyi (@chiseyi, 5); editing PHP 1,000; web design $60 / $200 / $450; terms text from `src/data/terms.json`.

## 5. Decisions and feedback so far
- Home layout: character left, info right, no card behind the character, full-size to the bottom edge; status items are diamond icons without containers. Cutout of the character was made from the user's art (`p/katou4.png`, 707x883 transparent).
- Do not show invented text/announcements in the Clients transition. Do not reference Persona 5 obviously (no red/black/white palette, no star, no ransom lettering). Use the site's own colours. The ZZZ-style glitch is fine.
- User paused the Clients animation earlier because it was broken on the live site, then said it was fixed.
- Keep the navbar un-overlapped.

## 6. Open / next tasks
1. Wait for the user's feedback on Clients v2 (speed, lattice density, colours). Entrance there is already implemented.
2. Make redesign PNGs for the Editing and Web design pages that match the Pricing page's look ("send me later"). Size 1904x952, no instruction text.
3. Optional: if the user wants the Clients special transition merged into the main artifact, port `goClients()`, the `#fx` SVG and `EN.clients` from artifact 2 into artifact 1 (the main one deliberately leaves Clients blank for now).
4. The Terms link in the Contact panel is only styled; no click behaviour. Real Terms layer shows only the first three accordions (General open, Editing, Revisions) as on the live page.

## 7. Environment notes
- Cloud session, repo `UrNath/Katou-Portfolio-Website`, dev branch `katou/loving-ptolemy-vie4im` (this file and `NOTES-transitions.md` are committed there). No pull request was opened.
- The environment's network is now unrestricted (yejji.net and the Vercel preview were reachable).
- Screens captured with Playwright (Chromium preinstalled, `--hide-scrollbars`); transitions were verified by stepping a fake clock (`page.clock`) and saving frames.
- The build scripts lived in the session scratchpad and may be gone. The artifacts are the working source; edit those instead of rebuilding.
- Astro dev server of the real site was started from a git worktree at `/tmp/site` for measuring; it is not part of the repo.
- Image assets in the artifacts: posters from `src/assets/posters`, Pidgeira art from `public/clients/` on the nifty-pasteur branch.

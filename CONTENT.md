# Content

Placeholder copy, prices, statuses, and clips live in data files. Components read those files. Do not hardcode a price or a status in a component.

The contact email is `nassukatou@gmail.com`. Socials are Discord, YouTube, TikTok, and X, all under `nassukatou`, in `src/data/site-settings.json`. Clip pages are real edits for Pidgeira, Chi, and Miu.

Editing has one real package: **Short edit**, PHP 1,000, up to 1 minute, for YouTube Shorts or TikTok (9:16), unlimited minor revisions, 2 major revisions, and a 1 to 3 day turnaround. Includes lists those lines without placeholder markers. Add-ons: an extra major revision is PHP 250 (≈ $4), and a thumbnail is PHP 500 each (≈ $8). The dollar lines use the web design rate, ₱3,800 = $60.

Web design prices are real, in `src/content/services/web-design.md`. USD is the listed price. Each tier has `approx` for the smaller muted peso line (`≈ ₱…`). Link Hub is $60 (≈ ₱3,800), Portfolio is $200 (≈ ₱12,500), Full Custom is $450 (≈ ₱28,000). Add-ons: Extra page $15, Rush +50%, Extra revision round $10, Maintenance $20/month. There is no launch discount. `Prices updated Sep 2026` comes from `src/data/status.ts`. Editing and web design are both `open`, shown as “Open”.

The visual layer is Paper & Stage: cream page, white tiles, and a dark stage for the hub banner, the editing price card, the footer, and the clip viewer. `characterArt` in `src/data/site.ts` is off. Turn it on only for human-drawn art. Editing’s “I take” and “I don’t take” lists are marked with a TODO for Katou to review. Web design takes link hubs, portfolios, custom sites, stores and checkout, and full web apps, and its “I don’t take” list is empty.

`/terms` follows the VGen terms at vgen.co/ByAvery, including the Shorts scope and the revision split. The 50% down payment from that page is omitted. The general section does not call the style high-retention or fast-paced. `/terms#refunds` is the payment section. `/terms#revisions` defines minor and major, and prices an extra major revision at PHP 250 (≈ $4). Public copy says commission, not booking.

Compare tiers is hidden while a service has only one tier. To add a package, append a tier and one value on every `compare` row. The disclosure and the swipe row come back when there are two or more tiers.

## Pricing page (Dec 2026)

`/pricing` leads with pay-per-edit, then monthly bundles, then Creator Hub, then a short FAQ. Small, growing VTubers are the main audience, so single edits come first.

- The **Short edit**, add-ons and the take lists still come from `src/content/services/editing.md`. Creator Hub prices come from `src/content/services/web-design.md`.
- Everything else is in `src/data/pricing.json`: the **Video edit** (PHP 3,000, 8 to 15 min) and **MV edit** (quote) cards, the two monthly bundles with their sizes and prices, the monthly slot count (`slots.total`, `slots.taken`), the Creator Hub names and blurbs, the Monthly care line, and the FAQ.
- A row with an empty value (for example Video and MV turnaround) is left off the page until it is filled in.
- When open slots reach 0, the bundle buttons read "Join the waitlist" and the slot chip turns peach.
- Video edits are priced per minute, rounded up, no minimum: normal edit (subtitles, motion graphics, a few effects) PHP 500 a minute, high-retention edit (same effects and pacing as the shorts) PHP 1,000 a minute.
- Bundle price = shorts × PHP 1,000, minus a discount that grows PHP 500 per size: Starter 8 / 10 / 12 take off 500 / 1,000 / 1,500, Growth 16 / 18 / 20 take off 2,000 / 2,500 / 3,000. Every thumbnail is free. Prices: Starter PHP 7,500 / 9,000 / 10,500, Growth PHP 14,000 / 15,500 / 17,000. In Growth the shorts are an allowance (PHP 1,000 each) that can be swapped for normal videos at PHP 425 a minute (85% of PHP 500). "Save" compares against single shorts with paid thumbnails (PHP 500 each). Dollar lines use ₱3,800 = $60. Paid upfront each month; unused clips roll over one month.
- Contact form services: Short edit, Video edit, MV edit, Monthly bundle: Starter, Monthly bundle: Growth, Creator Hub website, Not sure yet. Pricing buttons preselect them with `?service=`. The old `?service=editing` still works and picks Short edit.
- Home: tags read "VTuber clip editor · Creator websites · Commissions open". The tagline is `role` in `src/data/site-settings.json`.

## Where things live

| What | File |
|---|---|
| Editing and Web design status, and the “updated” month | `src/data/status.ts` |
| Name, role, email, social URLs | `src/data/site.ts` |
| Hub route labels | `src/data/routes.ts` |
| Editing packages, tiers, add-ons, scope | `src/content/services/editing.md` |
| Web design packages, process, tiers, add-ons | `src/content/services/web-design.md` |
| Terms and FAQ | `src/data/terms.ts` |
| Contact form options and guidelines | `src/data/contact.ts` |
| Filter tag labels | `src/data/works-layout.json` `tags`, rendered by `src/data/tags.ts` |
| Clip list | `src/data/clips.json` |
| Posters | `src/assets/posters/` |
| Preview loops | `public/media/previews/` |

Status is one value per service: `'open'`, `'waitlist'`, or `'closed'`. The visible words are in `statusLabel` in `src/data/status.ts` (`Open`, `Waitlist`, `Closed`). Closed turns the service button into “Join the waitlist”. Waitlist keeps the normal label.

`/terms#refunds` opens the payment section. Section ids are in `src/data/terms.ts`.

## Clips

`src/data/clips.json` is the list, newest first. The hub and Works counts are calculated from `clips.length` (51 videos as of this update). View counts and `tiktokMatchConfidence` are not shown. `tagsSuggested` is true on every item, so the tags are kept. Tag chips come from `works-layout.json` and stay visible even when no clip uses that tag yet.

The hub is featured-only. It centers `chi-c3` (`heroFeatured`). The dimmed neighbors, the Works thumbnails, and the hub viewer use only the featured clips, in this order: `chi-c3`, `chi-c4`, `pidge-p7`, `pidge-p8`, `pidge-p3`. Miu stays on `/works`, newest first. Cards read `Edit for @handle` (Pidgeira `@pidgeira`, Chi `@chiseyi`, Miu `@miuonivt`).

Landscape items (`orientation: "landscape"`, 16:9) render inside **Long Form Videos** on `/works`, grouped under **Vlogs**, **MVs**, or **Normal Videos** (in that order). Set `longFormCategory` to `vlogs`, `mvs`, or `normal` in `src/data/clips.json`; the normal category is the fallback when omitted. The category is also editable through Keystatic and the studio. `miu-ms17` is square in the source and already padded to 9:16, and its `orientation` is `vertical`, so it stays in the short grid. The viewer sizes the frame to 9:16 or 16:9 from that same flag.

Creator chips come from `src/data/works-layout.json`, in that order, and stay visible even when a new client has no videos yet. The current chips are `/works?creator=pidge`, `/works?creator=chi`, and `/works?creator=miu`. Tag chips use `/works?tag=` plus the slug (`highlights`, `gaming`, `funny`, `karaoke-music`, `mv`, `collab`). One filter is active at a time.

Works sections also come from `works-layout.json`. Shorts hold vertical clips, Long Form Videos hold landscape clips, and a clip with `section` set is filed into that section. Thumbnails live in `src/data/thumbnails.json` and only appear once that list has an item. Empty sections stay off the page.

### Add a clip

1. Add the poster WebP to `src/assets/posters/{id}.webp`. Vertical posters are 540×960. Landscape posters are 960×540. The build emits AVIF and WebP through `astro:assets`.
2. Add a muted H.264 MP4, about 5 seconds, faststart, no audio, to `public/media/previews/{id}.mp4`.
3. Append an object to `src/data/clips.json` (newest at the top). Fields the site reads: `id`, `creator`, `channelHandle`, `title`, `youtubeUrl`, `tiktokUrl` (or `null`), `uploadDate`, `durationSec`, `orientation` (`vertical` or `landscape`), `aspectRatio`, `poster`, `preview`, `tags`, `featured`, `heroFeatured`. Leave `viewCount` and `tiktokMatchConfidence` out of the UI.
4. Only one clip should have `heroFeatured: true`. That clip also gets the page-transition name. Other `featured` clips are the hub’s previous and next.
5. Tapping a clip embeds the original YouTube or TikTok post, with sound. The hover loops stay silent. A null `tiktokUrl` hides the TikTok button. Previews stay `preload="none"` until the card is on screen, and only one plays. `prefers-reduced-motion` and Save-Data stay on the poster.

### Move previews to Vercel Blob or a CDN

The loops are about 13 MB and are committed under `public/media/previews/` for now. `vercel.json` caches `/media/previews/*` for a year. To serve them from Blob or another CDN later:

1. Upload every file in `public/media/previews/` to the bucket. Keep the file names (`miu-ms5.mp4`).
2. Set `previewBase` in `src/data/site.ts` to the origin with no trailing slash, for example `https://….public.blob.vercel-storage.com/previews`. `src/lib/clips.ts` then requests `{previewBase}/{filename}` instead of `/media/previews/{filename}`.
3. Delete `public/media/previews/` from the repo so the static build stops shipping the MP4s.
4. Leave the posters in `src/assets/posters/`. Those stay in the image pipeline.

## Editor

`/admin` is the studio. It is unlisted and `noindex`. Use it to add or remove videos, arrange the home reel, add a client filter, add a section (shorts, long videos, thumbnails, or a custom group), add thumbnails, edit the tag filters, and edit the Terms page (`src/data/terms.json`). Prices and contact stay in Keystatic at `/keystatic`. The README has the GitHub sign-in steps for the studio, and the separate Keystatic GitHub App.

The chips after the client names on Works are the `tags` list in `src/data/works-layout.json`. The Tags tab in the studio renames, reorders, and removes them. A new tag shows on Works after Save. Choosing it leaves the videos that use that tag. A tag with no video still shows, so it can be filed onto clips first. An empty list hides those chips. The search box matches titles, client names, and tags, and it stays on when a chip is selected.

Do not add these clip ids back. They are not Katou’s edits: `miu-ms25` (ROSÉ & Bruno Mars APT. Valorant parody), `miu-mv1` (Miu's London Anime and Gaming Con 2026 Performance), `miu-mv40` (kawaikute gomen HoneyWorks cover), `pidge-p6` (pidge stream core no. 1). They are also filtered out in `src/lib/clips.ts`, and `pidge-p6` is not in `src/data/hub-order.json`.

Saving Editing or Web design rewrites that markdown file. Comments in the frontmatter are not kept. Editing’s “I take” and “I don’t take” fields are marked as drafts in the editor.

## Generating authentic posters and previews

Run `scripts/build-clip-media.py` with a local copy of a video you edited, or its original YouTube URL, to make a WebP poster and a silent 5-second H.264 preview. It requires ffmpeg/ffprobe; YouTube sources also need `yt-dlp` installed. If YouTube restricts downloads, use the original edited video file instead. Never substitute generated/fictional images for actual frames.

```sh
python3 scripts/build-clip-media.py chi-c5 'https://www.youtube.com/shorts/CV0M6jECxoM'
python3 scripts/build-clip-media.py chi-c6 'https://www.youtube.com/shorts/eFPKjgtlaHs'
```

Once complete, add the files under `src/assets/posters/` and `public/media/previews/` to GitHub. Full source footage is not committed. The source YouTube thumbnails are a fallback until those assets exist. The Monster Hunter and Italy vlog uploads are now linked to their original YouTube videos. The Italy vlog is under `vlogs` and Monster Hunter is under `normal`.

### Per-video thumbnail editor

The private `/admin` Studio's **Videos** tab now has an **Edit thumbnail** control on each video row. It accepts a local JPG, PNG, or WebP file (up to 4 MB), optimizes it server-side to WebP (540×960 for shorts; 960×540 for long-form), and stores it under `public/media/posters/{id}.webp`. In production the upload requires the existing studio's GitHub OAuth session or repository token; the image commit triggers Vercel deployment. **Click Studio Save after uploading** so `clips.json` points at the new public poster path. The upload and catalog save are separate steps. Alternatively paste an HTTPS image URL and apply it, or revert to the bundled poster or YouTube's public thumbnail. Keystatic also exposes `posterUrl` and its existing poster image upload. The dedicated **Thumbnails** tab is for standalone design projects, not video poster thumbnails.

In `src/lib/clips.ts`, a selected `posterUrl` overrides the bundled poster file, including for `/media/posters/...`; when there is no override, the optimized WebP from `src/assets/posters` is preferred, then the original YouTube thumbnail. The new Miu Monster Hunter and Italy vlog entries use authentic YouTube thumbnails and have no fabricated duration or upload date. The two Chi shorts also have local WebP thumbnails; their hover-preview MP4s remain absent until authentic video files are available.


## Works thumbnail gallery

The public `/works` page has a **Thumbnails** section populated from `src/data/thumbnails.json`. The initial set is all 11 existing long-form video posters plus the Chi "i swear im an alpha ahah .." short poster: **12 gallery items**, separate from the 51 video edit cards. Some of these thumbnails may have been designed by others. The gallery notes that credits vary, and its presence **must not be represented as thumbnail design credit**. The owner can remove entries not designed by them from the private Studio. Removing a gallery entry never deletes a video or poster asset.

To avoid duplicate files, seeded entries use `image: "clip:miu-mv42"` (or a corresponding video id). At build time, `loadThumbnails(clips)` resolves that reference to the video's optimized poster. Any gallery entry can later have its `image` overridden with an HTTPS image URL or uploaded `/media/thumbnails/<id>.webp`. A `vertical` or `landscape` orientation preserves the portrait Chi thumbnail alongside landscape posters.

In **`/admin` → Thumbnails**, use Edit to change an entry's title, client, handle, image, linked video, and layout; Up/Down to reorder; Remove to hide work that is not yours. The Add form can prefill from any video. A saved gallery entry can have a custom JPG, PNG or WebP uploaded (max 4 MB): the upload endpoint writes an optimized WebP to GitHub and returns its public URL, then the Studio Save button publishes the `thumbnails.json` change. For new entries, Save the new entry before uploading an image. This is separate from **`/admin` → Videos → Edit thumbnail**, which changes the video card's poster.

## Works filters and clean thumbnail cards

On `/works`, content types **Short Form**, **Long Form**, and **Thumbnails** use a separate filter row from VTuber/client filters and optional tags. Each dimension is independent: selecting `Chi` and `Thumbnails` displays only Chi's thumbnail designs, selecting `Miu` and `Long Form` displays Miu's long videos, etc. `All creators`, `All types`, and `All tags` each clear only their corresponding selection. Filters are reflected in shareable URL search parameters `creator`, `type`, and `tag`; existing `?creator=...` and `?tag=...` links keep working. Search text `q` works simultaneously with each filter. Visible-card counts and empty sections are updated after filtering.

Thumbnail cards intentionally have **no visible overlay text or gradient**, including on mobile. Titles remain searchable and available via the card's accessible label and in the enlarged thumbnail dialog.

## Meet the Clients

`/clients` is a character-select page. One entry per creator chip that has videos. Profile facts live in `src/data/clients.ts`: description, type, class, element, main weapon, YouTube / Discord / TikTok links, stage colours, and skins. A `null` field shows on the page as a marked placeholder; do not fill unknowns in. A skin with `art: null` shows the dashed "Character art placeholder" frame.

Character art is a transparent cutout in `public/clients/`, kept separate from the backdrop so the two layers move independently. Pidgeira's current art is `pidge-cat.webp`; her former rat thief persona is the `rat-thief` skin (`pidge-foreground.webp` over `pidge-background.webp`). Chi and Miu have no art yet.

The three highlight diamonds per client are that client's vertical clips with a preview loop, featured ones first (chosen in `src/pages/clients.astro`). A slot with no clip renders as a placeholder. Previews load on hover, focus, or first tap, never on their own.

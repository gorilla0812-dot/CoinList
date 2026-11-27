# CoinList Project Handoff

Created: 2026-06-13
Last updated: 2026-11-27
Workspace (current, macOS): `/Users/fridaytsai/Documents/ClaudeWorkspace/CoinList`
Repository layout: the project was **flattened** on 2026-06-14. App files now live at the **repo root** (`index.html`, `app.js`, `styles.css`, `data/`, `assets/`) — the old double-nested `CoinList/CoinList/` layout is gone. Paths in older historical notes that say `CoinList/<file>` mean `<file>` at the repo root.

## Purpose

CoinList is a local static viewer for circulating linear coin series by country or currency area. It collects each denomination, visible coin date range, design description, material, edge, physical specs, source links, and front/back coin images.

The current project is a browser-only static app. It can be opened directly from `index.html` (or served via any static HTTP server); there is no backend service or build step requirement.

## 2026-11-27 Update

Current verified scale: **32 jurisdictions (19 official, 13 secondary; 26 named source entries), 205 coins, 205 image entries (197 full obverse+reverse pairs + 8 intentionally reverse-only Euro common-side coins), 401 local image files (0 missing, 0 orphans, 0 composite crops), ~47MB `assets/coin-images/`, ~46MB `.git`**. Specs (`data/coin-specs.js`) cover 205/205 coins, and English i18n (`data/coins-en.js`) covers 205/205 coins and 32/32 jurisdiction notes.

Work completed on 2026-11-27:

1. **Documentation & `.dockerignore` synced** (`5a13c4f`): updated `.dockerignore` to exclude both `.jpg` and `.png` reference screenshots, updated `README.md` for the 32-jurisdiction / 205-coin catalog, and refreshed this handoff doc.
2. **Audit / `#7` review bugs fixed** (`832918c`):
   - Added `sourceId: "numista"` (`Numista - World Coin Catalog`, `secondary`) to `COIN_DATA.sources` in `data/coins.js` (now 26 named source entries) and updated `meta.scope` from 20 to 32 jurisdictions.
   - Fixed `getTone()` metal-color classification in `app.js` (cupronickel / `白銅` / `銅鎳`, Nordic gold / `北歐金`, bimetallic `雙色包覆`, brass vs bronze/copper).
   - Fixed selection sync (`resolveSelectedId()` before view render) and table accessibility (`tabindex`, Enter/Space keyboard selection, active row highlighting, `role="tab"` + `aria-selected`).
   - Fixed Iranian Solar Hijri date-range sorting in `extractYear()` so SH years convert to Gregorian equivalents when sorting.
   - Added English `issuerTranslations`, localized CSV export headers/values in EN mode, `safeExternalUrl()` validation, safe `localStorage` wrappers, and dark-mode contrast fixes.
3. **Gallery + Theater & Filmstrip UI upgrade** (`8f90e2d`, `8a5a7c0`):
   - Replaced the legacy card + fixed side-panel layout with a gallery-first visual experience: large coin cards, global face switcher (`看正面` / `看反面` / `正反並排`), single-coin 3D flip (`↻`), horizontal country quick-select strip with expand toggle, and a slide-over Filter & Collection Stats drawer.
   - Added the immersive **Theater & Filmstrip** modal with side-by-side / single close-up view, **2-coin Compare** mode, slide-in Info drawer (specs, design descriptions, issuer, sources, license), bottom Filmstrip navigator, and keyboard shortcuts (`←`/`→`, `Space`, `C`, `I`, `Esc`).
   - Upgraded **Scale view** (`比例`) to render real coin thumbnails sized proportionally to `diameterMm`.
   - Added **Mobile UX** (2-column gallery, dedicated mobile face/view strip, mobile theater with touch swipe, zero horizontal overflow at `390×844`).
   - Removed the temporary Proposal C prototype badge/title suffix for production, regenerated compressed reference screenshots (`coin-viewer-screenshot.jpg` and `coin-viewer-mobile.jpg`), and updated docs.
4. **Local coin image audit fixes** (`906e26c`): fixed obverse/reverse swaps, re-encoded WebP-as-JPG mismatches (0 format-vs-extension mismatches), and corrected metadata inaccuracies.
5. **23-coin Numista image upgrade & PHP standalone photo migration** *(pending commit)*:
   - Replaced 16 audited coin image pairs/obverses with verified, compressed (≤512px progressive JPEG) Numista community photos (`jpy-1` #983, `krw-5` #7855, `krw-10` #1654, `inr-0-50` #23187 watermark-free lotus series, `inr-1` #24941 standard circulating ₹1 with synced `coins.js`/`coins-en.js`, `usd-0-05` #50 forward-facing Jefferson, `xcd-0-10` #5712 & `xcd-0-25` #5714 IRB QEII 4th portrait, `aud-0-05`/`0-10`/`0-20`/`0-50` per-denomination silver Charles III obverses paired with clean official RAM reverses, `hkd-5` #1576 & `hkd-0-20` #1584 color-matched `.jpg` pairs, `idr-1000` #102251 with §5 obverse/reverse orientation aligned to `coins.js`, and `try-0-10` #399188 natural brass color).
   - Replaced all 7 low-res composite-cropped Philippines coins (`php-0-01` through `php-20`, including nonagonal `php-5` and bimetallic `php-20`) with standalone 512px Numista `.jpg` pairs (`#138806`–`#187353`), deleted obsolete `php-0-01-obverse.png` (and 7 obsolete India/HK `.png` files), and removed unused `officialCroppedPair`/`crop` helpers from `data/coin-images.js`.
   - Total `assets/coin-images/`: **401 files**, **~47MB**, 0 missing, 0 orphans, 0 format mismatches, 0 files >512px, 0 files <240px.

## 2026-08-25 – 2026-11-26 Update (Historical)

Current verified scale (synced with `origin/main` at `0cf12ca`): **32 jurisdictions, 205 coins, 205 image entries (197 full obverse+reverse pairs + 8 intentionally reverse-only Euro common-side coins), 384 local image files (0 missing, 0 orphans), ~48MB `assets/coin-images/`, ~46MB `.git`**. Specs (`data/coin-specs.js`) cover 205/205 coins, and English i18n (`data/coins-en.js`) covers 205/205 coins and 32/32 jurisdiction notes.

Work completed since the 2026-06-16 handoff:

1. **Resolved previous image gaps (`cad-2` obverse & Hong Kong 3 sides)**:
   - `cad-2` (Canada $2 toonie) now has a full pair: `cad-2-obverse.jpg` (Numista – © Monéphil) + `cad-2-reverse.webp` (Royal Canadian Mint).
   - Hong Kong `hkd-0-50` reverse, `hkd-2` obverse, and `hkd-5` obverse (previously clipped HKMA leaflet images) were replaced with complete-coin Numista community photos (`c5bb02e`). All 7 HK denominations now have complete obverse+reverse images.
2. **UK per-denomination obverses fixed** (`91c67a5`, 2026-08-25): replaced the shared heptagonal 50p KCIII crop with per-denomination 2023 KCIII definitive obverses (`gbp-0-01-obverse.jpg` … `gbp-2-obverse.jpg`) matching each coin's actual shape and metal color, cropped and compressed to ≤512px. Dropped the now-unused `royalMintPair` helper in `data/coin-images.js`. Only `php-0-01-obverse.png` remains as a multi-coin CSS `crop(...)` composite.
3. **Working tree slimmed** (`70c52f1`, 2026-08-25): dropped stale PDF copies in `Doc/` (the `.md` files are canonical and regenerable to PDF when needed) and re-encoded reference screenshots as small JPEGs (`coin-viewer-screenshot.jpg` ~30KB, `coin-viewer-mobile.jpg` ~7KB; 3.4MB → ~37KB).
4. **Git history slimmed & assets restored** (`0cf12ca`, 2026-08-25): purged historical image blobs from past commits via `git filter-repo` (shrinking `.git` to ~46MB) and re-added the current 384 assets cleanly at `0cf12ca`. Note: commit hashes across the repo were rewritten during history slimming, and older commits no longer carry historical image versions.
5. **Documentation & `.dockerignore` synced** (2026-11-26): updated `.dockerignore` to exclude both `.jpg` and `.png` reference screenshots for Zeabur builds, rewrote `README.md` to reflect the current 32-jurisdiction / 205-coin viewer, and refreshed this handoff doc.

## 2026-06-16 Update (Historical)

Work completed in the 2026-06-16 cycle (commit hashes updated to post-slimming `main`):

1. **Numista image pipeline + many new countries** (`c5bb02e`, `e458a2c`): added Venezuela, Germany / Greece / Italy / Portugal / Netherlands / Spain / France euro, Sweden, Hungary, Iran; filled remaining image gaps (including `cad-2` obverse and Hong Kong complete-coin photos) and upgraded low-res images using Numista community photos. Process is documented in **`Doc/Numista_Image_Workflow.md`** (read it before sourcing more Numista images).
2. **English i18n via `data/coins-en.js`** (`e458a2c`): English free-text for each coin's obverse/reverse/dateRange and per-jurisdiction notes. Structured values (material/edge/date-system/status/currency/region) are translated by lookup maps in `app.js`. **When adding a country you must update both** `coins-en.js` and the `app.js` maps, or the English view shows Chinese.
3. **Turkey added** (`b54dca2`): 6 coins of the 2009 Turkish lira series (1/5/10/25/50 kuruş, 1 lira), via the Numista workflow (macOS-adapted). Numista images are `referencePair` / `third-party`.
4. **Image compression + `.dockerignore` to fix Zeabur deploy** (`3b64262`, `f56b12e`): uncompressed Numista originals had bloated `assets/coin-images` to ~199MB (single files up to 15MB); Zeabur builds the repo as a static Docker image (`COPY . /` → `zeabur/caddy-static`), and the bloat pushed the free-plan build over its limit (deploy FAILED with empty build log). Fix: resize/recompress all images (≤512px, ≤1024px for crop-source composites), **199MB → ~47–48MB**, and add `.dockerignore` to exclude `.git`, `Doc/`, `README.md`, and screenshots → redeploy succeeded. See **`Doc/Numista_Image_Workflow.md` §3C** — always compress after downloading.

**Deployment**: hosted on **Zeabur** (project `CoinList`, service `coinlist`, static / `zeabur/caddy-static`), auto-deploys on push to `main`. Investigate via `zeabur auth login` then the GraphQL API at `https://api.zeabur.com/graphql` (the CLI's `deployment list` errored on a `scheduledAt` field; query `deployments(serviceID,environmentID){edges{node{_id status commitSHA}}}` directly). Keep the deployed tree small (compress images and maintain `.dockerignore`).

## 2026-06-14 Session Update (Historical)

Environment: macOS. The repo was cloned from `gorilla0812-dot/CoinList`, moved to `~/Documents/ClaudeWorkspace/CoinList`, and the nested `CoinList/CoinList/` layout was flattened (via `git mv`, history preserved). A `.gitignore` (`.DS_Store`, `.claude/`) was added. All work from this session was subsequently committed and pushed (`40d5959`–`435fac5`).

Work done in that session:

1. **New feature — Scale view (`比例` / "Actual size")** (`40d5959`): a 4th view mode (Cards / Table / Scale / Sources) that lays out filtered coins as discs sized to true relative `diameterMm`, sorted small→large, metal-tone colored, clickable to select. Code: `app.js` (`renderScale`, `scaleCoin`, `SCALE_PX_PER_MM`), `index.html` (toggle button + `#scaleView`), `styles.css` (`.scale-*`). i18n keys `scale`, `scaleHint`, `scaleNoData`.
2. **New feature — Dark mode** (`40d5959`): 🌙/☀️ toggle in the top bar, persisted in `localStorage` (`coinViewerTheme`), applied via `document.documentElement[data-theme="dark"]`. Hardcoded colors in `styles.css` were converted to CSS variables (light values unchanged) and a `:root[data-theme="dark"]` palette added. Code: `app.js` (`state.theme`, `applyTheme`, toggle binding), `index.html` (`#themeToggle`), `styles.css`. i18n key `themeToggleTitle`.
3. **Image audit + fixes** (`7adc617`, every coin rendered and visually checked):
   - **Philippines (`php-*`)**: 7 coins re-cropped from composite `php-0-01-obverse.png`; crop boxes auto-detected and recomputed square so small denominations are not rim-clipped.
   - **Canada (`cad-0-05/0-10/0-25/0-50/1`)**: replaced reverse-only entries with clean **public-domain** obverse+reverse pairs from Münzkabinett Berlin / Wikimedia Commons. (`cad-2` obverse was subsequently filled via Numista in `c5bb02e`.)
   - **Singapore (`sgd-*`)**: replaced watermarked third-party combined images (cgb.fr) with clean per-denomination pairs (later upgraded with Numista high-res pairs in `c5bb02e`).
   - **Australia (`aud-*`)**: added obverse = shared King Charles III effigy (`aud-obverse-charles.jpg`), reverses replaced with complete-coin RAM official images.
   - **Hong Kong / Malaysia / Indonesia**: re-cropped loose/clipped framing and fixed EXIF orientation (`idr-100/200`). Remaining HK gaps were later resolved via Numista in `c5bb02e`.
4. **Mexico, Brazil, and Saint Lucia (East Caribbean)** added (`435fac5`).

Helper functions added in `data/coin-images.js`: `commonsPdPair` (public-domain), `ramPair` (Australia shared KCIII obverse + RAM reverse), `referencePair` (generic, parameterized `sourceLabel`/`license`/`sourceType`).

## Current Git State

Branch `main` (2026-11-27):

- *(pending Numista replacement commit)* (2026-11-27) `Replace 23 audited coin images via Numista workflow and upgrade PHP crops to standalone photos`
- `906e26c` (2026-11-27) `Fix local coin image swaps, WebP-as-JPG encoding, and metadata inaccuracies`
- `8a5a7c0` (2026-11-27) `Polish gallery-theater UI for production and update docs & screenshots`
- `8f90e2d` (2026-11-27) `Implement Proposal C: Visual Flip Gallery + Theater & Filmstrip Mode`
- `832918c` (2026-11-27) `Fix review issues: numista source, metal tones, selection sync, i18n, and dark-mode contrast`
- `5a13c4f` (2026-11-26) `Update .dockerignore, README.md, and handoff documentation`
- `0cf12ca` (2026-08-25) `Restore coin image assets after history slimming`
- `70c52f1` (2026-08-25) `Slim working tree: compress reference screenshots, drop stale PDFs`

History note: `git filter-repo` was run on 2026-08-25 to strip historical image blobs (`.git` is now ~46MB); all current 384 images live in `0cf12ca` onward.

Recommended first commands for the next handoff (macOS/zsh):

```bash
git status --short
git log --oneline -5
```

## Current Files

Main app files (all at repo root):

- `index.html`
- `app.js`
- `styles.css`
- `data/coins.js` (32 jurisdictions, 205 coins, Chinese master data + source index)
- `data/coins-en.js` (English free-text for all 205 coins and 32 jurisdiction notes)
- `data/coin-specs.js` (dimensions, weight, thickness, shape, mint-year flags — 205/205)
- `data/coin-images.js` (205 image entries, source/license attribution)
- `assets/coin-images/` (401 local image files, ~47MB)
- `.gitignore`
- `.dockerignore` (excludes `.git`, `.gitignore`, `.DS_Store`, `Doc/`, `README.md`, and `.jpg`/`.png` reference screenshots from Zeabur builds)
- `README.md`

Reference screenshots currently present (compressed JPEGs, excluded from Zeabur deploy):

- `coin-viewer-screenshot.jpg` (~69KB; desktop 1440×900 gallery view, compressed to 800×500)
- `coin-viewer-mobile.jpg` (~29KB; mobile 390×844 2-column gallery view, compressed to 270×584)

Documentation folder (`Doc/`):

- `Doc/CoinList_Project_Handoff.md` (this file — canonical handoff source)
- `Doc/Numista_Image_Workflow.md` (Numista image download, compression, and data entry workflow)
- (PDF copies removed 2026-08-25 in `70c52f1` to slim the repo; regenerate from the `.md` files if needed)

## Implemented Features

- Static viewer for 32 jurisdictions or currency systems (19 official, 13 secondary; 26 named sources).
- 205 coin versions or denominations represented.
- Full Chinese/English language toggle (`data/coins-en.js` + `app.js` lookup maps, including translated issuers and localized CSV export).
- Horizontal country/area quick-select strip with arrow controls and desktop expand/collapse toggle.
- Four view modes: **Gallery** (large visual coin cards with global `看正面` / `看反面` / `正反並排` face switcher and single-coin 3D flip), **Table** (keyboard-accessible overview), **Scale** (`比例`, real coin thumbnails sized to true relative `diameterMm`), and **Sources**.
- **Immersive Theater & Filmstrip modal**: large side-by-side or single close-up coin inspection, 2-coin side-by-side **Compare** mode, slide-in Info drawer (specs, designs, issuer, sources, license), bottom Filmstrip navigator, keyboard shortcuts (`←`/`→`, `Space`, `C`, `I`, `Esc`), and mobile swipe support.
- Slide-over Filter & Collection Stats drawer (region, circulation status, source, sort with Iranian Solar Hijri year normalization, metrics, data notice) plus live search and localized CSV export.
- Mobile-first responsive layout (`390×844` verified, 2-column gallery, mobile face/view controls, mobile theater).
- Dark mode toggle with `localStorage` persistence; theming is fully CSS-variable based with verified dark-mode contrast.
- Coin specs (diameter/weight/thickness/shape/mint-year) in `data/coin-specs.js`, shown in gallery, table, theater spec bar / info drawer, and CSV.
- Coin image metadata separated into `data/coin-images.js`.
- Cropped image rendering supported in `app.js` for composite images (0 coins currently use composite crops after migrating `php-*` to standalone photos).
- All coin images stored locally under `assets/coin-images/`.

## Current Data Coverage (verified 2026-11-27)

- Jurisdictions: **32** (19 `official`, 13 `secondary`; 26 named source entries in `COIN_DATA.sources`)
- Total coin records: **205**
- Image entries: **205** (every coin has at least one image)
- Records with both obverse and reverse images: **197**
- Records intentionally one-sided (reverse only): **8** (`eur-common-0-01` … `eur-common-2` — Euro common side; national side varies by member state)
- Local image files in `assets/coin-images/`: **401** (402 total image-side refs across 205 coins minus 1 shared reuse: `aud-obverse-charles.jpg` shared by golden `aud-1` and `aud-2`; **0 missing files, 0 orphans, 0 composite crops**)
- `assets/coin-images/` total size: **~47MB** (keep compressed ≤512px for Zeabur)
- `.git` directory size: **~46MB** (after 2026-08-25 `git filter-repo` history slimming)
- Specs (`data/coin-specs.js`): **205/205**
- English i18n (`data/coins-en.js`): **205/205** coins, **32/32** jurisdiction notes
- Data files: `coins.js` (zh), `coins-en.js` (en), `coin-specs.js`, `coin-images.js`

## Image Source Status (verified 2026-11-27)

All 31 national/currency series have full obverse+reverse pairs; only **Euro common side** (`euro-common`, 8 coins) is intentionally reverse-only.

`sourceType` distribution across the 205 entries in `data/coin-images.js`:

- `official`: **27** (Taiwan, Euro common side, Australia `$1`/`$2`, Switzerland, plus partial Japan/US)
- `public-domain`: **13** (Brazil, Canada 5/6, partial US/Saint Lucia)
- `free-license`: **6** (partial Indonesia, India, Mexico)
- `third-party`: **159** (Numista community photos and Wikipedia/reference images across South Korea, Singapore, Hong Kong, Malaysia, Philippines, Thailand, Australia 5¢–50¢ KCIII silver obverses, UK per-denomination KCIII obverses, Canada `cad-2`, Euro national series, Venezuela, Sweden, Hungary, Iran, Turkey, etc.)

Notable resolved caveats:

- **Canada `cad-2` (toonie)**: resolved — `cad-2-obverse.jpg` (512×508, Numista – © Monéphil) + `cad-2-reverse.webp` (Royal Canadian Mint).
- **Hong Kong (`hkd-*`)**: resolved — `hkd-0-50-reverse.png` (478×466), `hkd-2-obverse.png` (510×512), and `hkd-5-obverse.png` (512×512) (along with `hkd-0-10`, `hkd-0-20` obv) were all replaced with complete, unclipped Numista community photos; no HK coins rely on edge-clipped HKMA leaflet images.
- **United Kingdom (`gbp-*`)**: resolved in `91c67a5` — each of the 8 denominations has its own shape-matched 2023 KCIII obverse (`gbp-*-obverse.jpg`, 512×512).
- **Euro common side (`eur-common-*`)**: intentionally reverse-only (national side varies by country).

Labeling rule (still applies): non-official images must be marked as `third-party` (or `public-domain` / `free-license` where applicable) with the source URL and license retained; do not label them `official`. The `referencePair` helper carries per-coin `sourceLabel` + `license` + `sourceType` for this.

## Pending User Requests

Resolved:

1. ✅ Coin size info (diameter/weight/thickness/shape) — in `data/coin-specs.js` (205/205).
2. ✅ Images downloaded locally to `assets/coin-images/` (401 files, 0 missing, 0 orphans, 0 composite crops).
3. ✅ Mint-year-visible flags — in `data/coin-specs.js`.
4. ✅ Taiwan, Singapore, Canada (`cad-2` obverse), Hong Kong (`hkd-*` color-matched complete pairs), Australia (silver per-denomination 5¢–50¢ KCIII obverses), Philippines (7 standalone high-res pairs replacing composite crop), and UK per-denomination obverses resolved.
5. ✅ Scale view (upgraded to real coin thumbnails), dark mode, and full English i18n (`data/coins-en.js`) implemented.
6. ✅ Repo & deployment slimming: images compressed (~47MB), PDFs dropped & screenshots converted to JPEG (`70c52f1`), git history slimmed (`0cf12ca`, `.git` ~46MB), `.dockerignore` updated (`5a13c4f`).
7. ✅ `#7` code & data review issues (`832918c`, 2026-11-27): added `numista` to `COIN_DATA.sources` (26 sources), fixed `getTone()` metal-color classification, fixed selection sync & table keyboard accessibility, fixed Iranian Solar Hijri year sorting in `extractYear()`, translated Chinese `issuer` strings & localized EN CSV export, updated `meta.scope` to 32 jurisdictions, and improved dark-mode contrast.
8. ✅ Large-coin UI/UX upgrade (`8f90e2d`, `8a5a7c0`, 2026-11-27): Gallery + global face switcher + 3D flip + Theater & Filmstrip modal + 2-coin Compare + Scale real coin thumbnails + Mobile UX.
9. ✅ Full image & metadata audit (`906e26c` + 23-coin Numista batch replacement, 2026-11-27): resolved obverse/reverse swaps, WebP-as-JPG mismatches, watermarked/mismatched/green-tinted/low-res coin photos, and migrated all 7 `php-*` coins from composite crops to standalone 512px photos.

Still open / optional future improvements:

1. (Optional) Verify/refine Singapore (`sgd-*`) reverse descriptions in `data/coins.js` against official MAS wording if desired (currently 5¢ Esplanade, 10¢ public housing, 20¢ Changi Airport, 50¢ Port of Singapore, $1 Merlion & Vanda Miss Joaquim).
2. (Optional) Upgrade `secondary`-source countries (e.g. Thailand or Euro national series) with official mint/central bank pages where available.
3. (Optional) Expand to more countries (e.g. China, Vietnam, South Africa — note Mexico and Brazil were already added in `435fac5`), following `Doc/Numista_Image_Workflow.md` and updating all 4 data files + `app.js` lookup maps.

Historical reference — recommended `coin-specs.js` data structure (already implemented):

- `data/coin-specs.js` holds dimensions and mint-year flags.
- Loaded from `index.html` before `app.js`.
- Merged via `window.COIN_SPECS[coin.id]` into each rendered row in `app.js`.

Original suggested fields:

```js
{
  diameterMm: 0,
  weightG: 0,
  thicknessMm: null,
  mintYearVisible: true,
  mintYearSide: "obverse" | "reverse" | "edge" | "varies" | "none" | "unknown",
  mintYearSystem: "Gregorian" | "Minguo" | "Japanese era" | "Thai Buddhist Era" | "none" | "unknown",
  specSourceLabel: "",
  specSourceUrl: "",
  notesZh: "",
  notesEn: ""
}
```

## Suggested Next Work Plan

Work in small commits to avoid context-window overflow:

1. Optionally verify/refine Singapore reverse descriptions or upgrade secondary-source countries to official sources.
2. Optionally expand to more countries (one country per small commit; remember to compress images per `Doc/Numista_Image_Workflow.md` §3C and update `coins.js`, `coins-en.js`, `coin-specs.js`, `coin-images.js`, and `app.js` translation maps).

## Verification & Tooling Notes (macOS, verified 2026-11-26)

**Node.js is installed on this machine** (`/Users/fridaytsai/.local/bin/node`, `v22.22.3`), in addition to `python3` (`3.9.6`) with the `quickjs` Python binding (note: standalone `qjs` CLI is not installed, only the Python `quickjs` module). Python packages also installed (`pip --user`): `quickjs`, `Pillow`, `numpy`, `scipy`, `opencv-python-headless`, `playwright`.

Syntax + coverage verification with `node`:

```bash
node --check data/coins.js data/coins-en.js data/coin-specs.js data/coin-images.js app.js

node -e '
const fs = require("fs");
global.window = {};
require("./data/coins.js"); require("./data/coins-en.js");
require("./data/coin-specs.js"); require("./data/coin-images.js");
const cd = window.COIN_DATA, ce = window.COIN_EN, sp = window.COIN_SPECS, img = window.COIN_IMAGES;
const coins = cd.jurisdictions.flatMap(j => j.coins.map(c => c.id));
const has = s => Boolean(s && s.url);
const refs = new Set();
for (const e of Object.values(img))
  for (const s of [e.obverse, e.reverse, e.combined])
    if (s?.url?.startsWith("assets/")) refs.add(s.url.split("assets/coin-images/")[1]);
const have = new Set(fs.readdirSync("assets/coin-images"));
console.log({
  jurisdictions: cd.jurisdictions.length,
  coins: coins.length,
  specs: coins.filter(id => sp[id]).length,
  enCoins: coins.filter(id => ce.coins[id]).length,
  enNotes: cd.jurisdictions.filter(j => ce.jurisdictionNotes[j.id]).length,
  pairs: coins.filter(id => has(img[id]?.obverse) && has(img[id]?.reverse)).length,
  localFiles: have.size,
  missing: [...refs].filter(f => !have.has(f)),
  orphans: [...have].filter(f => !refs.has(f))
});
'
```

Fallback resolve + coverage check using Python `quickjs` (if `node` is unavailable in another environment):

```python
import json, os, quickjs
def resolve(f, var):
    c = quickjs.Context(); c.eval("var window={};"); c.eval(open(f, encoding='utf-8').read())
    return json.loads(c.eval(f"JSON.stringify(window.{var})"))
cd = resolve('data/coins.js', 'COIN_DATA'); img = resolve('data/coin-images.js', 'COIN_IMAGES')
coins = [c['id'] for j in cd['jurisdictions'] for c in j['coins']]
has = lambda s: isinstance(s, dict) and bool(s.get('url'))
refs = {s['url'].split('assets/coin-images/')[1] for v in img.values()
        for s in (v.get('obverse'), v.get('reverse'), v.get('combined'))
        if isinstance(s, dict) and s.get('url', '').startswith('assets/')}
have = set(os.listdir('assets/coin-images'))
print('coins', len(coins), 'entries', len(img),
      'pairs', sum(has(img[c].get('obverse')) and has(img[c].get('reverse')) for c in coins))
print('MISSING files', sorted(refs - have), '| orphans', sorted(have - refs))
```

**Visual verification without a live browser**: the built-in Claude preview **cannot serve files under `~/Documents`** (macOS folder-protection sandbox on the preview helper → every request 404s). A plain `python3 -m http.server` from a normal shell works, but the preview screenshot tool only attaches to the preview server. When verifying crops programmatically with Pillow, replicate the CSS `crop(...)`: take source region `[x, y, x+width, y+height]` (scaled by actual/declared size) and resize to a square. For loose-cropping work, `cv2.HoughCircles` finds round coins but **underestimates scalloped/12-sided/wide-rim coins** (clips them); prefer a non-background **bounding box** (corner-sampled bg) for "full coin" crops. `cv2.imread` applies EXIF orientation but `PIL.Image.open` does not — use `PIL.ImageOps.exif_transpose` so detection and crop agree (phone photos like `idr-100/200`).

To actually run the app: open `index.html` directly in a browser (it is fully static; data loads via `<script>` tags, no fetch/CORS), or `python3 -m http.server 8000 --directory ~/Documents/ClaudeWorkspace/CoinList` then open `http://localhost:8000`.

## Context-Window Incident Note

During this project, Codex hit a context-window limit even though the visible chat did not look very long. The cause was not primarily missing commits. The real cause was the combined volume of:

- Many web searches and page snippets.
- Large file reads from `coins.js`, `coin-images.js`, `app.js`, and diffs.
- Long image URL lists.
- Image-source investigation notes.
- A compacted summary inserted by the system after earlier context pressure.

Important lesson: visible chat length is not the same as model context length. Tool outputs and hidden summaries also consume context.

To reduce the risk in future threads:

- Do one phase per thread when possible.
- Commit after each finished phase.
- Keep large search results and intermediate tables in project files, not in chat.
- Ask the agent not to paste full files or long diffs unless needed.
- Use `Doc/` or a worklog as the persistent handoff source.
- Start new threads with the latest commit hash, `git status --short`, and this handoff file.

Suggested instruction for a new thread:

```text
請接續 CoinList 專案（位於 ~/Documents/ClaudeWorkspace/CoinList，已壓平為單層）。
先閱讀 Doc/CoinList_Project_Handoff.md。
請控制上下文，不要貼大型檔案內容；必要資料寫入專案檔案或暫存檔，只在回覆摘要。
先跑 git status --short 與 git log --oneline -5，再繼續下一階段。
注意：本機已裝 node（亦可用 Python quickjs）解析 data/*.js；~/Documents 下內建預覽會被沙箱擋住，請用瀏覽器直接開 index.html 或 python3 -m http.server。
```

## Source Notes

Previously used or investigated source families include:

- Japan Ministry of Finance: `https://www.mof.go.jp/english/policy/currency/coin/circulating_coins/list.htm`
- Bank of Korea: `https://www.bok.or.kr/eng/main/contents.do?menuNo=400113`
- HKMA coin leaflet PDF: `https://www.hkma.gov.hk/media/eng/doc/key-functions/monetary-stability/notes-and-coins/Leaflet_e.pdf`
- Bank Negara Malaysia archived coin microsite: `https://web.archive.org/web/20180916154420/http://www.bnm.gov.my/microsites/2011/coins/index.htm`
- Bangko Sentral ng Pilipinas NGC coins: `https://www.bsp.gov.ph/Pages/CoinsAndNotes/Coins/NewGenerationCurrencyCoinSeries.aspx`
- Royal Thai Mint: `https://www.royalthaimint.net/ewtadmin/ewt/mint_en/mobile_detail.php?cid=21&nid=302`
- U.S. Mint Coin Classroom: `https://kids.usmint.gov/about-the-mint/penny`
- U.S. Mint Coin Classroom: `https://kids.usmint.gov/about-the-mint/dollar`
- Royal Mint designs and specifications: `https://www.royalmint.com/collect/collector-resources/designs-and-specifications/`
- ECB common-side euro coins: `https://www.ecb.europa.eu/euro/coins/common/html/index.en.html`
- Central Bank of Ireland euro coins: `https://www.centralbank.ie/consumer-hub/notes-and-coins/euro-coins`
- Swiss National Bank coins: `https://www.snb.ch/en/the-snb/mandates-goals/cash/coins`
- MAS circulation coins: `https://www.mas.gov.sg/currency/circulation-currency/circulation-currency-coins`
- Wikimedia Commons categories for public-domain or freely licensed reference images where appropriate.
- Numista (`https://en.numista.com/`) community photos and coin specs (see `Doc/Numista_Image_Workflow.md` for Cloudflare/VPN workflow, image compression, and mandatory `third-party` attribution).

Sources added 2026-06-14 – 2026-08-25:

- Canada: Münzkabinett Berlin two-sided coin photos via Wikimedia Commons (PD), e.g. `File:Kanada- 2010 - Münzkabinett, Berlin - 5506922.jpg` (5c) through `-5506934` ($1); `cad-2` obverse via Numista (© Monéphil) + RCM reverse.
- Singapore: official MAS images `https://www.mas.gov.sg/-/media/mas/currency/gathercontent/ts{5c,10c,20c,50c,1d}full.jpg` (initial clean pairs; later upgraded with Numista community photos).
- Australia obverse: RAM King Charles III effigy via Change Checker `https://www.changechecker.org/.../34bcb82172d82fc0498a6dcbe15a772950a9aa87.jpg`.
- Australia reverses (complete coins): RAM official `https://www.ramint.gov.au/sites/default/files/2025-04/circulating-coins-*-standard-design-*.jpg`.
- Hong Kong (complete-coin replacements): Wikimedia Commons `File:Reverse_of_the_Hong_Kong_Five-Dollar_coin_1997.jpg` ($5 rev, CC BY-SA 4.0) and `File:Hong_Kong_uncirculated_1993_ten_dollars_coin_(52213108053).jpg` ($10 obv, CC BY 2.0); English Wikipedia thumbnails for 20¢ rev, $1 obv/rev, $2 rev, $10 rev; Numista community photos for 10¢, 20¢ obv, 50¢, $2 obv, $5 obv.
- United Kingdom (2026-08-25, `91c67a5`): per-denomination 2023 KCIII definitive obverses via Numista (types 381560–381573, Royal Mint renders / © aradesh) paired with Royal Mint reverses.

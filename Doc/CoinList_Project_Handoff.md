# CoinList Project Handoff

Created: 2026-06-13
Last updated: 2026-06-16
Workspace (current, macOS): `/Users/fridaytsai/Documents/ClaudeWorkspace/CoinList`
Repository layout: the project was **flattened** on 2026-06-14. App files now live at the **repo root** (`index.html`, `app.js`, `data/`, `assets/`) — the old double-nested `CoinList/CoinList/` layout is gone. Paths in older sections of this doc that say `CoinList/<file>` now mean `<file>` at the repo root.

## Purpose

CoinList is a local static viewer for circulating linear coin series by country or currency area. It is intended to collect each denomination, visible coin date range, design description, material, source links, and front/back coin images.

The current project is a browser-only static app. It can be opened from `index.html`; there is no backend service requirement.

## 2026-06-16 Update

Current scale: **32 jurisdictions, 205 coins, 205 image entries, 197 full obverse+reverse pairs, 377 local image files**. Every coin has at least one image and a spec entry.

Work since 2026-06-14 (some done in a parallel Windows session, then synced):

1. **Numista image pipeline + many new countries** (commits `743bf4d`, `212c44d`): added Venezuela, Germany / Greece / Italy / Portugal / Netherlands / Spain / France euro, Sweden, Hungary, Iran (11+ jurisdictions); filled remaining image gaps and upgraded low-res images using Numista community photos. Process is documented in **`Doc/Numista_Image_Workflow.md`** (read it before sourcing more Numista images).
2. **English i18n via `data/coins-en.js`** (new file): English free-text for each coin's obverse/reverse/dateRange and per-jurisdiction notes. Structured values (material/edge/date-system/status/currency/region) are translated by lookup maps in `app.js`. **When adding a country you must update both** `coins-en.js` and the `app.js` maps, or the English view shows Chinese.
3. **Turkey added** (commit `59c3fd5`): 6 coins of the 2009 Turkish lira series (1/5/10/25/50 kuruş, 1 lira), via the Numista workflow (macOS-adapted: `curl` instead of PowerShell, `quickjs`/Python instead of Node). Numista images are `referencePair` / `third-party`.
4. **Image compression to fix Zeabur deploy** (commit `6e748b0`): the uncompressed Numista originals had bloated `assets/coin-images` to ~199MB (single files up to 15MB); Zeabur builds the repo as a static Docker image (`COPY . /` → `zeabur/caddy-static`), and the bloat pushed the free-plan build over its limit — the Turkey deploy FAILED twice (empty build log) while the live one stayed on `212c44d`. Fix: resize/recompress all images (≤512px, ≤1024px for the 2 crop-source composites), **199MB → ~47MB**, no JS changes → redeploy succeeded. See **`Doc/Numista_Image_Workflow.md` §3C** — always compress after downloading.

**Deployment**: hosted on **Zeabur** (project `CoinList`, service `coinlist`, static / `zeabur/caddy-static`), auto-deploys on push to `main`. Investigate via `zeabur auth login` then the GraphQL API at `https://api.zeabur.com/graphql` (the CLI's `deployment list` currently errors on a `scheduledAt` field; query `deployments(serviceID,environmentID){edges{node{_id status commitSHA}}}` directly). Keep the deployed tree small (compress images).

## 2026-06-14 Session Update (Claude Code)

Environment: macOS. The repo was cloned from `gorilla0812-dot/CoinList`, moved to `~/Documents/ClaudeWorkspace/CoinList`, and the nested `CoinList/CoinList/` layout was flattened (via `git mv`, history preserved). A `.gitignore` (`.DS_Store`, `.claude/`) was added.

Work done this session:

1. **New feature — Scale view (`比例` / "Actual size")**: a 4th view mode (Cards / Table / Scale / Sources) that lays out filtered coins as discs sized to true relative `diameterMm`, sorted small→large, metal-tone colored, clickable to select. Code: `app.js` (`renderScale`, `scaleCoin`, `SCALE_PX_PER_MM`), `index.html` (toggle button + `#scaleView`), `styles.css` (`.scale-*`). i18n keys `scale`, `scaleHint`, `scaleNoData`.
2. **New feature — Dark mode**: 🌙/☀️ toggle in the top bar, persisted in `localStorage` (`coinViewerTheme`), applied via `document.documentElement[data-theme="dark"]`. Hardcoded colors in `styles.css` were converted to CSS variables (light values unchanged → light mode is pixel-identical) and a `:root[data-theme="dark"]` palette added. Code: `app.js` (`state.theme`, `applyTheme`, toggle binding), `index.html` (`#themeToggle`), `styles.css`. i18n key `themeToggleTitle`.
3. **Image audit + fixes** (every coin rendered exactly as the app shows it and visually checked):
   - **Philippines (`php-*`)**: 7 coins re-cropped. All share one composite `php-0-01-obverse.png` (2048×932); crop boxes were auto-detected and recomputed square so small denominations are no longer rim-clipped.
   - **Canada (`cad-0-05/0-10/0-25/0-50/1`)**: replaced reverse-only entries with clean **public-domain** obverse+reverse pairs from Münzkabinett Berlin / Wikimedia Commons (split from two-sided photos). Old `cad-*-reverse.webp` removed. `cad-2` (toonie) still reverse-only — no clean obverse found.
   - **Singapore (`sgd-*`)**: replaced watermarked third-party combined images (cgb.fr) with clean **official MAS** per-denomination obverse+reverse (split from MAS `ts*full.jpg`). Old `sgd-*-combined.jpg` removed.
   - **Australia (`aud-*`)**: added obverse = shared King Charles III effigy (RAM official artwork via Change Checker), reverses replaced with **complete-coin RAM official images** (the earlier RAM reverses were zoomed-in design close-ups with the coin edge cut off).
   - **Hong Kong / Malaysia / Indonesia**: re-cropped loose/clipped framing. Malaysia crop coords recomputed (20¢/50¢ reverses were left-clipped). Indonesia `idr-100/200` were tiny coins in big phone photos — auto-cropped to the coin (needed EXIF-orientation handling: `cv2` applies EXIF, PIL does not).
   - **Hong Kong completeness**: the HKMA-leaflet source images cut several coins at the edge. Replaced `hkd-0-20 reverse`, `hkd-1 obv+rev`, `hkd-2 reverse`, `hkd-5 reverse`, `hkd-10 obv+rev` with complete-coin images from English Wikipedia / Wikimedia Commons (marked as third-party reference; some are non-free low-res). **Still unresolved (no complete image found anywhere accessible): `hkd-0-50 reverse`, `hkd-2 obverse`, `hkd-5 obverse`.**

New helper functions in `data/coin-images.js`: `commonsPdPair` (public-domain), `ramPair` (Australia shared KCIII obverse + RAM reverse), `referencePair` (generic, parameterized sourceLabel/license/sourceType — used for the mixed-source HK coins).

**Not yet committed**: all of the above is in the working tree but **no commit has been made this session** (per user instruction). See "Current Git State".

## Current Git State

Branch `main`, last pushed commit:

- `f490079 Add coin specs and local image assets` (HEAD on origin/main)
- earlier: `b48a0d1`, `be346e0`, `29cdb69`

The 2026-06-14 session work (flatten/move, scale view, dark mode, all image fixes) is **uncommitted** in the working tree. `git status` shows the flatten as renames (`CoinList/X -> X`) plus modified `app.js` / `index.html` / `styles.css` / `data/coin-images.js`, ~21 new image files, and ~10 deleted (old `cad-*-reverse.webp`, `sgd-*-combined.jpg`). Suggested commit grouping when ready: ① move + flatten + `.gitignore` ② scale view ③ dark mode ④ image fixes.

Recommended first commands for the next handoff (macOS/zsh):

```bash
git status --short
git log --oneline -5
```

## Current Files

Main app files (all at repo root after the flatten):

- `index.html`
- `app.js`
- `styles.css`
- `data/coins.js`
- `data/coin-specs.js` (dimensions, weight, shape, mint-year flags — already present)
- `data/coin-images.js`
- `assets/coin-images/` (176 local image files)
- `.gitignore`

Reference screenshots currently present:

- `coin-viewer-screenshot.png`
- `coin-viewer-mobile.png`

This handoff folder:

- `Doc/CoinList_Project_Handoff.md` (this file — canonical handoff source)
- `Doc/CoinList_Project_Handoff.pdf` (NOTE: stale — predates the 2026-06-14 session; regenerate if a PDF is needed)

## Implemented Features

- Static viewer for 32 jurisdictions or currency systems.
- 205 coin versions or denominations are represented.
- Chinese/English language toggle (English free-text now via `data/coins-en.js` + `app.js` lookup maps).
- Country/area cards are shown without a horizontal slide bar.
- Card view, table view, **scale view (新, 2026-06-14)**, detail panel, filters, sorting, and CSV export exist.
- **Dark mode toggle (新, 2026-06-14)** with `localStorage` persistence; theming is fully CSS-variable based.
- Coin specs (diameter/weight/thickness/shape/mint-year) in `data/coin-specs.js`, shown in cards, table, detail, CSV.
- Coin image metadata is separated into `data/coin-images.js`.
- Cropped image rendering is supported for official composite images (CSS background crop via `crop(...)`).
- All coin images are stored locally under `assets/coin-images/`.

## Current Data Coverage (verified 2026-06-16)

- Jurisdictions: 32
- Total coin records: 205
- Image entries: 205 (every coin has at least one image)
- Records with both obverse and reverse images: 197
- Local image files: 377 (all referenced images resolve; no missing files, no orphans)
- `assets/coin-images` total size: ~47MB (after the 2026-06-16 compression; keep it small for Zeabur)
- Specs (`coin-specs.js`): 205/205
- Data files: `coins.js` (zh), `coins-en.js` (en), `coin-specs.js`, `coin-images.js`

Records still missing one side (9 total):

- `cad-2` (toonie) — reverse only; no clean obverse source found.
- `eur-common-0-01` … `eur-common-2` (8 euro common-side coins) — by design: the "other" side is each country's national side, which varies. Left intentionally one-sided.

Coins whose displayed side is still imperfect (source image clips the coin edge, no replacement found):

- `hkd-0-50` reverse, `hkd-2` obverse, `hkd-5` obverse.

## Image Source Status (updated 2026-06-14)

Full obverse+reverse, good quality: Taiwan, Japan, South Korea, Thailand, Indonesia, Malaysia, Philippines, United States, United Kingdom (UK obverse = shared cropped King Charles III effigy), Ireland euro, India, Switzerland, **Canada (5/6 — PD Münzkabinett)**, **Singapore (MAS official)**, **Australia (KCIII obverse + RAM complete reverses)**.

Source/license types now in use (`sourceType` on each image entry): `official`, `secondary`, `public-domain`, `free-license`, `third-party`.

Remaining gaps / caveats:

- **Euro common side**: common-side image only (intentional; national side varies by country).
- **Canada `cad-2` (toonie)**: reverse only; no clean obverse on Commons or accessible elsewhere.
- **Hong Kong** `hkd-0-50` reverse, `hkd-2` obverse, `hkd-5` obverse: the HKMA-leaflet source clips the coin edge and **no complete replacement image exists** under free or directly-fetchable terms. Numista has clean two-sided photos for all HK denominations but is **Cloudflare-protected** (curl/WebFetch/headless Playwright all blocked — and bypassing bot-detection is out of scope). The realistic fix is the user manually saving Numista images while browsing normally, then we crop/install them.
- **Taiwan**: now has local CBC images (resolved earlier; `twd-*` no longer a gap).

Labeling rule (still applies): non-official images must be marked as third-party / reference with the source URL retained; do not label them official. The `referencePair` helper carries per-coin `sourceLabel` + `license` + `sourceType` for this.

## Pending User Requests

Resolved (earlier + this session):

1. ✅ Coin size info (diameter/weight/thickness/shape) — in `data/coin-specs.js`.
2. ✅ Images downloaded to local `assets/coin-images/`.
3. ✅ Mint-year-visible flags — in `coin-specs.js`.
4. ✅ Taiwan and Singapore images sourced (Singapore now uses official MAS).

Still open:

1. Hong Kong `hkd-0-50` reverse, `hkd-2` obverse, `hkd-5` obverse — need complete-coin images (likely Numista via the user's own browser; see Image Source Status).
2. Canada `cad-2` (toonie) obverse — need a clean image.
3. (Optional) Singapore reverse-design text in `coins.js` may be slightly off vs MAS (e.g. 5¢ Esplanade, 20¢ Changi tower) — verify/correct descriptions if desired.
4. (Optional, from a multi-direction request) Add more countries (e.g. China, Vietnam, Brazil, Mexico, South Africa).

Historical reference — recommended `coin-specs.js` data structure (already implemented):

- Add `CoinList/data/coin-specs.js` for dimensions and mint-year flags.
- Load it from `index.html` before `app.js`.
- Merge `window.COIN_SPECS[coin.id]` into each rendered row in `app.js`.

Suggested fields:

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

1. Commit the uncommitted 2026-06-14 work (grouping ①–④ in "Current Git State").
2. Fill the 3 remaining Hong Kong sides (`hkd-0-50` rev, `hkd-2` obv, `hkd-5` obv) once complete-coin images are obtained (Numista via user's browser, save to `~/Downloads`, then crop/install with the helper scripts in `/tmp`).
3. Optionally find a clean `cad-2` toonie obverse.
4. Optionally verify/correct Singapore reverse descriptions in `coins.js`.
5. Optionally expand to more countries (one country per small commit).

## Verification & Tooling Notes (macOS, 2026-06-14)

**No Node.js on this machine.** `node` is not installed. The data files are ES6 (template literals, arrow functions, spread), so the old duktape/ES5 trick fails — use **`quickjs`** (Python binding) to resolve them. Python deps used this session (pip `--user`): `quickjs`, `Pillow`, `numpy`, `scipy`, `opencv-python-headless`, `playwright`.

Resolve + coverage check (replaces the old `node` snippet):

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

**Visual verification without a live browser**: the built-in Claude preview **cannot serve files under `~/Documents`** (macOS folder-protection sandbox on the preview helper → every request 404s). A plain `python3 -m http.server` from a normal shell works, but the screenshot tool only attaches to the preview server. So this session verified images by **rendering each coin exactly as the app shows it** with Pillow — for `crop(...)` entries, replicate the CSS: take source region `[x, y, x+width, y+height]` (scaled by actual/declared size) and resize to a square. For loose-cropping work, `cv2.HoughCircles` finds round coins but **underestimates scalloped/12-sided/wide-rim coins** (clips them); prefer a non-background **bounding box** (corner-sampled bg) for "full coin" crops. `cv2.imread` applies EXIF orientation but `PIL.Image.open` does not — use `PIL.ImageOps.exif_transpose` so detection and crop agree (phone photos like `idr-100/200`).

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
- Ask Codex not to paste full files or long diffs unless needed.
- Use `Doc/` or a worklog as the persistent handoff source.
- Start new threads with the latest commit hash, `git status --short`, and this handoff file.

Suggested instruction for a new thread:

```text
請接續 CoinList 專案（位於 ~/Documents/ClaudeWorkspace/CoinList，已壓平為單層）。
先閱讀 Doc/CoinList_Project_Handoff.md。
請控制上下文，不要貼大型檔案內容；必要資料寫入專案檔案或暫存檔，只在回覆摘要。
先跑 git status --short 與 git log --oneline -5，再繼續下一階段。
注意：本機沒有 node，請用 quickjs(Python) 解析 data/*.js；~/Documents 下內建預覽會被沙箱擋住。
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
- Numista pages were investigated for Taiwan/Singapore dimensions and reference photos, but direct automated fetching hit Cloudflare checks. If used later, cite the exact coin page URL and mark image rights/source type carefully.

Sources added 2026-06-14:

- Canada: Münzkabinett Berlin two-sided coin photos via Wikimedia Commons (PD), e.g. `File:Kanada- 2010 - Münzkabinett, Berlin - 5506922.jpg` (5c) through `-5506934` ($1).
- Singapore: official MAS images `https://www.mas.gov.sg/-/media/mas/currency/gathercontent/ts{5c,10c,20c,50c,1d}full.jpg` (each is reverse-left + obverse-right; split in two).
- Australia obverse: RAM King Charles III effigy via Change Checker `https://www.changechecker.org/.../34bcb82172d82fc0498a6dcbe15a772950a9aa87.jpg`.
- Australia reverses (complete coins): RAM official `https://www.ramint.gov.au/sites/default/files/2025-04/circulating-coins-*-standard-design-*.jpg`.
- Hong Kong (complete-coin replacements): Wikimedia Commons `File:Reverse_of_the_Hong_Kong_Five-Dollar_coin_1997.jpg` ($5 rev, CC BY-SA 4.0) and `File:Hong_Kong_uncirculated_1993_ten_dollars_coin_(52213108053).jpg` ($10 obv, CC BY 2.0); English Wikipedia non-free thumbnails for 20¢ rev, $1 obv/rev, $2 rev, $10 rev.

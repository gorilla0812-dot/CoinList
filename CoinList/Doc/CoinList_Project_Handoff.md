# CoinList Project Handoff

Created: 2026-06-13
Workspace: `C:\Users\Friday Tsai\Documents\Codex\2026-06-12\new-chat`
Project folder: `CoinList`

## Purpose

CoinList is a local static viewer for circulating linear coin series by country or currency area. It is intended to collect each denomination, visible coin date range, design description, material, source links, and front/back coin images.

The current project is a browser-only static app. It can be opened from `CoinList/index.html`; there is no backend service requirement.

## Current Git State

Known commits:

- `29cdb69 Add CoinList viewer`
- `be346e0 Expand coin image coverage`

Recommended first commands for the next handoff:

```powershell
git status --short
git log --oneline -5
```

## Current Files

Main app files:

- `CoinList/index.html`
- `CoinList/app.js`
- `CoinList/styles.css`
- `CoinList/data/coins.js`
- `CoinList/data/coin-images.js`
- `CoinList/assets/coin-images/`

Reference screenshots currently present:

- `CoinList/coin-viewer-screenshot.png`
- `CoinList/coin-viewer-mobile.png`

This handoff folder:

- `CoinList/Doc/CoinList_Project_Handoff.md`
- `CoinList/Doc/CoinList_Project_Handoff.pdf`

## Implemented Features

- Static viewer for 17 jurisdictions or currency systems.
- 107 coin versions or denominations are represented.
- Chinese/English language toggle is implemented in `app.js`.
- Country/area cards are shown without a horizontal slide bar.
- Card view, table view, detail panel, filters, sorting, and CSV export exist.
- Coin image metadata is separated into `CoinList/data/coin-images.js`.
- Cropped image rendering is supported for official composite images.
- Hong Kong coin images are stored locally in `CoinList/assets/coin-images/`.

## Current Data Coverage

Latest verified count:

- Jurisdictions: 17
- Total coin records: 107
- Records with any image metadata: 95
- Records with both obverse and reverse images: 75
- Local downloaded image files: 14

Records still missing image metadata:

- `twd-0-5`
- `twd-1`
- `twd-5`
- `twd-10-chiang`
- `twd-10-sun`
- `twd-20`
- `twd-50`
- `sgd-0-05`
- `sgd-0-10`
- `sgd-0-20`
- `sgd-0-50`
- `sgd-1`

## Image Source Status

Good coverage already exists for Japan, South Korea, Hong Kong, Malaysia, Philippines, Indonesia, Thailand, United States, United Kingdom, Ireland euro, India, and Switzerland.

Partial official image coverage exists for:

- Euro common side: common-side images only.
- Canada: reverse/design images only from Royal Canadian Mint.
- Australia: reverse/design images only from Royal Australian Mint.

Taiwan and Singapore remain the main unresolved image gaps. Official images are limited or usage-restricted:

- CBC museum pages showed a warning not to download images.
- MAS current page did not expose clean per-denomination obverse/reverse image URLs; much of the visual content is inline SVG/base64 or not cleanly split.
- Wikimedia Commons generally restricts modern Taiwan and Singapore coin design images.

The user has requested searching non-official sources too. For future work, mark such images clearly as third-party reference images and retain source URLs. Do not label them as official.

## Pending User Requests

The next implementation stage should handle these requests:

1. Add coin size information, preferably diameter in millimeters and weight in grams where available.
2. Download coin images to local files under `CoinList/assets/coin-images/`.
3. Prefer higher-resolution images when replacing existing URLs.
4. Confirm and mark whether each coin visibly carries a mint year/date on the coin.
5. Continue looking for Taiwan and Singapore images from other web sources, with source type and licensing notes.

Recommended data structure:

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

1. Add `coin-specs.js`, load it, and show dimensions plus mint-year status in cards, table, details, and CSV export.
2. Commit: `Add coin specs and mint-year flags`.
3. Write a downloader script or one-time localizer for image URLs already present in `coin-images.js`.
4. Update `coin-images.js` to point to local asset paths after download.
5. Commit: `Localize coin image assets`.
6. Handle Taiwan images only, using third-party sources if needed and marking them clearly.
7. Commit: `Add Taiwan reference coin images`.
8. Handle Singapore images only, using third-party sources if needed and marking them clearly.
9. Commit: `Add Singapore reference coin images`.

## Verification Commands

Useful checks:

```powershell
node --check CoinList\app.js
node --check CoinList\data\coins.js
node --check CoinList\data\coin-images.js
```

Coverage check:

```powershell
@'
const fs = require('fs');
const vm = require('vm');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('CoinList/data/coins.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync('CoinList/data/coin-images.js', 'utf8'), ctx);
const jurisdictions = ctx.window.COIN_DATA.jurisdictions;
const images = ctx.window.COIN_IMAGES;
const coins = jurisdictions.flatMap(j => j.coins.map(c => ({ ...c, jurisdictionId: j.id })));
console.log({
  jurisdictions: jurisdictions.length,
  totalCoins: coins.length,
  imageEntries: Object.keys(images).length,
  imagePairs: coins.filter(c => images[c.id]?.obverse && images[c.id]?.reverse).length,
  anyImage: coins.filter(c => images[c.id]?.obverse || images[c.id]?.reverse || images[c.id]?.combined).length,
  missing: coins.filter(c => !images[c.id]).map(c => c.id)
});
'@ | node
```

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
請接續 CoinList 專案。先閱讀 CoinList/Doc/CoinList_Project_Handoff.md。
請控制上下文，不要貼大型檔案內容；必要資料寫入專案檔案或暫存檔，只在回覆摘要。
先跑 git status --short 與 git log --oneline -5，再繼續下一階段。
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

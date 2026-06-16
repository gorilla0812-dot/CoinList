# CoinList — Numista 圖片下載與建檔流程

> 目的:記錄從 Numista（en.numista.com）抓取硬幣正反面圖片、並把新硬幣／新國家建進 CoinList 的完整做法。
> 寫給未來接手的人或 AI 看——包含環境設定、可直接複製的程式片段、踩過的坑與驗證方式。
>
> 最後更新:2026-06-16。專案位置(Windows):`C:\Users\Friday Tsai\Documents\Claude Workspace\CoinList`(repo `gorilla0812-dot/CoinList`)。

---

## 0. TL;DR(最短路徑)

1. 在**本機 Windows 的 Chrome** 裝 Claude 擴充並連線(macOS 遠端瀏覽器不行,下載落不到這台)。
2. Chrome 一次性設定:對 `en.numista.com` 開「**Automatic downloads → Allow**」、並**關閉**「**Ask where to save each file before downloading**」(`chrome://settings/downloads`)。
3. 用瀏覽器開任一 Numista 頁面通過 Cloudflare。
4. 用 `WebSearch` 找硬幣的 Numista 型號 ID。
5. 在頁面 console(javascript_tool）用 `fetch` 抓各頁 HTML、正則取出主圖 ID。
6. 一次性 `fetch→blob→<a download>.click()` 批次下載(間隔 ~700ms),檔案落到 `~/Downloads`。
7. 用 PowerShell 把檔案搬進 `assets/coin-images/`。
8. 更新 `data/coin-images.js`(+ 新國家還要 `data/coins.js`、`data/coin-specs.js`)。
9. `node --check` + 解析驗證:無缺檔、無孤兒、解析度達標。

---

## 1. 為什麼需要這套流程(Cloudflare 問題)

Numista 全站受 **Cloudflare** 保護:

- **PowerShell `Invoke-WebRequest`、WebFetch 一律 403**(連圖片 CDN 路徑 `en.numista.com/catalogue/photos/...` 也是)。
- 通行 cookie `cf_clearance` 是 **httpOnly**、且綁 **IP + User-Agent**,無法從程式取出重用;Claude 的 Chrome 擴充也會擋 `document.cookie`,所以**無法把 cookie 搬給 PowerShell**。
- 唯一可行:用**真實瀏覽器**(會話內互動式通過 Cloudflare 挑戰),再從瀏覽器把圖片抓下來。

關鍵限制:**能寫專案檔案的是 Windows 端的檔案工具,能過 Cloudflare 的是瀏覽器**。兩者要在**同一台機器**,圖片才能落到專案。所以必須用**本機 Windows Chrome**,不能用遠端 macOS 瀏覽器(它的下載會落在 macOS,搬不過來)。

---

## 2. 一次性環境設定

### 2.1 連接本機 Windows Chrome

1. 在 Windows 的 Chrome 安裝 Claude 擴充(`https://claude.ai/chrome-extension`),登入**同一個 Claude 帳號**並開啟側邊面板。
2. Claude 端用 `list_connected_browsers` 確認看到 `osPlatform: Windows, isLocal: true` 的瀏覽器,用 `select_browser` 選它(deviceId)。
   - 若同時有 macOS 與 Windows 兩台,**務必選 Windows 本機那台**。
   - 連到兩台時系統會要求先用 `AskUserQuestion` 讓使用者挑。

### 2.2 Chrome 下載設定(關鍵,否則會狂跳視窗)

到 `chrome://settings/downloads`(網址列直接貼):

- **關閉**「**Ask where to save each file before downloading / 下載前詢問每個檔案的儲存位置**」。
  - 若開著:每次下載都會彈出 Windows 原生「**另存新檔**」對話框,且會**擋住後續下載排隊**(這正是「圖片只下載到一部分」「一直跳下載視窗」的元兇)。
  - 關閉後額外好處:blob 下載會**保留 `download` 屬性指定的正確檔名**(否則會存成亂碼 `xxxx.tmp`)。

對 `en.numista.com` 開「**Automatic downloads → Allow**」(`chrome://settings/content/automaticDownloads`,在 Allowed 區塊新增 `en.numista.com`):

- 沒開的話,Chrome 會擋掉**同一頁第 2 個以後**的自動下載(批次只會成功第 1 個)。
- 設定頁無法用 `navigate` 工具開(它會強制加 `https://` 變成 `https://chrome://...`),需使用者手動操作或用教學模式引導。

> 註:Claude 的桌面控制把瀏覽器列為**唯讀層級**(只能截圖、不能點),所以這些設定與任何原生對話框都得由**使用者**點;Claude 無法代點。

---

## 3. 核心下載流程

### 3.1 通過 Cloudflare

用瀏覽器導航到任一 Numista 頁面,等約 6 秒讓挑戰(顯示「請稍候…」)通過。cf cookie 會在該會話持續有效,後續同分頁的 `fetch` 都能用。

```
navigate → https://en.numista.com/<任一ID>
wait 6s
javascript_tool: document.title  // 確認不是「請稍候...」
```

### 3.2 找硬幣的 Numista 型號 ID

**用 `WebSearch`,不要用 Numista 站內搜尋**——站內搜尋常把現行流通幣排在紙鈔/紀念幣後面(墨西哥就是如此)。

```
WebSearch: "numista <國家> <面值> <設計關鍵字>"  allowed_domains=["en.numista.com"]
```

回傳的連結 `https://en.numista.com/<id>` 或 `.../pieces<id>.html` 裡的數字就是型號 ID。連號的系列(如愛爾蘭/德國歐元)常是連續 ID,可直接推。

### 3.3 抓主圖 ID(在頁面 fetch + 正則)

同源 `fetch` 抓每個型號頁的 HTML,正則取 `catalogue/photos/<folder>/<id>-<size>.jpg` 的 `<id>`。**HTML 中第 1 張＝正面(obverse)、第 2 張＝反面(reverse)**(但見 §5 陷阱)。

```js
// 在 javascript_tool 內執行,folder 見 §4
const map={'krw-1':2732,'krw-5':9657};
Promise.all(Object.entries(map).map(([k,id])=>fetch('https://en.numista.com/'+id).then(r=>r.text()).then(h=>{
  const re=/catalogue\/photos\/coree_du_sud\/([\w.]+?)-\d+\.jpg/g; const s=[]; let m;
  while((m=re.exec(h))) if(!s.includes(m[1])) s.push(m[1]);
  return k+' || '+s.slice(0,2).join(' , ');   // [obverse, reverse]
})))
```

### 3.4 取得「原圖」尺寸

圖片 URL 結尾是尺寸後綴。原圖用 `-original.jpg`(其餘有 `-180`、`-360` 等)。範例 URL:

```
https://en.numista.com/catalogue/photos/<folder>/<id>-original.jpg
```

### 3.5 批次下載(blob → <a download>)

在 `javascript_tool` 內**循序**下載(reduce 串 Promise,間隔 ~700ms;太快會被 Chrome 丟棄)。`download` 屬性指定檔名(設定關好後會被保留)。

```js
const base='https://en.numista.com/catalogue/photos/coree_du_sud/';
const items=[["krw-1-obverse","5e30f1b6167165.00454881"],["krw-1-reverse","5e30f1b69ca5e9.66415628"]];
const sleep=ms=>new Promise(z=>setTimeout(z,ms));   // 注意:不要把參數命名為 r(見 §10)
items.reduce((p,it)=>p.then(acc=>
  fetch(base+it[1]+'-original.jpg').then(r=>r.blob()).then(b=>{
    const u=URL.createObjectURL(b);
    const a=document.createElement('a'); a.href=u; a.download=it[0]+'.jpg';
    document.body.appendChild(a); a.click(); a.remove();
    return sleep(700).then(()=>{acc.push(it[0]+'|'+b.size); return acc;});
  })
), Promise.resolve([]))
```

回傳的 `名稱|大小` 清單要留著,供下一步核對。

### 3.6 把檔案搬進專案

**設定已關「ask where to save」→ 檔名正確**:直接用 PowerShell 依檔名搬移,最穩。

```powershell
$dl="C:\Users\Friday Tsai\Downloads"; $dst="...\CoinList\assets\coin-images"
Get-ChildItem $dl -Filter "krw-*.jpg" | Where-Object {$_.LastWriteTime -gt (Get-Date).AddMinutes(-3)} |
  ForEach-Object { Move-Item $_.FullName "$dst\$($_.Name)" -Force }
```

**(舊情況)若檔名變成亂碼 `.tmp`**:依**下載時間順序**對應到目標檔名清單(下載順序＝mtime 升冪)。

```powershell
$names=@('krw-1-obverse','krw-1-reverse', ...)   # 與下載順序相同
$files=Get-ChildItem $dl -File | Where-Object {$_.LastWriteTime -gt (Get-Date).AddMinutes(-4)} | Sort-Object LastWriteTime
for($i=0;$i -lt $names.Count;$i++){ Move-Item $files[$i].FullName "$dst\$($names[$i]).jpg" -Force }
```

> 若目標檔是 `.png`(HK、泰、馬來、印度等),先用 Pillow 轉檔覆蓋:
> `py -c "from PIL import Image; Image.open(src).convert('RGB').save(dst_png,'PNG')"`

---

## 4. Photo 資料夾名對照(en.numista.com/catalogue/photos/**&lt;folder&gt;**/)

資料夾名多為**法文**國名,且大小寫/連字號要精確:

| 國家 | folder | 國家 | folder |
|------|--------|------|--------|
| 香港 | `hong_kong` | 加拿大 | `canada` |
| 墨西哥 | `mexique` | 南韓 | `coree_du_sud` |
| 日本 | `japon` | 新加坡 | `singapour` |
| 泰國 | `thailande` | 馬來西亞 | `malaisie` |
| 印尼 | `indonesie` | 印度 | `inde` |
| 愛爾蘭 | `irlande` | 德國 | `allemagne` |
| 東加勒比 | `oeco` | 委內瑞拉 | `venezuela` |
| 美國 | `etats-unis`(**連字號,不是底線**) | | |

> 不確定 folder 時,抓任一張圖 src 看:`/(https?:\/\/[^"']*?\/photos\/[^"']+?\.jpg)/g`。

---

## 5. 正反面驗證 + 已知陷阱

**一定要做拼貼(contact sheet)目視核對**,別只信「第一張＝正面」。

```python
# Pillow 拼貼:把每枚 obverse/reverse 縮圖排在一張圖上,Read 出來人工檢查
```

**已知反向的國家**(Numista 的 obverse/reverse 與本專案慣例相反,需對調):

- **印尼(idr)**:Numista 首圖是**英雄像**、次圖是**面值**;本專案 `obverse=面值`、`reverse=英雄像` → 安裝時對調。
- **馬來西亞(myr)**:Numista 首圖是**面值+木槿**、次圖是**編織紋**;本專案 `obverse=編織紋`、`reverse=面值` → 對調。

**歐元(愛爾蘭/德國)**:Numista 首圖＝國家面(正面)、次圖＝共同面(反面),與本專案一致,**不需**對調。

判準:以**本專案 `coins.js` 的 obverse/reverse 文字描述**為準,讓圖片對上描述。

---

## 6. 從 Numista 同時抓「資料」(新增國家時)

Numista 頁面的「Features」表結構化,用 `DOMParser` 解析 HTML,可一次取得建 `coins.js`/`coin-specs.js` 需要的欄位。

```js
const want=['Years','Value','Composition','Weight','Diameter','Thickness','Shape','Edge'];
fetch('https://en.numista.com/'+id).then(r=>r.text()).then(h=>{
  const doc=new DOMParser().parseFromString(h,'text/html');
  const f={}; doc.querySelectorAll('tr').forEach(tr=>{const c=tr.querySelectorAll('td,th');
    if(c.length>=2){const k=c[0].textContent.trim(); if(want.includes(k)) f[k]=c[1].textContent.trim();}});
  // 正反面描述:body.innerText 內找 "Obverse ... Scripts/Lettering"、"Reverse ..."
  return f;
});
```

對應到欄位:`Composition→material`、`Weight→weightG`、`Diameter→diameterMm`、`Thickness→thicknessMm`、`Shape→shapeZh/En`、`Years→dateRangeOnCoin`、Obverse/Reverse 段落→`obverse`/`reverse`。
注意:**Edge(邊緣)** Numista 常未收錄,需以該幣種通行值填入並在 jurisdiction `notes` 註明「次級來源、僅供參考」。

---

## 7. 來源標記規則(重要)

Numista 圖片是**收藏者上傳的照片**,有各自版權。一律:

- 用 helper `referencePair(sourceLabel, sourceUrl, obverseUrl, reverseUrl, label, license, sourceType)`
- `sourceLabel = "Numista (community photo)"`
- `sourceUrl = 該硬幣的 Numista 頁面`(如 `https://en.numista.com/591`)
- `license = "Third-party community photo from Numista; see source page for photographer credit and licence"`
- `sourceType = "third-party"`

**不可**把 Numista 圖標成 `official` / `public-domain`。換掉原本官方/PD 圖時,要明白這是**來源等級下降**的取捨(框景較完整,但授權等級降為第三方)。

---

## 8. 寫進三個資料檔

| 檔案 | 內容 | 新增位置 |
|------|------|----------|
| `data/coins.js` | `window.COIN_DATA.jurisdictions[]`;每個 jurisdiction 有 `id, countryZh, countryEn, region, currency, code, issuer, sourceStatus, sourceIds, notes, coins[]`;每枚 coin 有 `id, denomination, value, status, dateRangeOnCoin, dateSystem, obverse, reverse, material, edge` | 陣列尾端,記得前一個 jurisdiction 後加逗號 |
| `data/coin-specs.js` | `...group({sourceType, sourceIds, mintYear}, [[id, diameterMm, weightG, thicknessMm, shapeZh, shapeEn], ...])`;歐元可用 `euroRows("<prefix>")` | return 物件內、最後一個 group 後加逗號 |
| `data/coin-images.js` | `"<id>": referencePair(...)`(見 §7) | COIN_IMAGES 物件尾端(在 helper 函式定義之前)、前一筆後加逗號 |

**硬幣 id 慣例**:貨幣碼前綴 + 面值,小數點換 `-`。例:`mxn-0-50`、`krw-500`、`de-eur-2`、`vef-0-12-5`。

---

## 9. 驗證指令(本機有 Node.js)

```bash
# 語法
node --check data/coins.js && node --check data/coin-specs.js && node --check data/coin-images.js

# 解析 + 缺檔/孤兒/規格檢查
node -e "global.window={}; require('./data/coins.js'); require('./data/coin-specs.js'); require('./data/coin-images.js');
const cd=window.COIN_DATA, sp=window.COIN_SPECS, img=window.COIN_IMAGES, fs=require('fs');
const coins=[]; for(const j of cd.jurisdictions) for(const c of j.coins) coins.push(c.id);
const refs=new Set(); let miss=0;
for(const id of coins){const e=img[id]||{}; for(const s of['obverse','reverse','combined']){const u=e[s]&&e[s].url;
  if(u&&u.startsWith('assets/')){refs.add(u.split('/').pop()); if(!fs.existsSync(u))miss++;}}}
const have=new Set(fs.readdirSync('assets/coin-images'));
console.log('coins',coins.length,'missing',miss,'orphans',[...have].filter(f=>!refs.has(f)).length);"
```

解析度盤點(Pillow):列出所有引用圖,標記 `min(寬,高) < 240px` 者。

> **工具鏈**:本機 Windows 有 Node.js(`node`)。Python 用 `py` 啟動器(非 `python`),已裝 Pillow。macOS 端則無 Node、需改用 quickjs(Python)解析。

---

## 10. 疑難排解

| 症狀 | 原因 / 解法 |
|------|-------------|
| **一直跳「另存新檔」視窗** | Chrome「Ask where to save each file」開著 → 關掉(§2.2)。視窗可直接按「取消」,圖通常已另存。Claude 無法代點(瀏覽器唯讀)。 |
| **批次只下載到第 1 張 / 一部分** | ①「自動下載」未允許 → 開 Allow;②「ask where to save」開著擋住排隊 → 關掉;③ 下載太快被丟棄 → 間隔拉到 ~700–900ms。 |
| **檔名變成亂碼 `.tmp`** | 「ask where to save」開著的舊行為 → 關掉即保留檔名;暫時可用 mtime 順序對應(§3.6)。 |
| **重名加「(1)」後綴** | Downloads 已有同名檔 → 下載前先把舊檔移走,或改用唯一檔名。 |
| **PowerShell 下載 403** | Cloudflare 擋程式請求(正常),改用瀏覽器流程。 |
| **`navigate` 開不了 `chrome://`** | navigate 會強制 `https://` 前綴 → 設定頁請使用者手動開,或用教學模式。 |
| **JS 報 `r is not defined`** | blob 的 `.then(b=>...)` 內引用了外層 fetch 的 `r`(已超出範圍)。別在內層用 `r.status`;`sleep` 參數也別命名為 `r`。 |
| **JS 報 `ids.map(...).then is not a function`** | 忘了包 `Promise.all(ids.map(...))`。 |
| **`fetch` 取不到圖** | folder 名錯(§4,法文/連字號);或 await 寫法問題——本環境頂層 `await` 不穩,改用 `Promise.all` / `.then` 鏈。 |
| **桌面控制截圖看不到某 app** | 該 app 不在 allowlist 被遮罩 → `request_access` 加入。瀏覽器一律唯讀層級(可截圖、不可點)。 |

---

## 附錄:遠端瀏覽器為何不行

曾連到 macOS 遠端瀏覽器(可過 Cloudflare),但它的下載落在 macOS,**無法送到 Windows 專案**;透過對話傳 base64 又會塞爆上下文(一張原圖數萬 token)。結論:**必須用本機 Windows Chrome**。

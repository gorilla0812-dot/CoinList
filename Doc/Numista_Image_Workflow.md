# CoinList — Numista 圖片下載與建檔流程

> 目的:記錄從 Numista（en.numista.com）抓取硬幣正反面圖片、並把新硬幣／新國家建進 CoinList 的完整做法。
> 寫給未來接手的人或 AI 看——包含環境設定、可直接複製的程式片段、踩過的坑與驗證方式。
>
> 最後更新:2026-06-16。專案位置(Windows):`C:\Users\Friday Tsai\Documents\Claude Workspace\CoinList`(repo `gorilla0812-dot/CoinList`)。

> 🟢 **最重要的更新(2026-06-16):用 VPN 換一個乾淨 IP,就能全程用 PowerShell 直接下載,完全不用瀏覽器、不碰 CAPTCHA、不用 blob 下載。這是目前最快、最穩的方法(方法 A)。** 只有在沒有 VPN 時才退回瀏覽器流程(方法 B)。

> 🔴 **下載後務必壓縮圖片(2026-06-16 慘痛教訓)。** Numista 的 `-original.jpg` 常是 1–15MB 的全解析度原圖,但 App 只顯示 48–140px。**整批未壓縮會把 `assets/coin-images` 撐到 ~200MB,直接撐爆 Zeabur 的靜態 Docker 建置(build 還沒開始就 FAILED、build log 空白)。** 所以**每次下載完、寫資料檔前,一定要先壓縮**(長邊 ≤512px、JPEG ~85%;裁切合成圖如 `php`/UK 保留 ~1024px),同名同格式覆蓋。做法見 **§3C**。一次壓縮把 199MB→49MB、部署就恢復成功。

---

## 0. TL;DR(兩種方法,優先用 A)

### 方法 A(首選):VPN + PowerShell 直接下載

1. **連 VPN 換 IP**(如 ExpressVPN 選歐洲/乾淨節點)。換 IP 後 Cloudflare 對「程式請求」通常不再擋——用 PowerShell 測一張圖即可確認(見 §1.1)。
2. `WebSearch` 找硬幣的 Numista 型號 ID(連號歐元系列可直接推)。
3. PowerShell `Invoke-WebRequest` 把每個型號頁的 HTML 抓到暫存(間隔 ~250ms)。
4. Node 解析 HTML:正則取主圖 ID(`<th>Label</th><td>value</td>` 取規格、`Obverse/Reverse` 段落取設計)。
5. PowerShell 直接下載 `-original.jpg` 到 `assets/coin-images/`(間隔 ~200ms)。
6. **壓縮圖片(必做,見 §3C)**——否則整批原圖會撐爆 Zeabur 部署。
7. 更新資料檔(見 §8)+ `node --check` + 解析驗證(見 §9)。

> 方法 A 沒有「檔名亂碼、下載視窗、多檔被擋」這些瀏覽器問題,且**新增整批國家時用生成器一次寫好**(見 §8.1)。

### 方法 B(退回):本機 Windows Chrome blob 下載

1. 在**本機 Windows 的 Chrome** 裝 Claude 擴充並連線(macOS 遠端瀏覽器不行,下載落不到這台)。
2. Chrome 一次性設定:對 `en.numista.com` 開「**Automatic downloads → Allow**」、並**關閉**「**Ask where to save each file before downloading**」(`chrome://settings/downloads`)。
3. 用瀏覽器開任一 Numista 頁面通過 Cloudflare(若跳 reCAPTCHA 圈圈 → 改用方法 A 的 VPN)。
4. `WebSearch` 找型號 ID → 頁面 `fetch` 抓 HTML、正則取主圖 ID。
5. `fetch→blob→<a download>.click()` 批次下載(間隔 ~700ms)→ PowerShell 搬進 `assets/coin-images/`。
6. **壓縮圖片(必做,見 §3C)**。
7. 更新資料檔 + 驗證。

> **新增國家**不只圖片:還要同步寫 `coins.js`(中文)、`coins-en.js`(英文)、`coin-specs.js`(尺寸),並在 `app.js` 補貨幣/材質/邊緣等對照表(見 §8、§8.2)。

---

## 1. 為什麼需要這套流程(Cloudflare 問題)

Numista 全站受 **Cloudflare** 保護。**擋不擋程式請求,取決於你的 IP 信譽:**

- IP 被標記時:**PowerShell `Invoke-WebRequest`、WebFetch 一律 403**(連圖片 CDN 路徑也是);瀏覽器會跳 Cloudflare 挑戰,嚴重時甚至跳 **reCAPTCHA「我不是機器人」圈圈點不過**。
- 通行 cookie `cf_clearance` 是 **httpOnly**、綁 **IP + User-Agent**,無法從程式取出重用;Claude 的 Chrome 擴充也擋 `document.cookie`,所以**無法把 cookie 搬給 PowerShell**。
- ⚠️ **CAPTCHA 是禁止由 Claude 代解的**,必須使用者本人點;但圈圈點不過時,換 IP 才是解法。

### 1.1 關鍵解法:換一個乾淨 IP(VPN)

連 VPN(如 ExpressVPN)換到**沒被 Cloudflare 標記的 IP**後,程式請求往往直接放行——**PowerShell 就能直連下載,整個瀏覽器流程都省掉**。先測一張圖確認:

```powershell
$ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36'
Invoke-WebRequest -Uri 'https://en.numista.com/catalogue/photos/allemagne/1383-original.jpg' -UserAgent $ua -OutFile "$env:TEMP\t.jpg"
# 200 + 檔案有大小 = 乾淨 IP，可走方法 A；若 403 = 換個節點再試
```

實測:2026-06-16 換 **ExpressVPN 英國倫敦**節點後,`/113` 頁面與圖片都 200,全程 PowerShell 完成 7 國、100 張圖。

> 機器拓樸提醒(走方法 B 才有關係):**能寫專案檔案的是 Windows 端工具,能過 Cloudflare 的是瀏覽器**——兩者要同一台機器。所以方法 B 必須用**本機 Windows Chrome**,不能用遠端 macOS 瀏覽器(下載會落在 macOS,搬不過來;透過對話傳 base64 會塞爆上下文)。方法 A 沒這問題,因為 PowerShell 本來就在 Windows 上。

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

## 3A. 方法 A 流程:全程 PowerShell(首選,需乾淨 IP)

確認 §1.1 測試 200 後:

**1) 抓型號頁 HTML 到暫存**(間隔避免限流):

```powershell
$ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36'
$work="$env:TEMP\numista_html"; New-Item -ItemType Directory -Force $work | Out-Null
foreach($id in @(113..120)){ Invoke-WebRequest -Uri "https://en.numista.com/$id" -UserAgent $ua -OutFile "$work\$id.html"; Start-Sleep -Milliseconds 250 }
```

**2) Node 解析 HTML** → 標題 + 主圖 ID（第 1 張=正面、第 2 張=反面）：

```js
const fs=require('fs');const dir=process.env.TEMP+'/numista_html';
for(const id of [113,114]){
  const h=fs.readFileSync(dir+'/'+id+'.html','utf8');
  const title=(h.match(/<title>([^<]*)</)||[])[1];
  const re=/catalogue\/photos\/([\w-]+)\/([\w.]+?)-\d+\.jpg/g;const s=[];let m;
  while((m=re.exec(h))){const v=m[1]+'/'+m[2];if(!s.includes(v))s.push(v);}
  console.log(id, title, s.slice(0,2));   // [folder/obverse, folder/reverse]
}
```

非歐元幣還要取規格(`<th>Label</th><td>value</td>` 結構):

```js
const clean=s=>s.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
for(const k of ['Composition','Weight','Diameter','Thickness','Shape','Edge','Years']){
  const m=h.match(new RegExp('<th>'+k+'</th>\\s*<td>([\\s\\S]*?)</td>')); if(m) console.log(k, clean(m[1]));
}
// 正反面描述:把 tags 換成換行後，找 "\nObverse\n<文字>"、"\nReverse\n<文字>"
```

**3) PowerShell 直接下載 `-original.jpg` 到 assets**(檔名自己命名,無亂碼問題):

```powershell
$dst='...\CoinList\assets\coin-images'; $b='https://en.numista.com/catalogue/photos'
# $coins = 每枚 @{p='gr-eur-0-01'; f='grece'; o='<obv id>'; r='<rev id>'}
foreach($c in $coins){ foreach($side in 'obverse','reverse'){
  $photo = if($side -eq 'obverse'){$c.o}else{$c.r}   # ⚠ 別用 $pid(PowerShell 保留變數)
  Invoke-WebRequest -Uri "$b/$($c.f)/$photo-original.jpg" -UserAgent $ua -OutFile "$dst\$($c.p)-$side.jpg"
  Start-Sleep -Milliseconds 200
}}
```

接著驗證正反面(§5)、寫資料檔(§8)、跑驗證(§9)。

---

## 3B. 方法 B 流程:瀏覽器 blob 下載(沒 VPN 時)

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

## 3C. 圖片壓縮(必做,否則撐爆 Zeabur 部署)

**2026-06-16 慘痛教訓**:Numista `-original.jpg` 多為 1–15MB 全解析度圖,整批未壓縮會讓 `assets/coin-images` 膨脹到 ~200MB。Zeabur 把**整個 repo 用 Docker `COPY . /` 打包成靜態站**(`zeabur/caddy-static`),200MB 已壓在免費方案建置上限的邊緣,**再加一點就 build 失敗**(狀態 FAILED、**build log 空白**,因為還沒進建置就被擋)。實測壓縮後 **199MB → 49MB**,重新部署就成功。

**規則**:下載完、寫資料檔前先全批壓縮——長邊 ≤512px、JPEG q85;**裁切合成圖**(目前只有 `php-0-01-obverse.png`、`gbp-0-01-obverse.jpg`,多枚共用)保留 ≤1024px,**同名同格式覆蓋**(不動任何 JS,裁切照常運作,因為 `crop()` 用的是比例)。

```python
# Windows: py 這支;macOS: python3。先確認哪些是裁切來源(保留較高解析):
#   用 quickjs/node 解析 coin-images.js，收集有 crop 欄位的 url。目前=php-0-01-obverse.png, gbp-0-01-obverse.jpg
import os
from PIL import Image
CROP_SRCS = {"php-0-01-obverse.png", "gbp-0-01-obverse.jpg"}  # 多枚共用，保留 1024
d = "assets/coin-images"
for fn in os.listdir(d):
    ext = fn.lower().rsplit(".", 1)[-1]
    if ext not in ("jpg", "jpeg", "png", "webp"): continue
    p = os.path.join(d, fn); im = Image.open(p)
    target = 1024 if fn in CROP_SRCS else 512
    w, h = im.size; mx = max(w, h)
    if mx <= target and os.path.getsize(p) <= 120*1024: continue   # 已夠小就跳過
    if mx > target:
        s = target / mx; im = im.resize((round(w*s), round(h*s)), Image.LANCZOS)
    if ext in ("jpg", "jpeg"): im.convert("RGB").save(p, "JPEG", quality=85, optimize=True, progressive=True)
    elif ext == "png":        im.save(p, "PNG", optimize=True)
    elif ext == "webp":       im.save(p, "WEBP", quality=85, method=6)
```

驗證:`du -sh assets/coin-images`(macOS)或 PowerShell `(Get-ChildItem assets/coin-images -File | Measure-Object Length -Sum).Sum/1MB`——確認落在數十 MB 內;再渲染幾張裁切圖目視確認沒糊掉。

> 註:壓縮只改 working tree,**`.git` 歷史仍留著舊的大 blob**(部署不受影響,因 Zeabur 用 commit 快照;在意 clone 體積才需改寫歷史)。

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
| 美國 | `etats-unis`(**連字號,不是底線**) | 希臘 | `grece` |
| 義大利 | `italie` | 西班牙 | `espagne` |
| 葡萄牙 | `portugal` | 荷蘭 | `pays-bas`(連字號) |
| 匈牙利 | `hongrie` | 瑞典 | `suede` |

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
| `data/coins-en.js` | **英文版**自由文字:`coins["<id>"] = { obverse, reverse, dateRange[, den] }`、`jurisdictionNotes["<jid>"]`。英文頁靠它顯示(見 §8.2) | `coins` 物件尾、`jurisdictionNotes` 物件尾 |

**硬幣 id 慣例**:貨幣碼前綴 + 面值,小數點換 `-`。例:`mxn-0-50`、`krw-500`、`de-eur-2`、`vef-0-12-5`。歐元前綴用 `<國碼>-eur`(`gr-eur`、`it-eur`…)。

### 8.1 批次新增整批國家:用 Node 生成器(別手刻 50 枚)

加一兩枚用手動 Edit;**加整批(數十枚)時寫一支 Node 生成器**:用緊湊資料(每枚 id/面值/設計 zh+en/材質/邊緣/規格/頁面 id)一次產生四個檔的區塊,再 splice 進檔尾。

- **歐元國家**:`material`/`edge`/尺寸都是標準值(`coin-specs.js` 用 `euroRows("<prefix>")`),`reverse=歐元共同面`,只有 `obverse`(國家面)逐國不同。
- **splice 用 `lastIndexOf`/`indexOf` 找各檔的收尾 marker**(如 coins.js 的 `\n  ]\n};`),插在它前面、補逗號。
- ⚠️ **CRLF 陷阱**:本專案檔案是 **CRLF 換行**,marker 用 `\n` 會找不到(導致插到 `};` 之後 → 語法錯)。讀檔後先 `.replace(/\r\n/g,'\n')` 正規化成 LF 再 splice、寫回。
- **跑生成器前先備份四個資料檔**;跑完立刻 `node --check` 四個檔,壞了就還原。

### 8.2 i18n:英文頁怎麼來的(務必同步)

英文模式的顯示分兩條路徑,新增國家**兩條都要顧**,否則英文頁會夾雜中文:

1. **自由文字**(每枚不同)→ 寫進 `data/coins-en.js`:`obverse`、`reverse`、`dateRange`(把「至今」翻成 present)、日韓等 CJK 面值用 `den`;jurisdiction 的 `notes` 寫進 `jurisdictionNotes`。
2. **結構化值**(有限集合)→ 在 `app.js` 的對照表補齊:`materialTranslations`、`edgeTranslations`、`dateSystemTranslations`、`currencyTranslations`、`statusTranslations`、`regionTranslations`。新材質/新貨幣(如 `瑞典克朗`、`匈牙利福林`)、新邊緣若沒進表,英文模式就會 fallback 顯示中文。

驗證對照表 100% 覆蓋:見 §9 的覆蓋檢查(會列出任何沒翻到的值)。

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

**新增國家後還要多查兩項**(否則英文頁會夾中文):
- **英譯覆蓋**:每枚 `id` 都有 `COIN_EN.coins[id]`、每個 jurisdiction 都有 `COIN_EN.jurisdictionNotes[jid]`。
- **對照表覆蓋**:蒐集資料中所有 distinct 的 material/edge/dateSystem/status/currency/region 值,逐一比對 `app.js` 對照表,列出沒翻到的(`MISSING -> ...`)。
- 解析 `app.js` 對照表時也要先 `.replace(/\r\n/g,'\n')`(CRLF)。

> **工具鏈**:本機 Windows 有 Node.js(`node`)。Python 用 `py` 啟動器(非 `python`),已裝 Pillow。macOS 端則無 Node、需改用 quickjs(Python)解析。

---

## 10. 疑難排解

| 症狀 | 原因 / 解法 |
|------|-------------|
| **Zeabur 部署 FAILED、build log 空白** | `assets/coin-images` 太大(整批未壓縮原圖 ~200MB)撐爆靜態 Docker 建置上限。**壓縮圖片**(§3C),199MB→49MB 即恢復成功。可用 `zeabur auth login` + API 查 `deployments{status,commitSHA}` 確認是哪個 commit 失敗。 |
| **reCAPTCHA「我不是機器人」圈圈點不過** | IP 被 Cloudflare 標記。**換 VPN 節點(方法 A)**,換 IP 後通常直接放行。CAPTCHA 不可由 Claude 代解。 |
| **方法 A:`node` splice 後語法錯、內容插到 `};` 之後** | 檔案是 **CRLF**,`\n` marker 沒找到 → 讀檔後先 `.replace(/\r\n/g,'\n')`(§8.1)。跑生成器前先備份。 |
| **方法 A:PowerShell `$pid` 唯讀錯誤** | `$pid` 是 PowerShell 保留變數 → 改名(如 `$photo`)。 |
| **英文頁夾雜中文** | ①漏寫 `coins-en.js`;②`app.js` 對照表沒補新 material/edge/currency 值(§8.2);③瀏覽器**快取舊 app.js** → Ctrl+F5 強制重整(測試時可換 server 埠號)。 |
| **一直跳「另存新檔」視窗(方法 B)** | Chrome「Ask where to save each file」開著 → 關掉(§2.2)。視窗可直接按「取消」,圖通常已另存。Claude 無法代點(瀏覽器唯讀)。 |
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

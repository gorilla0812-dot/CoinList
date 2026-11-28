const data = window.COIN_DATA;
const specsData = window.COIN_SPECS || {};
const imageData = window.COIN_IMAGES || {};

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in private or sandboxed browsing modes.
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors in private or sandboxed browsing modes.
  }
}

function validOption(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

const colorSchemeMedia = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const reducedMotionMedia = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

const state = {
  search: "",
  region: "all",
  statusGroup: "all",
  source: "all",
  sortBy: "country",
  country: "all",
  view: "gallery",
  faceMode: "obverse", // "obverse" | "reverse" | "both"
  flippedCoins: new Set(),
  selectedId: null,
  theaterOpen: false,
  theaterMode: "pair", // desktop: "pair" | "single"
  theaterSingleSide: "obverse", // "obverse" | "reverse"
  theaterMobileStage: "obverse", // mobile: "obverse" | "reverse" | "pair"
  theaterInfoOpen: false,
  compareMode: false,
  compareBaseId: null,
  compareBaseSide: "obverse",
  compareActiveSide: "obverse",
  stripWrapped: false,
  language: validOption(readStorage("coinViewerLanguage"), ["zh", "en"], "zh"),
  themeOverride: validOption(readStorage("coinViewerTheme"), ["light", "dark"], null)
};

let lastFilteredRows = [];
let searchTimer = null;
let touchStartX = null;
let touchStartY = null;

const translations = {
  zh: {
    documentTitle: "現行流通硬幣檢視系統",
    appTitle: "現行流通硬幣檢視系統",
    reset: "重設",
    resetTitle: "清除所有篩選",
    exportTitle: "匯出目前篩選結果",
    search: "搜尋",
    searchPlaceholder: "搜尋國家、面值、圖樣、材質…",
    skipToMain: "跳至主要內容",
    tableRegionLabel: "硬幣資料表格",
    tableCaption: "現行流通硬幣規格、圖樣與來源資料表",
    filters: "篩選",
    filtersAndStats: "篩選與資料總覽",
    filterOptions: "篩選條件",
    collectionOverview: "館藏統計",
    statusFilterLabel: "流通狀態",
    statusAll: "全部狀態",
    statusCommon: "常見流通",
    statusCirculating: "一般流通中",
    statusUncommon: "較少見 / 低面額",
    statusDemonetized: "已退出流通",
    done: "完成",
    close: "關閉",
    region: "地區",
    source: "來源",
    sort: "排序",
    countries: "國家/地區",
    expandCountries: "展開",
    collapseCountries: "收合",
    scrollLeft: "向左捲動",
    scrollRight: "向右捲動",
    allCoins: "全部硬幣",
    gallery: "畫廊",
    cards: "卡片",
    table: "表格",
    scale: "比例",
    sources: "來源",
    viewMode: "檢視模式",
    faceControlLabel: "硬幣顯示面",
    faceObverse: "看正面",
    faceReverse: "看反面",
    faceBoth: "正反並排",
    faceObverseShort: "正面",
    faceReverseShort: "反面",
    faceBothShort: "並排",
    commonReversePill: "共同反面",
    euroCommonReverse: "歐元共同反面",
    flipCoin: "翻轉此硬幣正反面",
    galleryHint: "點擊硬幣進入劇院鑑賞 · 點擊 ↻ 單枚翻面",
    noticeTitle: "資料口徑",
    noticeText: "年代區間指該圖樣或版本在硬幣上可見的鑄造年份；舊版法償硬幣仍可能同時流通。",
    selectCoin: "選取一枚硬幣查看圖樣、年代與來源。",
    jurisdictions: "國家/地區/體系",
    coinVersions: "硬幣版本",
    sourceLinks: "來源連結",
    officialCoverage: "官方來源覆蓋",
    imageCoverage: "圖片覆蓋",
    all: "全部",
    allRegions: "全部地區",
    allSources: "全部來源",
    officialSource: "官方來源",
    secondarySource: "次級來源",
    sortCountry: "國家/地區",
    sortValue: "面值",
    sortDate: "年代區間",
    noMatches: "沒有符合條件的硬幣。",
    noCoin: "沒有可顯示的硬幣。",
    countryRegion: "國家/地區",
    denomination: "面值",
    dateRange: "年代區間",
    obverseDesign: "正面圖樣",
    reverseDesign: "反面圖樣",
    materialEdge: "材質/邊緣",
    imageStatus: "圖片",
    frontBack: "正反面",
    partialImage: "部分圖片",
    noImage: "待補",
    official: "官方",
    secondary: "次級",
    patternAndDate: "圖樣與年代",
    coinDateRange: "硬幣上年代區間",
    dateSystem: "年代系統",
    obverse: "正面",
    reverse: "反面",
    material: "材質",
    edge: "邊緣",
    issueData: "發行與資料",
    issuer: "發行機構",
    dataNotes: "資料備註",
    imageSource: "圖片來源",
    license: "授權/口徑",
    specs: "規格",
    coinSize: "尺寸",
    diameter: "直徑",
    weight: "重量",
    thickness: "厚度",
    shape: "形狀",
    mintYear: "鑄造年份",
    mintYearPresent: "有年份",
    mintYearAbsent: "未見年份",
    mintYearUnknown: "待確認",
    sourceType: "來源類型",
    officialSpec: "官方規格",
    secondarySpec: "次級規格",
    mixedSpec: "混合來源",
    thirdPartyImage: "第三方圖片",
    publicDomainImage: "公有領域圖片",
    freeLicenseImage: "自由授權圖片",
    officialImage: "官方圖片",
    missingValue: "未填",
    missingImage: "尚未帶入可靠圖片",
    imagePending: "圖片待補",
    scaleHint: "依硬幣實際直徑等比例排列（由小到大），點擊任一枚進入劇院鑑賞。",
    scaleNoData: "目前篩選結果沒有可用的直徑資料。",
    themeToggleTitle: "切換深色／淺色模式",
    backToGallery: "返回畫廊",
    theaterViewMode: "劇院檢視",
    sideBySide: "並排",
    singleCloseUp: "單面特寫",
    addCompare: "加入比對",
    exitCompare: "結束比對",
    comparePinned: "已釘選 A",
    compareTarget: "比對對象 B（點下方膠捲切換）",
    compareHint: "點下方膠捲或按 ← → 切換右側比對硬幣",
    swapCompare: "交換",
    flipSide: "翻面",
    details: "詳情",
    coinDetails: "硬幣詳情",
    prevCoin: "上一枚",
    nextCoin: "下一枚",
    filmstripLabel: "硬幣膠捲",
    theaterShortcuts: "← → 切換 · Space 翻面 · C 比對 · I 詳情 · Esc 離開",
    mobileSwipeHint: "左右滑動換幣 · 點下方膠捲快跳",
    clickToZoom: "點擊特寫",
    clickToFlip: "點擊翻面",
    diameterDiff: (a, b) => `直徑比對：${a} vs ${b}`,
    records: (count) => `${count} 筆`,
    visibleCount: (count) => `${count}`,
    withImages: (count, total) => `${count}/${total}`
  },
  en: {
    documentTitle: "Circulating Coin Viewer",
    appTitle: "Circulating Coin Viewer",
    reset: "Reset",
    resetTitle: "Clear all filters",
    exportTitle: "Export current filtered results",
    search: "Search",
    searchPlaceholder: "Search country, denomination, design, material…",
    skipToMain: "Skip to main content",
    tableRegionLabel: "Circulating coins data table",
    tableCaption: "Circulating coin specifications, designs, and sources",
    filters: "Filters",
    filtersAndStats: "Filters & Collection Stats",
    filterOptions: "Filter options",
    collectionOverview: "Collection overview",
    statusFilterLabel: "Circulation status",
    statusAll: "All statuses",
    statusCommon: "Common",
    statusCirculating: "In circulation",
    statusUncommon: "Uncommon / low value",
    statusDemonetized: "Demonetized",
    done: "Done",
    close: "Close",
    region: "Region",
    source: "Source",
    sort: "Sort",
    countries: "Countries / areas",
    expandCountries: "Expand",
    collapseCountries: "Collapse",
    scrollLeft: "Scroll left",
    scrollRight: "Scroll right",
    allCoins: "All coins",
    gallery: "Gallery",
    cards: "Cards",
    table: "Table",
    scale: "Scale",
    sources: "Sources",
    viewMode: "View mode",
    faceControlLabel: "Coin face display",
    faceObverse: "Obverse",
    faceReverse: "Reverse",
    faceBoth: "Both sides",
    faceObverseShort: "Obverse",
    faceReverseShort: "Reverse",
    faceBothShort: "Both",
    commonReversePill: "Common rev.",
    euroCommonReverse: "Euro common reverse",
    flipCoin: "Flip coin face",
    galleryHint: "Click any coin for Theater view · Click ↻ to flip single coin",
    noticeTitle: "Data scope",
    noticeText: "Date ranges mean mint years visible on that design or version; older legal-tender coins may still circulate.",
    selectCoin: "Select a coin to inspect its design, date range, and sources.",
    jurisdictions: "Jurisdictions",
    coinVersions: "Coin versions",
    sourceLinks: "Source links",
    officialCoverage: "Official coverage",
    imageCoverage: "Image coverage",
    all: "All",
    allRegions: "All regions",
    allSources: "All sources",
    officialSource: "Official sources",
    secondarySource: "Secondary sources",
    sortCountry: "Country / area",
    sortValue: "Denomination",
    sortDate: "Date range",
    noMatches: "No coins match the current filters.",
    noCoin: "No coin can be displayed.",
    countryRegion: "Country / area",
    denomination: "Denomination",
    dateRange: "Date range",
    obverseDesign: "Obverse design",
    reverseDesign: "Reverse design",
    materialEdge: "Material / edge",
    imageStatus: "Image",
    frontBack: "Obverse/reverse",
    partialImage: "Partial image",
    noImage: "Pending",
    official: "Official",
    secondary: "Secondary",
    patternAndDate: "Design and date",
    coinDateRange: "Date range on coin",
    dateSystem: "Date system",
    obverse: "Obverse",
    reverse: "Reverse",
    material: "Material",
    edge: "Edge",
    issueData: "Issuer and data",
    issuer: "Issuer",
    dataNotes: "Data notes",
    imageSource: "Image source",
    license: "License / scope",
    specs: "Specifications",
    coinSize: "Size",
    diameter: "Diameter",
    weight: "Weight",
    thickness: "Thickness",
    shape: "Shape",
    mintYear: "Mint year",
    mintYearPresent: "Year shown",
    mintYearAbsent: "No year seen",
    mintYearUnknown: "To confirm",
    sourceType: "Source type",
    officialSpec: "Official specification",
    secondarySpec: "Secondary specification",
    mixedSpec: "Mixed sources",
    thirdPartyImage: "Third-party image",
    publicDomainImage: "Public-domain image",
    freeLicenseImage: "Free-license image",
    officialImage: "Official image",
    missingValue: "Not filled",
    missingImage: "No reliable image added yet",
    imagePending: "Image pending",
    scaleHint: "Coins laid out to true relative diameter (small to large). Click any coin to open Theater view.",
    scaleNoData: "No diameter data is available for the current filter.",
    themeToggleTitle: "Toggle dark / light mode",
    backToGallery: "Back to gallery",
    theaterViewMode: "Theater layout",
    sideBySide: "Side-by-side",
    singleCloseUp: "Close-up",
    addCompare: "Compare",
    exitCompare: "Exit compare",
    comparePinned: "Pinned A",
    compareTarget: "Compare B (pick via filmstrip)",
    compareHint: "Click filmstrip or press ← → to swap right coin",
    swapCompare: "Swap",
    flipSide: "Flip",
    details: "Details",
    coinDetails: "Coin details",
    prevCoin: "Previous coin",
    nextCoin: "Next coin",
    filmstripLabel: "Coin filmstrip",
    theaterShortcuts: "← → Navigate · Space Flip · C Compare · I Details · Esc Close",
    mobileSwipeHint: "Swipe left/right · Tap filmstrip to jump",
    clickToZoom: "Click to close-up",
    clickToFlip: "Click to flip",
    diameterDiff: (a, b) => `Diameter: ${a} vs ${b}`,
    records: (count) => `${count} coins`,
    visibleCount: (count) => `${count}`,
    withImages: (count, total) => `${count}/${total}`
  }
};

const regionTranslations = {
  亞洲: "Asia",
  歐洲: "Europe",
  北美洲: "North America",
  南美洲: "South America",
  大洋洲: "Oceania"
};

const currencyTranslations = {
  日圓: "Japanese yen",
  韓圓: "South Korean won",
  新加坡元: "Singapore dollar",
  港元: "Hong Kong dollar",
  馬來西亞令吉: "Malaysian ringgit",
  菲律賓披索: "Philippine peso",
  印尼盾: "Indonesian rupiah",
  泰銖: "Thai baht",
  美元: "US dollar",
  加拿大元: "Canadian dollar",
  英鎊: "Pound sterling",
  歐元: "Euro",
  印度盧比: "Indian rupee",
  瑞士法郎: "Swiss franc",
  墨西哥披索: "Mexican peso",
  巴西雷亞爾: "Brazilian real",
  東加勒比元: "East Caribbean dollar",
  新臺幣: "New Taiwan dollar",
  澳元: "Australian dollar",
  玻利瓦爾: "Bolívar",
  瑞典克朗: "Swedish krona",
  匈牙利福林: "Hungarian forint",
  伊朗里亞爾: "Iranian rial",
  土耳其里拉: "Turkish lira"
};

const statusTranslations = {
  "低面額，少見": "Low denomination, uncommon",
  "少見但列入流通": "Uncommon, listed as circulating",
  "常見": "Common",
  "常見新版": "Common current version",
  "常見，舊版仍流通": "Common; older versions still circulate",
  "極少見，主要套幣": "Very uncommon, mostly in sets",
  "法償，日常少見": "Legal tender, uncommon in daily use",
  "法償，日常較少見": "Legal tender, less common in daily use",
  "流通中": "In circulation",
  "流通中但低面額": "In circulation, low denomination",
  "流通中；新鑄政策需逐年核對": "In circulation; minting policy needs yearly review",
  "流通中；部分國家現金交易四捨五入": "In circulation; some countries round cash transactions",
  "較少見": "Less common",
  "已退出流通（2018）": "Demonetized (2018)",
  "流通中（惡性通膨下罕用）": "In circulation (rarely used under hyperinflation)"
};

const materialTranslations = {
  銅鋅錫合金: "Copper-zinc-tin alloy",
  銅鎳鋁合金: "Copper-nickel-aluminium alloy",
  白銅: "Cupronickel",
  雙金屬: "Bimetallic",
  鋁青銅: "Aluminium bronze",
  鋁: "Aluminium",
  黃銅: "Brass",
  青銅: "Bronze",
  雙色包覆: "Bicolor clad",
  銅包鋁: "Copper-clad aluminium",
  銅鋅鎳合金: "Copper-zinc-nickel alloy",
  鍍黃銅鋼: "Brass-plated steel",
  鍍鎳鋼: "Nickel-plated steel",
  雙金屬鍍鋼: "Bimetallic plated steel",
  鎳黃銅: "Nickel-brass",
  不鏽鋼: "Stainless steel",
  鎳黃銅包銅: "Nickel-brass-clad copper",
  鎳鍍鋼: "Nickel-plated steel",
  鍍銅鋼: "Copper-plated steel",
  白銅包銅: "Cupronickel-clad copper",
  鍍銅鋅芯: "Copper-plated zinc core",
  銅鎳: "Copper-nickel",
  銅鎳包覆: "Copper-nickel clad",
  錳黃銅包覆: "Manganese-brass clad",
  北歐金: "Nordic gold",
  "雙金屬（不鏽鋼環、鋁青銅心）": "Bimetallic (stainless steel ring, aluminium bronze centre)",
  "雙金屬（鋁青銅環、白銅合金心；舊版 1997-2003 為純銀心）": "Bimetallic (aluminium bronze ring, cupronickel centre; older 1997–2003 had a silver centre)",
  鍍青銅鋼: "Bronze-plated steel",
  "不鏽鋼（2002 年起；1998-2001 為白銅）": "Stainless steel (from 2002; cupronickel in 1998–2001)",
  "雙金屬（不鏽鋼心、鍍青銅鋼環；1998-2001 為白銅心、鎳銀環）": "Bimetallic (stainless steel centre, bronze-plated steel ring; cupronickel centre and nickel-silver ring in 1998–2001)",
  "白銅（後期改鍍鎳鋼）": "Cupronickel (later changed to nickel-plated steel)",
  "雙金屬（白銅芯／鋁青銅環）": "Bimetallic (cupronickel centre / aluminium bronze ring)",
  "雙金屬（鍍鎳鋼芯／鍍黃銅鋼環）": "Bimetallic (nickel-plated steel centre / brass-plated steel ring)",
  "雙金屬（黃銅鍍鋼芯／鎳鍍鋼環）": "Bimetallic (brass-plated steel centre / nickel-plated steel ring)",
  "雙金屬（白銅芯／鎳黃銅環）": "Bimetallic (cupronickel centre / nickel-brass ring)",
  鋁鎳青銅: "Aluminium-nickel bronze",
  鋁黃銅: "Aluminium brass",
  "雙金屬（鎳黃銅芯／鎳黃銅環）": "Bimetallic (nickel-brass centre / nickel-brass ring)",
  "雙金屬（白銅芯／黃銅環）": "Bimetallic (cupronickel centre / brass ring)"
};

const edgeTranslations = {
  平邊: "Plain",
  齒邊: "Reeded",
  "平邊，中孔": "Plain, centre hole",
  "齒邊，中孔": "Reeded, centre hole",
  異形斜齒: "Variable oblique reeding",
  間斷齒邊: "Interrupted reeding",
  微扇形邊: "Slightly scalloped",
  扇形: "Scalloped",
  安全齒邊: "Security reeding",
  "交替平/齒邊": "Alternating plain and reeded",
  九凹口西班牙花形: "Spanish flower with nine indentations",
  九邊形: "Nine-sided",
  刻字邊: "Lettered",
  十一邊形: "Eleven-sided",
  七邊形: "Seven-sided",
  "12 邊形、微刻": "Twelve-sided, micro-lettered",
  溝槽平邊: "Grooved plain",
  細齒邊: "Finely reeded",
  西班牙花形: "Spanish flower",
  "刻字邊，各國不同": "Lettered, varies by country",
  十二邊形: "Twelve-sided",
  "刻字 DOMINUS PROVIDEBIT": "Lettered: DOMINUS PROVIDEBIT",
  "刻字 ORDEM E PROGRESSO BRASIL": "Lettered: ORDEM E PROGRESSO BRASIL",
  平齒交替邊: "Alternating plain and reeded segments",
  光邊: "Plain (smooth)",
  粗齒邊: "Coarsely reeded"
};

const dateSystemTranslations = {
  民國紀年: "ROC era",
  日本年號: "Japanese era",
  西元: "Gregorian",
  佛曆: "Thai Buddhist Era",
  伊朗陽曆: "Solar Hijri"
};

const issuerTranslations = {
  "中央銀行 / 中央造幣廠": "Central Bank of the Republic of China (Taiwan) / Central Mint",
  "香港特別行政區政府 / HKMA": "Government of the Hong Kong SAR / HKMA",
  "墨西哥銀行 / 墨西哥造幣廠": "Banco de México / Casa de Moneda de México",
  "巴西中央銀行 / 巴西造幣廠": "Central Bank of Brazil / Casa da Moeda do Brasil",
  "東加勒比中央銀行（ECCB）": "Eastern Caribbean Central Bank (ECCB)",
  "委內瑞拉中央銀行（BCV）": "Central Bank of Venezuela (BCV)",
  "土耳其共和國中央銀行 / 土耳其造幣廠": "Central Bank of the Republic of Türkiye / Turkish State Mint"
};

const coinEn = (window.COIN_EN && window.COIN_EN.coins) || {};
const notesEn = (window.COIN_EN && window.COIN_EN.jurisdictionNotes) || {};

const sourceById = new Map(data.sources.map((source) => [source.id, source]));
const jurisdictions = data.jurisdictions;
const rows = jurisdictions.flatMap((jurisdiction) => {
  return jurisdiction.coins.map((coin) => ({
    ...coin,
    images: imageData[coin.id] || null,
    specs: specsData[coin.id] || null,
    jurisdictionId: jurisdiction.id,
    countryZh: jurisdiction.countryZh,
    countryEn: jurisdiction.countryEn,
    region: jurisdiction.region,
    currency: jurisdiction.currency,
    code: jurisdiction.code,
    issuer: jurisdiction.issuer,
    sourceStatus: jurisdiction.sourceStatus,
    sourceIds: jurisdiction.sourceIds,
    jurisdictionNotes: jurisdiction.notes
  }));
});
const rowById = new Map(rows.map((row) => [row.id, row]));

const els = {
  metrics: document.getElementById("metrics"),
  searchBox: document.getElementById("searchBox"),
  mobileSearchBox: document.getElementById("mobileSearchBox"),
  mobileSearchToggle: document.getElementById("mobileSearchToggle"),
  mobileSearchBar: document.getElementById("mobileSearchBar"),
  filterToggle: document.getElementById("filterToggle"),
  mobileFilterToggle: document.getElementById("mobileFilterToggle"),
  filterCountBadge: document.getElementById("filterCountBadge"),
  mobileFilterDot: document.getElementById("mobileFilterDot"),
  filterDrawer: document.getElementById("filterDrawer"),
  closeFilterDrawer: document.getElementById("closeFilterDrawer"),
  applyFilterDrawer: document.getElementById("applyFilterDrawer"),
  regionFilter: document.getElementById("regionFilter"),
  statusFilter: document.getElementById("statusFilter"),
  sourceFilter: document.getElementById("sourceFilter"),
  sortBy: document.getElementById("sortBy"),
  countryStrip: document.getElementById("countryStrip"),
  stripPrev: document.getElementById("stripPrev"),
  stripNext: document.getElementById("stripNext"),
  stripWrapToggle: document.getElementById("stripWrapToggle"),
  resultTitle: document.getElementById("resultTitle"),
  resultSubtitle: document.getElementById("resultSubtitle"),
  galleryHint: document.getElementById("galleryHint"),
  inlineResetBtn: document.getElementById("inlineResetBtn"),
  galleryView: document.getElementById("galleryView"),
  tableView: document.getElementById("tableView"),
  scaleView: document.getElementById("scaleView"),
  sourcesView: document.getElementById("sourcesView"),
  resetFilters: document.getElementById("resetFilters"),
  exportCsv: document.getElementById("exportCsv"),
  mobileExportCsv: document.getElementById("mobileExportCsv"),
  themeToggle: document.getElementById("themeToggle"),
  langButtons: document.querySelectorAll("[data-lang]"),
  viewButtons: document.querySelectorAll("[data-view]"),
  faceButtons: document.querySelectorAll("[data-face]"),
  desktopFaceToggle: document.getElementById("desktopFaceToggle"),
  mobileFaceToggle: document.getElementById("mobileFaceToggle"),

  // Theater elements
  theaterModal: document.getElementById("theaterModal"),
  theaterClose: document.getElementById("theaterClose"),
  theaterTitle: document.getElementById("theaterTitle"),
  theaterSubtitle: document.getElementById("theaterSubtitle"),
  theaterModeToggle: document.getElementById("theaterModeToggle"),
  theaterMobileFaceToggle: document.getElementById("theaterMobileFaceToggle"),
  theaterMobileBar: document.getElementById("theaterMobileBar"),
  theaterCompareBtn: document.getElementById("theaterCompareBtn"),
  theaterCompareLabel: document.getElementById("theaterCompareLabel"),
  theaterInfoBtn: document.getElementById("theaterInfoBtn"),
  theaterInfoDrawer: document.getElementById("theaterInfoDrawer"),
  theaterInfoClose: document.getElementById("theaterInfoClose"),
  theaterInfoBody: document.getElementById("theaterInfoBody"),
  theaterStageArea: document.getElementById("theaterStageArea"),
  theaterStage: document.getElementById("theaterStage"),
  theaterPrev: document.getElementById("theaterPrev"),
  theaterNext: document.getElementById("theaterNext"),
  theaterSpecBar: document.getElementById("theaterSpecBar"),
  theaterFilmstrip: document.getElementById("theaterFilmstrip"),
  filmstripPosition: document.getElementById("filmstripPosition")
};

const collatorZh = new Intl.Collator("zh-Hant");
const collatorEn = new Intl.Collator("en");

function isMobileViewport() {
  return window.innerWidth <= 820;
}

function init() {
  applyTheme();
  applyLanguage();
  bindEvents();
  render();
}

function getSystemScheme() {
  return colorSchemeMedia?.matches ? "dark" : "light";
}

function getEffectiveTheme() {
  return state.themeOverride ?? getSystemScheme();
}

function applyTheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (state.themeOverride === "dark" || state.themeOverride === "light") {
    if (meta) meta.content = state.themeOverride;
    document.documentElement.setAttribute("data-theme", state.themeOverride);
  } else {
    if (meta) meta.content = "light dark";
    document.documentElement.removeAttribute("data-theme");
  }
  const effective = getEffectiveTheme();
  const themeColorHex = effective === "dark" ? "#11151a" : "#f4f2ec";
  document.querySelectorAll('meta[name="theme-color"]').forEach((tag) => {
    if (state.themeOverride) {
      tag.setAttribute("content", themeColorHex);
    } else if (tag.media.includes("dark")) {
      tag.setAttribute("content", "#11151a");
    } else {
      tag.setAttribute("content", "#f4f2ec");
    }
  });
  if (els.themeToggle) {
    els.themeToggle.textContent = effective === "dark" ? "☀️" : "🌙";
    els.themeToggle.setAttribute("aria-pressed", String(effective === "dark"));
  }
}

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
    return false;
  }
  const probe = document.createElement("div");
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = "none";
  supportsDisplayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open || dialog.hasAttribute("data-closing")) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = typeof dialog.getAnimations === "function" ? dialog.getAnimations({ subtree: true }) : [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  if (dialog.open) {
    dialog.close();
  }
}

function t(key) {
  return translations[state.language][key] ?? translations.zh[key] ?? key;
}

function callT(key, ...args) {
  const value = t(key);
  return typeof value === "function" ? value(...args) : value;
}

function applyLanguage() {
  document.documentElement.lang = state.language === "zh" ? "zh-Hant" : "en";
  document.title = t("documentTitle");
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((node) => {
    node.title = t(node.dataset.i18nTitle);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel));
  });
  els.langButtons.forEach((button) => {
    const active = button.dataset.lang === state.language;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (els.stripWrapToggle) {
    els.stripWrapToggle.textContent = state.stripWrapped ? t("collapseCountries") : t("expandCountries");
  }
  renderFilters();
  renderMetrics();
  if (state.theaterOpen) {
    renderTheater();
  }
}

function renderMetrics() {
  const officialCount = jurisdictions.filter((item) => item.sourceStatus === "official").length;
  const imageCount = rows.filter(hasAnyImage).length;
  els.metrics.innerHTML = [
    metric(jurisdictions.length, t("jurisdictions")),
    metric(rows.length, t("coinVersions")),
    metric(data.sources.length, t("sourceLinks")),
    metric(officialCount, t("officialCoverage")),
    metric(callT("withImages", imageCount, rows.length), t("imageCoverage"))
  ].join("");
}

function metric(value, label) {
  return `<div class="metric"><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`;
}

function renderFilters() {
  const collator = activeCollator();
  const regions = ["all", ...new Set(jurisdictions.map((item) => item.region))].sort((a, b) => {
    if (a === "all") return -1;
    if (b === "all") return 1;
    return collator.compare(regionLabel(a), regionLabel(b));
  });

  els.regionFilter.innerHTML = regions
    .map((region) => `<option value="${escapeAttr(region)}">${escapeHtml(region === "all" ? t("allRegions") : regionLabel(region))}</option>`)
    .join("");

  els.statusFilter.innerHTML = [
    ["all", t("statusAll")],
    ["common", t("statusCommon")],
    ["circulating", t("statusCirculating")],
    ["uncommon", t("statusUncommon")],
    ["demonetized", t("statusDemonetized")]
  ]
    .map(([value, label]) => `<option value="${escapeAttr(value)}">${escapeHtml(label)}</option>`)
    .join("");

  els.sourceFilter.innerHTML = [
    ["all", t("allSources")],
    ["official", t("officialSource")],
    ["secondary", t("secondarySource")]
  ]
    .map(([value, label]) => `<option value="${escapeAttr(value)}">${escapeHtml(label)}</option>`)
    .join("");

  els.sortBy.innerHTML = [
    ["country", t("sortCountry")],
    ["value", t("sortValue")],
    ["date", t("sortDate")]
  ]
    .map(([value, label]) => `<option value="${escapeAttr(value)}">${escapeHtml(label)}</option>`)
    .join("");

  els.regionFilter.value = state.region;
  els.statusFilter.value = state.statusGroup;
  els.sourceFilter.value = state.source;
  els.sortBy.value = state.sortBy;
}

function matchStatusGroup(status, group) {
  if (group === "all") return true;
  const text = String(status || "");
  if (group === "demonetized") return text.includes("已退出");
  if (group === "common") return text.includes("常見");
  if (group === "uncommon") return text.includes("少見") || text.includes("罕用") || text.includes("低面額");
  if (group === "circulating") return text.includes("流通中") && !text.includes("低面額") && !text.includes("罕用");
  return true;
}

function syncSearchInputs(rawValue) {
  if (els.searchBox && els.searchBox.value !== rawValue) els.searchBox.value = rawValue;
  if (els.mobileSearchBox && els.mobileSearchBox.value !== rawValue) els.mobileSearchBox.value = rawValue;
  const query = normalizeText(rawValue);
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = query;
    render();
  }, 140);
}

function openFilterDrawer() {
  if (els.filterDrawer.open) return;
  els.filterDrawer.removeAttribute("data-closing");
  els.filterDrawer.showModal();
  els.filterToggle.setAttribute("aria-expanded", "true");
  els.mobileFilterToggle.setAttribute("aria-expanded", "true");
}

function closeFilterDrawer() {
  closeTopLayer(els.filterDrawer);
}

function onFilterDrawerClosed() {
  els.filterDrawer.removeAttribute("data-closing");
  els.filterToggle.setAttribute("aria-expanded", "false");
  els.mobileFilterToggle.setAttribute("aria-expanded", "false");
}

function resetAllFilters() {
  clearTimeout(searchTimer);
  state.search = "";
  state.region = "all";
  state.statusGroup = "all";
  state.source = "all";
  state.sortBy = "country";
  state.country = "all";
  state.flippedCoins.clear();
  if (els.searchBox) els.searchBox.value = "";
  if (els.mobileSearchBox) els.mobileSearchBox.value = "";
  renderFilters();
  render();
}

function syncFaceButtons() {
  els.faceButtons.forEach((btn) => {
    const active = btn.dataset.face === state.faceMode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function syncViewButtons() {
  els.viewButtons.forEach((btn) => {
    const active = btn.dataset.view === state.view;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  const showFace = state.view === "gallery";
  els.desktopFaceToggle.classList.toggle("hidden", !showFace);
  els.mobileFaceToggle.classList.toggle("hidden", !showFace);
  els.galleryHint.classList.toggle("hidden", !showFace);
}

function bindEvents() {
  els.searchBox.addEventListener("input", (event) => syncSearchInputs(event.target.value));
  els.mobileSearchBox.addEventListener("input", (event) => syncSearchInputs(event.target.value));

  els.mobileSearchToggle.addEventListener("click", () => {
    const willOpen = els.mobileSearchBar.classList.contains("hidden");
    els.mobileSearchBar.classList.toggle("hidden", !willOpen);
    els.mobileSearchToggle.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      els.mobileSearchBox.focus();
    }
  });

  els.filterToggle.addEventListener("click", openFilterDrawer);
  els.mobileFilterToggle.addEventListener("click", openFilterDrawer);
  els.closeFilterDrawer.addEventListener("click", closeFilterDrawer);
  els.applyFilterDrawer.addEventListener("click", closeFilterDrawer);

  els.filterDrawer.addEventListener("close", onFilterDrawerClosed);
  els.filterDrawer.addEventListener("cancel", (event) => {
    if (!supportsTopLayerExit() && event.cancelable) {
      event.preventDefault();
      closeFilterDrawer();
    }
  });

  // Fallback for browsers without <dialog closedby="any"> (e.g. Safari)
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outsideDialog = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    els.filterDrawer.addEventListener("pointerdown", (event) => {
      pressedOutside = outsideDialog(event, els.filterDrawer);
    });
    els.filterDrawer.addEventListener("pointerup", (event) => {
      if (pressedOutside && outsideDialog(event, els.filterDrawer)) {
        closeFilterDrawer();
      }
      pressedOutside = false;
    });
  }

  els.regionFilter.addEventListener("change", (event) => {
    state.region = event.target.value;
    state.country = "all";
    render();
  });

  els.statusFilter.addEventListener("change", (event) => {
    state.statusGroup = event.target.value;
    render();
  });

  els.sourceFilter.addEventListener("change", (event) => {
    state.source = event.target.value;
    state.country = "all";
    render();
  });

  els.sortBy.addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    render();
  });

  els.viewButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      syncViewButtons();
      renderActiveView(lastFilteredRows);
      switchView();
    });
  });

  els.faceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.faceMode = button.dataset.face;
      state.flippedCoins.clear();
      syncFaceButtons();
      if (state.view === "gallery") {
        renderGallery(lastFilteredRows);
      }
    });
  });

  els.langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.language = validOption(button.dataset.lang, ["zh", "en"], "zh");
      writeStorage("coinViewerLanguage", state.language);
      applyLanguage();
      render();
    });
  });

  els.resetFilters.addEventListener("click", resetAllFilters);
  els.inlineResetBtn.addEventListener("click", resetAllFilters);

  els.exportCsv.addEventListener("click", () => exportCsv(getFilteredRows()));
  els.mobileExportCsv.addEventListener("click", () => exportCsv(getFilteredRows()));

  if (els.themeToggle) {
    els.themeToggle.addEventListener("click", () => {
      const target = getEffectiveTheme() === "dark" ? "light" : "dark";
      if (target === getSystemScheme()) {
        state.themeOverride = null;
        removeStorage("coinViewerTheme");
      } else {
        state.themeOverride = target;
        writeStorage("coinViewerTheme", target);
      }
      applyTheme();
    });
  }

  colorSchemeMedia?.addEventListener("change", () => {
    applyTheme();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "coinViewerTheme") {
      state.themeOverride = validOption(event.newValue, ["light", "dark"], null);
      applyTheme();
    }
  });

  // Country strip arrows & wrap toggle
  els.stripPrev.addEventListener("click", () => {
    els.countryStrip.scrollBy({ left: -320, behavior: "smooth" });
  });
  els.stripNext.addEventListener("click", () => {
    els.countryStrip.scrollBy({ left: 320, behavior: "smooth" });
  });
  els.stripWrapToggle.addEventListener("click", () => {
    state.stripWrapped = !state.stripWrapped;
    els.countryStrip.classList.toggle("is-wrapped", state.stripWrapped);
    els.stripWrapToggle.setAttribute("aria-pressed", String(state.stripWrapped));
    els.stripWrapToggle.textContent = state.stripWrapped ? t("collapseCountries") : t("expandCountries");
    els.stripPrev.classList.toggle("hidden", state.stripWrapped);
    els.stripNext.classList.toggle("hidden", state.stripWrapped);
  });

  // Theater controls & native dialog lifecycle
  els.theaterClose.addEventListener("click", closeTheater);
  els.theaterModal.addEventListener("close", onTheaterClosed);
  els.theaterModal.addEventListener("cancel", (event) => {
    if (state.theaterInfoOpen && isMobileViewport() && event.cancelable) {
      event.preventDefault();
      setTheaterInfo(false);
      return;
    }
    if (!supportsTopLayerExit() && event.cancelable) {
      event.preventDefault();
      closeTheater();
    }
  });
  els.theaterPrev.addEventListener("click", () => navigateTheater(-1));
  els.theaterNext.addEventListener("click", () => navigateTheater(1));
  els.theaterInfoBtn.addEventListener("click", toggleTheaterInfo);
  els.theaterInfoClose.addEventListener("click", () => setTheaterInfo(false));
  els.theaterCompareBtn.addEventListener("click", toggleCompareMode);

  els.theaterModeToggle.querySelectorAll("[data-theater-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.compareMode = false;
      state.theaterMode = btn.dataset.theaterMode;
      renderTheater();
    });
  });

  els.theaterMobileFaceToggle.querySelectorAll("[data-mobile-stage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.compareMode = false;
      state.theaterMobileStage = btn.dataset.mobileStage;
      renderTheater();
    });
  });

  // Touch swipe inside Theater stage
  els.theaterStageArea.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  els.theaterStageArea.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null || touchStartY === null) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        navigateTheater(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // Theater keyboard shortcuts (Esc is handled natively by <dialog>)
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (!state.theaterOpen || isTyping) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateTheater(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateTheater(1);
    } else if (event.key === " ") {
      event.preventDefault();
      handleTheaterSpaceToggle();
    } else if (event.key === "i" || event.key === "I") {
      event.preventDefault();
      toggleTheaterInfo();
    } else if (event.key === "c" || event.key === "C") {
      event.preventDefault();
      toggleCompareMode();
    }
  });

  window.addEventListener("resize", () => {
    if (state.theaterOpen) {
      renderTheaterStage();
    }
  });
}

function updateFilterIndicators() {
  let activeCount = 0;
  if (state.region !== "all") activeCount += 1;
  if (state.statusGroup !== "all") activeCount += 1;
  if (state.source !== "all") activeCount += 1;
  if (state.sortBy !== "country") activeCount += 1;

  els.filterCountBadge.textContent = String(activeCount);
  els.filterCountBadge.classList.toggle("hidden", activeCount === 0);
  els.filterToggle.classList.toggle("has-active", activeCount > 0);
  els.mobileFilterDot.classList.toggle("hidden", activeCount === 0);

  const anyResettable = activeCount > 0 || state.country !== "all" || Boolean(state.search);
  els.inlineResetBtn.classList.toggle("hidden", !anyResettable);
}

function resolveSelectedId(filteredRows) {
  if (!filteredRows.length) {
    state.selectedId = null;
    return;
  }
  if (state.selectedId && !filteredRows.some((row) => row.id === state.selectedId)) {
    state.selectedId = state.theaterOpen ? filteredRows[0].id : null;
  }
}

function renderActiveView(filteredRows) {
  if (state.view === "gallery") {
    renderGallery(filteredRows);
  } else if (state.view === "table") {
    renderTable(filteredRows);
  } else if (state.view === "scale") {
    renderScale(filteredRows);
  } else if (state.view === "sources") {
    renderSources();
  }
}

function render() {
  const filteredRows = getFilteredRows();
  resolveSelectedId(filteredRows);
  lastFilteredRows = filteredRows;
  updateFilterIndicators();
  syncViewButtons();
  syncFaceButtons();
  renderCountryStrip();
  renderResultHeader(filteredRows);
  renderActiveView(filteredRows);
  switchView();
  if (state.theaterOpen) {
    if (!filteredRows.length) {
      closeTheater();
    } else {
      renderTheater();
    }
  }
}

function getFilteredRows() {
  const text = state.search;
  const collator = activeCollator();
  let output = rows.filter((row) => {
    if (state.region !== "all" && row.region !== state.region) return false;
    if (!matchStatusGroup(row.status, state.statusGroup)) return false;
    if (state.source !== "all" && row.sourceStatus !== state.source) return false;
    if (state.country !== "all" && row.jurisdictionId !== state.country) return false;
    if (!text) return true;
    return searchable(row).includes(text);
  });

  output = output.toSorted((a, b) => {
    if (state.sortBy === "value") {
      return a.code.localeCompare(b.code) || a.value - b.value || collator.compare(countryLabel(a), countryLabel(b));
    }
    if (state.sortBy === "date") {
      return extractYear(a.dateRangeOnCoin) - extractYear(b.dateRangeOnCoin) || collator.compare(countryLabel(a), countryLabel(b));
    }
    return collator.compare(countryLabel(a), countryLabel(b)) || a.value - b.value;
  });

  return output;
}

function searchable(row) {
  return normalizeText([
    row.countryZh,
    row.countryEn,
    regionLabel(row.region),
    row.region,
    row.currency,
    currencyLabel(row),
    row.code,
    row.denomination,
    row.status,
    statusLabel(row.status),
    row.dateRangeOnCoin,
    row.dateSystem,
    row.obverse,
    row.reverse,
    row.material,
    row.edge,
    coinEn[row.id]?.den,
    coinEn[row.id]?.obverse,
    coinEn[row.id]?.reverse,
    coinEn[row.id]?.dateRange,
    materialTranslations[row.material],
    edgeTranslations[row.edge],
    dateSystemTranslations[row.dateSystem],
    notesEn[row.jurisdictionId],
    row.issuer,
    issuerTranslations[row.issuer],
    row.images?.sourceLabel,
    row.specs?.shapeZh,
    row.specs?.shapeEn,
    formatCoinSize(row),
    mintYearLabel(row),
    specSourceLabel(row.specs)
  ].join(" "));
}

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replaceAll("臺", "台")
    .replaceAll("円", "圓")
    .replaceAll("元", "圓")
    .replaceAll("块", "圓")
    .replaceAll("塊", "圓")
    .replaceAll("'", "");
}

function extractYear(value) {
  const matches = String(value ?? "").match(/\d{4}/g);
  if (!matches) return 9999;
  const gregorian = matches.map(Number).find((year) => year >= 1800);
  return gregorian ?? Number(matches[0]);
}

function renderCountryStrip() {
  const collator = activeCollator();
  const visibleJurisdictions = jurisdictions
    .filter((item) => state.region === "all" || item.region === state.region)
    .filter((item) => state.source === "all" || item.sourceStatus === state.source)
    .sort((a, b) => collator.compare(countryLabel(a), countryLabel(b)));

  const allCount = rows.filter((row) => {
    if (state.region !== "all" && row.region !== state.region) return false;
    if (state.source !== "all" && row.sourceStatus !== state.source) return false;
    if (!matchStatusGroup(row.status, state.statusGroup)) return false;
    return true;
  }).length;

  const allActive = state.country === "all" ? "active" : "";

  els.countryStrip.innerHTML = `
    <button class="country-chip ${allActive}" type="button" data-country="all" aria-pressed="${state.country === "all"}">
      <span>${escapeHtml(t("all"))}</span>
      <span class="chip-count">${allCount}</span>
    </button>
    ${visibleJurisdictions
      .map((item) => {
        const count = item.coins.filter((coin) => matchStatusGroup(coin.status, state.statusGroup)).length;
        const active = state.country === item.id;
        return `
          <button class="country-chip ${active ? "active" : ""}" type="button" data-country="${escapeAttr(item.id)}" aria-pressed="${active}">
            <span>${escapeHtml(countryLabel(item))}</span>
            <span class="chip-count">${count}</span>
          </button>
        `;
      })
      .join("")}
  `;

  els.countryStrip.querySelectorAll("[data-country]").forEach((button) => {
    button.addEventListener("click", () => {
      state.country = button.dataset.country;
      state.selectedId = null;
      render();
    });
  });
}

function renderResultHeader(filteredRows) {
  const jurisdiction = jurisdictions.find((item) => item.id === state.country);
  els.resultTitle.textContent = jurisdiction ? countryLabel(jurisdiction) : t("allCoins");
  const parts = [callT("records", filteredRows.length)];
  if (state.region !== "all") parts.push(regionLabel(state.region));
  if (state.source !== "all") parts.push(sourceStatusLabel(state.source));
  if (state.statusGroup !== "all") {
    const opt = els.statusFilter.selectedOptions?.[0];
    if (opt) parts.push(opt.textContent);
  }
  if (state.search) parts.push(`“${state.search}”`);
  els.resultSubtitle.textContent = parts.join(" · ");
}

/* ==================== Gallery Rendering ==================== */
function getCoinDisplaySide(row, requestedFace) {
  const hasObv = Boolean(row.images?.obverse?.url);
  const hasRev = Boolean(row.images?.reverse?.url);
  const hasComb = Boolean(row.images?.combined?.url);

  if (!hasObv && hasRev) {
    return {
      image: row.images.reverse,
      actualSide: "reverse",
      fellBackToCommonRev: requestedFace === "obverse"
    };
  }
  if (requestedFace === "reverse") {
    if (hasRev) return { image: row.images.reverse, actualSide: "reverse", fellBackToCommonRev: false };
    if (hasObv) return { image: row.images.obverse, actualSide: "obverse", fellBackToCommonRev: false };
  } else {
    if (hasObv) return { image: row.images.obverse, actualSide: "obverse", fellBackToCommonRev: false };
    if (hasRev) return { image: row.images.reverse, actualSide: "reverse", fellBackToCommonRev: false };
  }
  if (hasComb) {
    return { image: row.images.combined, actualSide: "combined", fellBackToCommonRev: false };
  }
  return { image: null, actualSide: "none", fellBackToCommonRev: false };
}

function effectiveSingleFaceForCard(row) {
  const flipped = state.flippedCoins.has(row.id);
  const base = state.faceMode === "reverse" ? "reverse" : "obverse";
  if (!flipped) return base;
  return base === "obverse" ? "reverse" : "obverse";
}

function renderGallery(filteredRows) {
  const isPairMode = state.faceMode === "both";
  els.galleryView.classList.toggle("mode-both", isPairMode);

  if (!filteredRows.length) {
    els.galleryView.innerHTML = `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
    return;
  }

  els.galleryView.innerHTML = filteredRows.map((row, idx) => galleryCardMarkup(row, isPairMode, idx)).join("");

  els.galleryView.querySelectorAll(".gallery-card-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      openTheater(btn.dataset.id);
    });
  });

  els.galleryView.querySelectorAll(".card-flip-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = btn.dataset.flipId;
      flipSingleGalleryCard(id);
    });
  });
}

function galleryCardMarkup(row, isPairMode, idx = 99) {
  const tone = getTone(row);
  const active = state.selectedId === row.id ? "active" : "";
  const deferred = idx >= 12 ? "is-deferred" : "";
  const imgOpts = {
    eager: idx < 6,
    fetchPriority: idx < 2 ? "high" : ""
  };
  const canFlip = hasImagePair(row);
  const isFlipped = state.flippedCoins.has(row.id);

  let stageHtml = "";
  if (isPairMode) {
    stageHtml = galleryPairStage(row, imgOpts);
  } else {
    const requestedFace = effectiveSingleFaceForCard(row);
    const display = getCoinDisplaySide(row, requestedFace);
    stageHtml = gallerySingleStage(row, display, isFlipped, imgOpts);
  }

  const flipButton =
    !isPairMode && canFlip
      ? `<button class="card-flip-btn ${isFlipped ? "is-flipped" : ""}" type="button" data-flip-id="${escapeAttr(row.id)}" title="${escapeAttr(t("flipCoin"))}" aria-label="${escapeAttr(t("flipCoin"))}" aria-pressed="${isFlipped}">↻</button>`
      : "";

  return `
    <article class="gallery-card ${tone} ${active} ${deferred}" data-card-id="${escapeAttr(row.id)}">
      ${flipButton}
      <button class="gallery-card-open" type="button" data-id="${escapeAttr(row.id)}">
        <div class="gallery-stage">
          ${stageHtml}
        </div>
        <div class="gallery-caption">
          <div class="gallery-caption-top">
            <h3>${escapeHtml(denominationText(row))}</h3>
            <span class="gallery-code">${escapeHtml(row.code)}</span>
          </div>
          <p class="gallery-sub">${escapeHtml(countryLabel(row))} · ${escapeHtml(dateRangeText(row))}</p>
        </div>
      </button>
    </article>
  `;
}

function gallerySingleStage(row, display, isFlipped, imgOpts = {}) {
  if (!display.image) {
    return `<div class="coin-disc-fallback">${shortLabel(denominationText(row))}</div>`;
  }
  const badgeHtml = display.fellBackToCommonRev
    ? `<span class="common-rev-pill">${escapeHtml(t("commonReversePill"))}</span>`
    : isFlipped
      ? `<span class="flipped-side-pill">${escapeHtml(display.actualSide === "reverse" ? t("reverse") : t("obverse"))}</span>`
      : "";
  return `
    <div class="coin-frame">
      ${imageMarkup(display.image, "gallery-coin-img", imgOpts)}
    </div>
    ${badgeHtml}
  `;
}

function galleryPairStage(row, imgOpts = {}) {
  if (!hasAnyImage(row)) {
    return `<div class="coin-disc-fallback">${shortLabel(denominationText(row))}</div>`;
  }
  if (!row.images.obverse?.url && row.images.reverse?.url) {
    const rev = row.images.reverse;
    return `
      <div class="pair-side-col">
        <div class="coin-frame">
          ${imageMarkup(rev, "gallery-coin-img", imgOpts)}
        </div>
        <span class="pair-side-label">${escapeHtml(t("commonReversePill"))}</span>
      </div>
    `;
  }
  if (row.images.combined?.url && !row.images.obverse?.url && !row.images.reverse?.url) {
    const comb = row.images.combined;
    return `
      <div class="pair-side-col">
        <div class="coin-frame">
          ${imageMarkup(comb, "gallery-coin-img", imgOpts)}
        </div>
        <span class="pair-side-label">${escapeHtml(t("frontBack"))}</span>
      </div>
    `;
  }
  const obv = row.images.obverse;
  const rev = row.images.reverse;
  const revOpts = { eager: imgOpts.eager, fetchPriority: "" };
  return `
    <div class="pair-side-col">
      <div class="coin-frame">
        ${obv ? imageMarkup(obv, "gallery-coin-img", imgOpts) : `<div class="coin-disc-fallback">${shortLabel(denominationText(row))}</div>`}
      </div>
      <span class="pair-side-label">${escapeHtml(t("obverse"))}</span>
    </div>
    <div class="pair-side-col">
      <div class="coin-frame">
        ${rev ? imageMarkup(rev, "gallery-coin-img", revOpts) : `<div class="coin-disc-fallback">${shortLabel(row.code)}</div>`}
      </div>
      <span class="pair-side-label">${escapeHtml(t("reverse"))}</span>
    </div>
  `;
}

function flipSingleGalleryCard(id) {
  const row = rowById.get(id);
  if (!row || !hasImagePair(row)) return;
  const card = els.galleryView.querySelector(`[data-card-id="${CSS.escape(id)}"]`);
  if (!card) return;

  if (state.flippedCoins.has(id)) {
    state.flippedCoins.delete(id);
  } else {
    state.flippedCoins.add(id);
  }

  const isFlipped = state.flippedCoins.has(id);
  const applyFlip = () => {
    const stage = card.querySelector(".gallery-stage");
    const btn = card.querySelector(".card-flip-btn");
    if (stage) {
      const requestedFace = effectiveSingleFaceForCard(row);
      const display = getCoinDisplaySide(row, requestedFace);
      stage.innerHTML = gallerySingleStage(row, display, isFlipped, { eager: true });
    }
    if (btn) {
      btn.classList.toggle("is-flipped", isFlipped);
      btn.setAttribute("aria-pressed", String(isFlipped));
    }
    card.classList.remove("is-flipping");
  };

  if (reducedMotionMedia?.matches) {
    applyFlip();
    return;
  }
  card.classList.add("is-flipping");
  setTimeout(applyFlip, 140);
}

/* ==================== Table View ==================== */
function cssStringLiteral(value) {
  return `"${String(value ?? "").replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function renderTable(filteredRows) {
  if (!filteredRows.length) {
    els.tableView.innerHTML = `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
    return;
  }

  const headers = [
    t("countryRegion"),
    t("denomination"),
    t("imageStatus"),
    t("coinSize"),
    t("mintYear"),
    t("dateRange"),
    t("obverseDesign"),
    t("reverseDesign"),
    t("materialEdge"),
    t("source")
  ];
  const labelVars = headers
    .slice(1)
    .map((label, i) => `--label-${i + 2}: ${cssStringLiteral(label)}`)
    .join("; ");

  els.tableView.innerHTML = `
    <table style="${escapeAttr(labelVars)}">
      <caption class="sr-only">${escapeHtml(t("tableCaption"))}</caption>
      <thead>
        <tr>
          ${headers.map((label) => `<th scope="col">${escapeHtml(label)}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${filteredRows.map((row) => tableRow(row)).join("")}
      </tbody>
    </table>
  `;

  els.tableView.querySelectorAll("tbody tr[data-id]").forEach((rowEl) => {
    const activate = () => openTheater(rowEl.dataset.id);
    rowEl.addEventListener("click", activate);
    rowEl.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
  });
}

function tableRow(row) {
  const active = state.selectedId === row.id;
  const thumbImg = row.images?.obverse || row.images?.reverse || row.images?.combined;
  const thumbHtml = thumbImg
    ? `<span class="table-thumb">${imageMarkup(thumbImg, "table-coin-img")}</span>`
    : "";
  return `
    <tr class="${active ? "active" : ""}" tabindex="0" aria-selected="${active ? "true" : "false"}" data-id="${escapeAttr(row.id)}">
      <th scope="row">${escapeHtml(countryLabel(row))}<br><small>${escapeHtml(row.code)} · ${escapeHtml(regionLabel(row.region))}</small></th>
      <td><div class="table-cell-val"><strong>${escapeHtml(denominationText(row))}</strong><br><small>${escapeHtml(statusLabel(row.status))}</small></div></td>
      <td><div class="table-thumb-cell">${thumbHtml}<span>${escapeHtml(imageStatusLabel(row))}</span></div></td>
      <td><div class="table-cell-val">${escapeHtml(formatCoinSize(row))}</div></td>
      <td><div class="table-cell-val">${escapeHtml(mintYearLabel(row))}</div></td>
      <td><div class="table-cell-val">${escapeHtml(dateRangeText(row))}<br><small>${escapeHtml(dateSystemLabel(row.dateSystem))}</small></div></td>
      <td><div class="table-cell-val">${escapeHtml(obverseText(row))}</div></td>
      <td><div class="table-cell-val">${escapeHtml(reverseText(row))}</div></td>
      <td><div class="table-cell-val">${escapeHtml(materialLabel(row))}<br><small>${escapeHtml(edgeLabel(row))}</small></div></td>
      <td><div class="table-cell-val">${escapeHtml(sourceStatusLabel(row.sourceStatus))}</div></td>
    </tr>
  `;
}

/* ==================== Scale View (Real Coin Thumbnails) ==================== */
const SCALE_PX_PER_MM = 4;

function renderScale(filteredRows) {
  const scaled = filteredRows.filter((row) => row.specs?.diameterMm);
  if (!scaled.length) {
    els.scaleView.innerHTML = `<div class="empty-state">${escapeHtml(t("scaleNoData"))}</div>`;
    return;
  }
  const ordered = scaled.toSorted((a, b) => a.specs.diameterMm - b.specs.diameterMm);
  els.scaleView.innerHTML = `
    <p class="scale-hint">${escapeHtml(t("scaleHint"))}</p>
    <div class="scale-strip">
      ${ordered.map((row) => scaleCoin(row)).join("")}
    </div>
  `;

  els.scaleView.querySelectorAll("[data-id]").forEach((node) => {
    node.addEventListener("click", () => {
      openTheater(node.dataset.id);
    });
  });
}

function scaleCoin(row) {
  const tone = getTone(row);
  const active = state.selectedId === row.id ? "active" : "";
  const px = Math.round(row.specs.diameterMm * SCALE_PX_PER_MM);
  const title = `${countryLabel(row)} ${denominationText(row)}`;
  const primaryImg = row.images?.obverse || row.images?.reverse || row.images?.combined;
  const discInner = primaryImg ? imageMarkup(primaryImg, "scale-coin-img") : shortLabel(denominationText(row));
  const photoClass = primaryImg ? "has-photo" : "";
  return `
    <button class="scale-coin ${tone} ${active}" type="button" data-id="${escapeAttr(row.id)}" title="${escapeAttr(title)}">
      <span class="scale-disc ${photoClass}" style="width:${px}px;height:${px}px;">${discInner}</span>
      <span class="scale-caption"><strong>${escapeHtml(denominationText(row))}</strong><small>${escapeHtml(countryLabel(row))} · ${escapeHtml(formatMm(row.specs.diameterMm))}</small></span>
    </button>
  `;
}

/* ==================== Sources View ==================== */
function renderSources() {
  els.sourcesView.innerHTML = data.sources
    .map((source) => {
      const usedBy = jurisdictions
        .filter((item) => item.sourceIds.includes(source.id))
        .map((item) => countryLabel(item))
        .join(state.language === "zh" ? "、" : ", ");
      const href = safeExternalUrl(source.url);
      const linkHtml = href
        ? `<a href="${escapeAttr(href)}" target="_blank" rel="noreferrer">${escapeHtml(source.url)}</a>`
        : `<span>${escapeHtml(source.url)}</span>`;
      return `
        <article class="source-item">
          <strong>${escapeHtml(source.label)}</strong>
          ${linkHtml}
          <small>${escapeHtml(source.type === "official" ? t("officialSource") : t("secondarySource"))}${usedBy ? ` · ${escapeHtml(usedBy)}` : ""}</small>
        </article>
      `;
    })
    .join("");
}

/* ==================== Theater + Filmstrip + 2-Coin Compare ==================== */
function openTheater(coinId) {
  if (!lastFilteredRows.length) return;
  state.selectedId = coinId;
  state.theaterOpen = true;
  state.compareMode = false;
  state.compareBaseId = null;
  state.theaterSingleSide = state.faceMode === "reverse" ? "reverse" : "obverse";
  state.theaterMobileStage = state.faceMode === "both" ? "pair" : state.faceMode;
  state.theaterInfoOpen = false;

  els.theaterModal.removeAttribute("data-closing");
  if (!els.theaterModal.open) {
    els.theaterModal.showModal();
  }
  highlightActiveSelectionInMainView();
  renderTheater();
}

function closeTheater() {
  closeTopLayer(els.theaterModal);
}

function onTheaterClosed() {
  els.theaterModal.removeAttribute("data-closing");
  state.theaterOpen = false;
  state.compareMode = false;
  state.compareBaseId = null;
  state.theaterInfoOpen = false;
}

function highlightActiveSelectionInMainView() {
  els.galleryView.querySelectorAll(".gallery-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.cardId === state.selectedId);
  });
  els.tableView.querySelectorAll("tbody tr[data-id]").forEach((tr) => {
    const active = tr.dataset.id === state.selectedId;
    tr.classList.toggle("active", active);
    tr.setAttribute("aria-selected", String(active));
  });
  els.scaleView.querySelectorAll(".scale-coin").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.id === state.selectedId);
  });
}

function getSelectedIndex() {
  const idx = lastFilteredRows.findIndex((row) => row.id === state.selectedId);
  return idx >= 0 ? idx : 0;
}

function navigateTheater(delta) {
  if (!lastFilteredRows.length) return;
  const idx = getSelectedIndex();
  const nextIdx = (idx + delta + lastFilteredRows.length) % lastFilteredRows.length;
  state.selectedId = lastFilteredRows[nextIdx].id;
  highlightActiveSelectionInMainView();
  renderTheater();
}

function toggleTheaterInfo() {
  setTheaterInfo(!state.theaterInfoOpen);
}

function setTheaterInfo(open) {
  state.theaterInfoOpen = open;
  els.theaterInfoDrawer.classList.toggle("hidden", !open);
  els.theaterInfoBtn.setAttribute("aria-pressed", String(open));
  if (open) {
    renderTheaterInfoBody();
  }
}

function toggleCompareMode() {
  if (!lastFilteredRows.length) return;
  if (state.compareMode) {
    state.compareMode = false;
    state.compareBaseId = null;
  } else {
    state.compareMode = true;
    state.compareBaseId = state.selectedId;
    state.compareBaseSide = "obverse";
    state.compareActiveSide = "obverse";
    // Auto-select a second coin so 2-coin comparison is immediately visible
    if (lastFilteredRows.length > 1) {
      const idx = getSelectedIndex();
      const nextCoin = lastFilteredRows[(idx + 1) % lastFilteredRows.length];
      state.selectedId = nextCoin.id;
    }
  }
  renderTheater();
}

function handleTheaterSpaceToggle() {
  if (state.compareMode) {
    state.compareBaseSide = state.compareBaseSide === "obverse" ? "reverse" : "obverse";
    state.compareActiveSide = state.compareActiveSide === "obverse" ? "reverse" : "obverse";
    renderTheaterStage();
    return;
  }
  if (isMobileViewport()) {
    if (state.theaterMobileStage === "pair") {
      state.theaterMobileStage = "obverse";
    } else {
      state.theaterMobileStage = state.theaterMobileStage === "obverse" ? "reverse" : "obverse";
    }
    renderTheater();
    return;
  }
  if (state.theaterMode === "pair") {
    state.theaterMode = "single";
    state.theaterSingleSide = "obverse";
  } else {
    state.theaterSingleSide = state.theaterSingleSide === "obverse" ? "reverse" : "obverse";
  }
  renderTheater();
}

function renderTheater() {
  const idx = getSelectedIndex();
  const coin = lastFilteredRows[idx];
  if (!coin) return;

  // Header
  if (state.compareMode && state.compareBaseId && rowById.get(state.compareBaseId)) {
    const baseCoin = rowById.get(state.compareBaseId);
    els.theaterTitle.textContent = `${denominationText(baseCoin)}  vs  ${denominationText(coin)}`;
    els.theaterSubtitle.textContent = `${countryLabel(baseCoin)} (${baseCoin.code}) · ${countryLabel(coin)} (${coin.code})`;
  } else {
    els.theaterTitle.textContent = denominationText(coin);
    els.theaterSubtitle.textContent = `${countryLabel(coin)} · ${currencyLabel(coin)} (${coin.code})`;
  }

  // Toggle states
  els.theaterModeToggle.querySelectorAll("[data-theater-mode]").forEach((btn) => {
    btn.classList.toggle("active", !state.compareMode && btn.dataset.theaterMode === state.theaterMode);
  });
  els.theaterMobileFaceToggle.querySelectorAll("[data-mobile-stage]").forEach((btn) => {
    btn.classList.toggle("active", !state.compareMode && btn.dataset.mobileStage === state.theaterMobileStage);
  });
  els.theaterMobileBar.classList.toggle("hidden", state.compareMode);

  els.theaterCompareBtn.setAttribute("aria-pressed", String(state.compareMode));
  els.theaterCompareBtn.classList.toggle("active", state.compareMode);
  els.theaterCompareLabel.textContent = state.compareMode ? t("exitCompare") : t("addCompare");

  els.theaterInfoDrawer.classList.toggle("hidden", !state.theaterInfoOpen);
  els.theaterInfoBtn.setAttribute("aria-pressed", String(state.theaterInfoOpen));

  els.theaterPrev.disabled = lastFilteredRows.length <= 1;
  els.theaterNext.disabled = lastFilteredRows.length <= 1;

  renderTheaterStage();
  renderTheaterSpecBar(coin);
  if (state.theaterInfoOpen) {
    renderTheaterInfoBody();
  }
  renderFilmstrip(idx);
  preloadNeighborImages(idx);
}

function renderTheaterStage() {
  const coin = lastFilteredRows[getSelectedIndex()];
  if (!coin) return;

  if (state.compareMode) {
    const baseCoin = rowById.get(state.compareBaseId) || coin;
    renderCompareStage(baseCoin, coin);
    return;
  }

  const mobile = isMobileViewport();
  const isSingle = mobile ? state.theaterMobileStage !== "pair" : state.theaterMode === "single";
  const singleFace = mobile ? state.theaterMobileStage : state.theaterSingleSide;

  if (!hasAnyImage(coin)) {
    els.theaterStage.innerHTML = `<div class="coin-disc-fallback">${shortLabel(denominationText(coin))}</div>`;
    return;
  }

  // Special case: eur-common-* (only reverse image, no obverse) -> centered single large image
  if (!coin.images.obverse?.url && coin.images.reverse?.url) {
    const rev = coin.images.reverse;
    els.theaterStage.innerHTML = `
      <div class="stage-plate">
        <div class="stage-coin-box is-single">
          ${imageMarkup(rev, "theater-coin-img", { eager: true, fetchPriority: "high" })}
        </div>
        <div class="stage-side-caption">
          <span>${escapeHtml(t("euroCommonReverse"))}</span>
        </div>
      </div>
    `;
    return;
  }

  // Combined-only image
  if (coin.images.combined?.url && !coin.images.obverse?.url && !coin.images.reverse?.url) {
    const comb = coin.images.combined;
    els.theaterStage.innerHTML = `
      <div class="stage-plate">
        <div class="stage-coin-box is-single">
          ${imageMarkup(comb, "theater-coin-img", { eager: true, fetchPriority: "high" })}
        </div>
        <div class="stage-side-caption"><span>${escapeHtml(t("frontBack"))}</span></div>
      </div>
    `;
    return;
  }

  if (isSingle) {
    const display = getCoinDisplaySide(coin, singleFace);
    const img = display.image;
    const sideLabel = display.actualSide === "reverse" ? t("reverse") : t("obverse");
    els.theaterStage.innerHTML = `
      <div class="stage-plate">
        <button class="stage-coin-box is-single" id="stageSingleFlip" type="button" title="${escapeAttr(t("clickToFlip"))}">
          ${img ? imageMarkup(img, "theater-coin-img", { eager: true, fetchPriority: "high" }) : ""}
        </button>
        <div class="stage-side-caption">
          <span>${escapeHtml(sideLabel)}</span>
          ${
            hasImagePair(coin)
              ? `<button class="stage-flip-pill" id="stageFlipBtn" type="button">↻ ${escapeHtml(t("flipSide"))}</button>`
              : ""
          }
        </div>
      </div>
    `;
    const doFlip = () => {
      if (!hasImagePair(coin)) return;
      if (mobile) {
        state.theaterMobileStage = state.theaterMobileStage === "obverse" ? "reverse" : "obverse";
      } else {
        state.theaterSingleSide = state.theaterSingleSide === "obverse" ? "reverse" : "obverse";
      }
      renderTheater();
    };
    document.getElementById("stageSingleFlip")?.addEventListener("click", doFlip);
    document.getElementById("stageFlipBtn")?.addEventListener("click", doFlip);
  } else {
    const obv = coin.images.obverse;
    const rev = coin.images.reverse;
    els.theaterStage.innerHTML = `
      <div class="stage-pair">
        <div class="stage-plate">
          <button class="stage-coin-box" data-zoom-side="obverse" type="button" title="${escapeAttr(t("clickToZoom"))}">
            ${obv ? imageMarkup(obv, "theater-coin-img", { eager: true, fetchPriority: "high" }) : ""}
          </button>
          <div class="stage-side-caption"><span>${escapeHtml(t("obverse"))}</span></div>
        </div>
        <div class="stage-plate">
          <button class="stage-coin-box" data-zoom-side="reverse" type="button" title="${escapeAttr(t("clickToZoom"))}">
            ${rev ? imageMarkup(rev, "theater-coin-img", { eager: true }) : ""}
          </button>
          <div class="stage-side-caption"><span>${escapeHtml(t("reverse"))}</span></div>
        </div>
      </div>
    `;
    els.theaterStage.querySelectorAll("[data-zoom-side]").forEach((box) => {
      box.addEventListener("click", () => {
        const side = box.dataset.zoomSide;
        if (isMobileViewport()) {
          state.theaterMobileStage = side;
        } else {
          state.theaterMode = "single";
          state.theaterSingleSide = side;
        }
        renderTheater();
      });
    });
  }
}

function renderCompareStage(coinA, coinB) {
  const dispA = getCoinDisplaySide(coinA, state.compareBaseSide);
  const dispB = getCoinDisplaySide(coinB, state.compareActiveSide);
  const dA = formatMm(coinA.specs?.diameterMm) || t("missingValue");
  const dB = formatMm(coinB.specs?.diameterMm) || t("missingValue");

  els.theaterStage.innerHTML = `
    <div class="compare-stage">
      <div class="compare-banner">
        <span>⚖ ${escapeHtml(callT("diameterDiff", dA, dB))}</span>
        <span class="desktop-only">· ${escapeHtml(t("compareHint"))}</span>
        <button class="stage-flip-pill" id="compareSwapBtn" type="button">⇄ ${escapeHtml(t("swapCompare"))}</button>
      </div>
      <div class="compare-grid">
        <div class="compare-slot">
          <div class="compare-slot-head">
            <span class="compare-slot-tag">${escapeHtml(t("comparePinned"))}</span>
            ${hasImagePair(coinA) ? `<button class="stage-flip-pill" id="flipCompareA" type="button">↻ ${escapeHtml(dispA.actualSide === "reverse" ? t("reverse") : t("obverse"))}</button>` : ""}
          </div>
          <div class="stage-coin-box">
            ${dispA.image ? imageMarkup(dispA.image, "theater-coin-img", { eager: true }) : `<div class="coin-disc-fallback">${shortLabel(denominationText(coinA))}</div>`}
          </div>
          <div class="compare-slot-title">
            <strong>${escapeHtml(denominationText(coinA))}</strong>
            <span>${escapeHtml(countryLabel(coinA))} · ${escapeHtml(dateRangeText(coinA))}</span>
          </div>
          <div class="compare-slot-specs">${escapeHtml(compactSpecLine(coinA))}</div>
        </div>

        <div class="compare-slot is-active-slot">
          <div class="compare-slot-head">
            <span class="compare-slot-tag">${escapeHtml(t("compareTarget"))}</span>
            ${hasImagePair(coinB) ? `<button class="stage-flip-pill" id="flipCompareB" type="button">↻ ${escapeHtml(dispB.actualSide === "reverse" ? t("reverse") : t("obverse"))}</button>` : ""}
          </div>
          <div class="stage-coin-box">
            ${dispB.image ? imageMarkup(dispB.image, "theater-coin-img", { eager: true }) : `<div class="coin-disc-fallback">${shortLabel(denominationText(coinB))}</div>`}
          </div>
          <div class="compare-slot-title">
            <strong>${escapeHtml(denominationText(coinB))}</strong>
            <span>${escapeHtml(countryLabel(coinB))} · ${escapeHtml(dateRangeText(coinB))}</span>
          </div>
          <div class="compare-slot-specs">${escapeHtml(compactSpecLine(coinB))}</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("flipCompareA")?.addEventListener("click", () => {
    state.compareBaseSide = state.compareBaseSide === "obverse" ? "reverse" : "obverse";
    renderTheaterStage();
  });
  document.getElementById("flipCompareB")?.addEventListener("click", () => {
    state.compareActiveSide = state.compareActiveSide === "obverse" ? "reverse" : "obverse";
    renderTheaterStage();
  });
  document.getElementById("compareSwapBtn")?.addEventListener("click", () => {
    const prevBase = state.compareBaseId;
    state.compareBaseId = state.selectedId;
    state.selectedId = prevBase;
    renderTheater();
  });
}

function compactSpecLine(row) {
  const parts = [];
  if (row.specs?.diameterMm) parts.push(formatMm(row.specs.diameterMm));
  if (row.specs?.weightG) parts.push(formatGram(row.specs.weightG));
  if (row.material) parts.push(materialLabel(row));
  return parts.join(" · ") || t("missingValue");
}

function renderTheaterSpecBar(coin) {
  const items = [];
  if (coin.specs?.diameterMm) items.push(`${t("diameter")} ${formatMm(coin.specs.diameterMm)}`);
  if (coin.specs?.weightG) items.push(formatGram(coin.specs.weightG));
  if (coin.material) items.push(materialLabel(coin));
  if (coin.dateRangeOnCoin) items.push(dateRangeText(coin));

  els.theaterSpecBar.innerHTML = items
    .map((text, index) => `${index > 0 ? '<span class="spec-sep" aria-hidden="true">·</span>' : ""}<span class="spec-chip">${escapeHtml(text)}</span>`)
    .join("");
}

function renderTheaterInfoBody() {
  const selected = lastFilteredRows[getSelectedIndex()];
  if (!selected) {
    els.theaterInfoBody.innerHTML = `<p>${escapeHtml(t("noCoin"))}</p>`;
    return;
  }

  const sourceLinks = selected.sourceIds
    .map((id) => sourceById.get(id))
    .filter(Boolean)
    .map((source) => {
      const href = safeExternalUrl(source.url);
      return href
        ? `<a href="${escapeAttr(href)}" target="_blank" rel="noreferrer">${escapeHtml(source.label)}</a>`
        : `<span>${escapeHtml(source.label)}</span>`;
    })
    .join("");

  els.theaterInfoBody.innerHTML = `
    <div class="pill-row">
      <span class="pill">${escapeHtml(statusLabel(selected.status))}</span>
      <span class="pill">${escapeHtml(sourceStatusLabel(selected.sourceStatus))}</span>
      <span class="pill">${escapeHtml(imageStatusLabel(selected))}</span>
      ${mintYearPill(selected)}
    </div>

    <div>
      <h4>${escapeHtml(t("patternAndDate"))}</h4>
      <div class="theater-detail-list">
        ${theaterDetailRow(t("obverse"), obverseText(selected))}
        ${theaterDetailRow(t("reverse"), reverseText(selected))}
        ${theaterDetailRow(t("coinDateRange"), dateRangeText(selected))}
        ${theaterDetailRow(t("dateSystem"), dateSystemLabel(selected.dateSystem))}
        ${theaterDetailRow(t("material"), materialLabel(selected))}
        ${theaterDetailRow(t("edge"), edgeLabel(selected))}
      </div>
    </div>

    <div>
      <h4>${escapeHtml(t("specs"))}</h4>
      <div class="theater-detail-list">
        ${theaterDetailRow(t("diameter"), formatMm(selected.specs?.diameterMm))}
        ${theaterDetailRow(t("weight"), formatGram(selected.specs?.weightG))}
        ${theaterDetailRow(t("thickness"), formatMm(selected.specs?.thicknessMm))}
        ${theaterDetailRow(t("shape"), localSpecText(selected.specs, "shape"))}
        ${theaterDetailRow(t("mintYear"), mintYearLabel(selected))}
        ${theaterDetailRow(t("sourceType"), specSourceLabel(selected.specs))}
      </div>
    </div>

    <div>
      <h4>${escapeHtml(t("issueData"))}</h4>
      <div class="theater-detail-list">
        ${theaterDetailRow(t("issuer"), issuerLabel(selected.issuer))}
        ${theaterDetailRow(t("dataNotes"), notesText(selected))}
      </div>
    </div>

    <div>
      <h4>${escapeHtml(t("sources"))}</h4>
      <div class="theater-source-links">${sourceLinks}</div>
    </div>

    ${selected.images ? theaterImageCredit(selected.images) : ""}
  `;
}

function theaterDetailRow(label, value) {
  return `
    <div class="theater-detail-row">
      <span>${escapeHtml(label)}</span>
      <p>${escapeHtml(value || t("missingValue"))}</p>
    </div>
  `;
}

function theaterImageCredit(images) {
  const safeUrl = safeExternalUrl(images.sourceUrl);
  const source = safeUrl
    ? `<a href="${escapeAttr(safeUrl)}" target="_blank" rel="noreferrer">${escapeHtml(images.sourceLabel)}</a>`
    : escapeHtml(images.sourceLabel || t("imageSource"));
  const type = images.sourceType ? ` · ${escapeHtml(imageSourceTypeLabel(images.sourceType))}` : "";
  return `<p class="theater-credit">${escapeHtml(t("imageSource"))}: ${source}${type}<br>${escapeHtml(t("license"))}: ${escapeHtml(images.license || t("missingValue"))}</p>`;
}

function renderFilmstrip(activeIndex) {
  els.filmstripPosition.textContent = `${activeIndex + 1} / ${lastFilteredRows.length}`;

  els.theaterFilmstrip.innerHTML = lastFilteredRows
    .map((row, idx) => {
      const isActive = idx === activeIndex;
      const isPinned = state.compareMode && state.compareBaseId === row.id;
      const thumb = row.images?.obverse || row.images?.reverse || row.images?.combined;
      const eager = Math.abs(idx - activeIndex) <= 3;
      return `
        <button
          class="film-item ${isActive ? "active" : ""} ${isPinned ? "is-pinned" : ""}"
          type="button"
          role="option"
          aria-selected="${isActive}"
          data-film-id="${escapeAttr(row.id)}"
          title="${escapeAttr(`${countryLabel(row)} · ${denominationText(row)}`)}"
        >
          <span class="film-thumb">
            ${thumb ? imageMarkup(thumb, "film-img", eager ? { eager: true } : { eager: false, fetchPriority: "low" }) : shortLabel(denominationText(row))}
          </span>
          <span class="film-label">${escapeHtml(denominationText(row))}</span>
        </button>
      `;
    })
    .join("");

  els.theaterFilmstrip.querySelectorAll("[data-film-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedId = btn.dataset.filmId;
      highlightActiveSelectionInMainView();
      renderTheater();
    });
  });

  const activeItem = els.theaterFilmstrip.querySelector(".film-item.active");
  if (activeItem && typeof activeItem.scrollIntoView === "function") {
    activeItem.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: reducedMotionMedia?.matches ? "auto" : "smooth"
    });
  }
}

function preloadNeighborImages(activeIndex) {
  const total = lastFilteredRows.length;
  if (total <= 1) return;
  for (let offset = -3; offset <= 3; offset += 1) {
    if (offset === 0) continue;
    const neighbor = lastFilteredRows[(activeIndex + offset + total) % total];
    if (!neighbor?.images) continue;
    [neighbor.images.obverse, neighbor.images.reverse].forEach((side) => {
      if (side?.url) {
        const pre = new Image();
        pre.decoding = "async";
        pre.src = side.url;
      }
    });
  }
}

/* ==================== Image & Formatting Helpers ==================== */
function imageMarkup(image, className, options = {}) {
  const opts = typeof options === "boolean" ? { eager: options } : options || {};
  const alt = localImageAlt(image);
  const loadingAttr = opts.eager ? "" : ' loading="lazy"';
  const priorityAttr =
    opts.fetchPriority === "high" && opts.eager
      ? ' fetchpriority="high"'
      : opts.fetchPriority === "low"
        ? ' fetchpriority="low"'
        : "";
  return `<img class="${escapeAttr(className)}" src="${escapeAttr(image.url)}" alt="${escapeAttr(alt)}" width="512" height="512"${loadingAttr}${priorityAttr} decoding="async" referrerpolicy="no-referrer">`;
}

function mintYearPill(row) {
  const year = row.specs?.mintYear;
  if (!year) return "";
  const className = year.present === false ? "pill warn" : "pill spec";
  return `<span class="${className}">${escapeHtml(mintYearShortLabel(row))}</span>`;
}

function formatCoinSize(row) {
  const specs = row.specs;
  if (!specs) return t("missingValue");
  const parts = [];
  if (specs.diameterMm) parts.push(`${t("diameter")} ${formatMm(specs.diameterMm)}`);
  if (specs.weightG) parts.push(`${formatGram(specs.weightG)}`);
  if (specs.thicknessMm) parts.push(`${t("thickness")} ${formatMm(specs.thicknessMm)}`);
  return parts.join(" / ") || t("missingValue");
}

function mintYearShortLabel(row) {
  const year = row.specs?.mintYear;
  if (!year) return t("mintYearUnknown");
  if (year.present === false) return t("mintYearAbsent");
  if (year.present === true) return t("mintYearPresent");
  return t("mintYearUnknown");
}

function mintYearLabel(row) {
  const year = row.specs?.mintYear;
  if (!year) return t("mintYearUnknown");
  const side = state.language === "en" ? year.sideEn : year.sideZh;
  const note = state.language === "en" ? year.noteEn : year.noteZh;
  const status = year.present === false ? t("mintYearAbsent") : year.present === true ? t("mintYearPresent") : t("mintYearUnknown");
  return [status, side, note].filter(Boolean).join(" · ");
}

function localSpecText(specs, key) {
  if (!specs) return "";
  return state.language === "en" ? specs[`${key}En`] || specs[`${key}Zh`] || "" : specs[`${key}Zh`] || specs[`${key}En`] || "";
}

function specSourceLabel(specs) {
  if (!specs?.sourceType) return t("missingValue");
  if (specs.sourceType === "official") return t("officialSpec");
  if (specs.sourceType === "secondary") return t("secondarySpec");
  if (specs.sourceType === "mixed") return t("mixedSpec");
  return specs.sourceType;
}

function imageSourceTypeLabel(type) {
  if (type === "official") return t("officialImage");
  if (type === "third-party") return t("thirdPartyImage");
  if (type === "public-domain") return t("publicDomainImage");
  if (type === "free-license") return t("freeLicenseImage");
  return type;
}

function formatMm(value) {
  return value ? `${formatNumber(value)} mm` : "";
}

function formatGram(value) {
  return value ? `${formatNumber(value)} g` : "";
}

function formatNumber(value) {
  return Number(value).toLocaleString(state.language === "en" ? "en" : "zh-Hant", {
    maximumFractionDigits: 3
  });
}

function switchView() {
  els.galleryView.classList.toggle("hidden", state.view !== "gallery");
  els.tableView.classList.toggle("hidden", state.view !== "table");
  els.scaleView.classList.toggle("hidden", state.view !== "scale");
  els.sourcesView.classList.toggle("hidden", state.view !== "sources");
}

function hasAnyImage(row) {
  return Boolean(row.images?.obverse?.url || row.images?.reverse?.url || row.images?.combined?.url);
}

function hasImagePair(row) {
  return Boolean(row.images?.obverse?.url && row.images?.reverse?.url);
}

function imageStatusLabel(row) {
  if (hasImagePair(row)) return t("frontBack");
  if (hasAnyImage(row)) return t("partialImage");
  return t("noImage");
}

function localImageAlt(image) {
  return state.language === "en" ? image.altEn || image.altZh || "" : image.altZh || image.altEn || "";
}

function countryLabel(item) {
  return state.language === "en" ? item.countryEn || item.countryZh : item.countryZh;
}

function regionLabel(region) {
  return state.language === "en" ? regionTranslations[region] || region : region;
}

function currencyLabel(item) {
  return state.language === "en" ? currencyTranslations[item.currency] || item.currency || item.code : item.currency;
}

function statusLabel(status) {
  return state.language === "en" ? statusTranslations[status] || status : status;
}

function materialLabel(coin) {
  return state.language === "en" ? materialTranslations[coin.material] || coin.material : coin.material;
}

function edgeLabel(coin) {
  return state.language === "en" ? edgeTranslations[coin.edge] || coin.edge : coin.edge;
}

function dateSystemLabel(value) {
  return state.language === "en" ? dateSystemTranslations[value] || value : value;
}

function issuerLabel(issuer) {
  return state.language === "en" ? issuerTranslations[issuer] || issuer : issuer;
}

function obverseText(row) {
  return state.language === "en" && coinEn[row.id]?.obverse ? coinEn[row.id].obverse : row.obverse;
}

function reverseText(row) {
  return state.language === "en" && coinEn[row.id]?.reverse ? coinEn[row.id].reverse : row.reverse;
}

function dateRangeText(row) {
  return state.language === "en" && coinEn[row.id]?.dateRange ? coinEn[row.id].dateRange : row.dateRangeOnCoin;
}

function notesText(row) {
  return state.language === "en" && notesEn[row.jurisdictionId] ? notesEn[row.jurisdictionId] : row.jurisdictionNotes;
}

function denominationText(row) {
  return state.language === "en" && coinEn[row.id]?.den ? coinEn[row.id].den : row.denomination;
}

function sourceStatusLabel(status) {
  if (status === "official") return t("officialSource");
  if (status === "secondary") return t("secondarySource");
  return status;
}

function activeCollator() {
  return state.language === "en" ? collatorEn : collatorZh;
}

function getTone(row) {
  const text = String(row.material || "").toLowerCase();
  if (text.includes("雙金屬") || text.includes("雙色包覆") || text.includes("bimetal")) {
    return "tone-bimetal";
  }
  if (
    text.includes("北歐金") ||
    text.includes("黃銅") ||
    text.includes("青銅") ||
    text.includes("黃金") ||
    text.includes("鍍金") ||
    text.includes("brass") ||
    text.includes("bronze") ||
    text.includes("gold")
  ) {
    return "tone-gold";
  }
  if (
    text.includes("白銅") ||
    text.includes("銅鎳") ||
    text.includes("銅鋅鎳") ||
    text.includes("cupronickel")
  ) {
    return "tone-silver";
  }
  if (
    text.includes("鍍銅") ||
    text.includes("純銅") ||
    text.includes("紅銅") ||
    text.includes("銅包") ||
    text.includes("銅鋅錫") ||
    text.includes("copper")
  ) {
    return "tone-copper";
  }
  if (
    text.includes("鎳") ||
    text.includes("鋼") ||
    text.includes("鋁") ||
    text.includes("不鏽鋼") ||
    text.includes("nickel") ||
    text.includes("steel") ||
    text.includes("aluminium") ||
    text.includes("aluminum") ||
    text.includes("silver")
  ) {
    return "tone-silver";
  }
  if (text.includes("銅")) {
    return "tone-copper";
  }
  return "tone-silver";
}

function shortLabel(value) {
  const normalized = String(value).replace(/\s+/g, " ");
  if (normalized.length <= 8) return escapeHtml(normalized);
  return escapeHtml(normalized.slice(0, 8));
}

function exportCsv(filteredRows) {
  const columns =
    state.language === "en"
      ? [
          ["countryEn", t("countryRegion")],
          ["region", t("region")],
          ["code", "Currency code"],
          ["currency", "Currency"],
          ["denomination", t("denomination")],
          ["status", "Status"],
          ["dateRangeOnCoin", t("coinDateRange")],
          ["dateSystem", t("dateSystem")],
          ["coinSize", t("coinSize")],
          ["mintYear", t("mintYear")],
          ["specSource", t("sourceType")],
          ["obverse", t("obverseDesign")],
          ["reverse", t("reverseDesign")],
          ["material", t("material")],
          ["edge", t("edge")],
          ["issuer", t("issuer")],
          ["sourceStatus", t("source")],
          ["imageSource", t("imageSource")]
        ]
      : [
          ["countryZh", "國家/地區"],
          ["countryEn", "Country"],
          ["region", t("region")],
          ["code", "幣別"],
          ["currency", "貨幣"],
          ["denomination", t("denomination")],
          ["status", "流通狀態"],
          ["dateRangeOnCoin", t("coinDateRange")],
          ["dateSystem", t("dateSystem")],
          ["coinSize", t("coinSize")],
          ["mintYear", t("mintYear")],
          ["specSource", t("sourceType")],
          ["obverse", t("obverseDesign")],
          ["reverse", t("reverseDesign")],
          ["material", t("material")],
          ["edge", t("edge")],
          ["issuer", t("issuer")],
          ["sourceStatus", t("source")],
          ["imageSource", t("imageSource")]
        ];
  const lines = [
    columns.map(([, label]) => csvCell(label)).join(","),
    ...filteredRows.map((row) => columns.map(([key]) => csvCell(csvValue(row, key))).join(","))
  ];
  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `coins-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvValue(row, key) {
  if (key === "region") return regionLabel(row.region);
  if (key === "currency") return currencyLabel(row);
  if (key === "status") return statusLabel(row.status);
  if (key === "issuer") return issuerLabel(row.issuer);
  if (key === "sourceStatus") return sourceStatusLabel(row.sourceStatus);
  if (key === "imageSource") return row.images?.sourceLabel || "";
  if (key === "coinSize") return formatCoinSize(row);
  if (key === "mintYear") return mintYearLabel(row);
  if (key === "specSource") return specSourceLabel(row.specs);
  if (key === "denomination") return denominationText(row);
  if (key === "obverse") return obverseText(row);
  if (key === "reverse") return reverseText(row);
  if (key === "material") return materialLabel(row);
  if (key === "edge") return edgeLabel(row);
  if (key === "dateRangeOnCoin") return dateRangeText(row);
  if (key === "dateSystem") return dateSystemLabel(row.dateSystem);
  return row[key];
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function safeExternalUrl(value) {
  if (!value) return null;
  try {
    const parsed = new URL(String(value));
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

init();

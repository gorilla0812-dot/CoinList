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

function validOption(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

const state = {
  search: "",
  region: "all",
  source: "all",
  sortBy: "country",
  country: "all",
  view: "cards",
  selectedId: null,
  language: validOption(readStorage("coinViewerLanguage"), ["zh", "en"], "zh"),
  theme: validOption(readStorage("coinViewerTheme"), ["light", "dark"], "light")
};

let lastFilteredRows = [];
let searchTimer = null;

const translations = {
  zh: {
    documentTitle: "現行流通硬幣檢視系統",
    appTitle: "現行流通硬幣檢視系統",
    reset: "重設",
    resetTitle: "清除所有篩選",
    exportTitle: "匯出目前篩選結果",
    search: "搜尋",
    searchPlaceholder: "國家、面值、圖樣、材質",
    region: "地區",
    source: "來源",
    sort: "排序",
    countries: "國家/地區",
    allCoins: "全部硬幣",
    cards: "卡片",
    table: "表格",
    sources: "來源",
    viewMode: "檢視模式",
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
    scale: "比例",
    scaleHint: "依硬幣實際直徑等比例排列（由小到大），可直接比較大小。",
    scaleNoData: "目前篩選結果沒有可用的直徑資料。",
    themeToggleTitle: "切換深色／淺色模式",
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
    searchPlaceholder: "Country, denomination, design, material",
    region: "Region",
    source: "Source",
    sort: "Sort",
    countries: "Countries / areas",
    allCoins: "All coins",
    cards: "Cards",
    table: "Table",
    sources: "Sources",
    viewMode: "View mode",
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
    scale: "Relative size",
    scaleHint: "Coins laid out to true relative diameter (small to large) for direct size comparison.",
    scaleNoData: "No diameter data is available for the current filter.",
    themeToggleTitle: "Toggle dark / light mode",
    records: (count) => `${count} records`,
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

const els = {
  metrics: document.getElementById("metrics"),
  searchBox: document.getElementById("searchBox"),
  regionFilter: document.getElementById("regionFilter"),
  sourceFilter: document.getElementById("sourceFilter"),
  sortBy: document.getElementById("sortBy"),
  countryList: document.getElementById("countryList"),
  countryCount: document.getElementById("countryCount"),
  resultTitle: document.getElementById("resultTitle"),
  resultSubtitle: document.getElementById("resultSubtitle"),
  cardsView: document.getElementById("cardsView"),
  tableView: document.getElementById("tableView"),
  scaleView: document.getElementById("scaleView"),
  sourcesView: document.getElementById("sourcesView"),
  detailPanel: document.getElementById("detailPanel"),
  resetFilters: document.getElementById("resetFilters"),
  exportCsv: document.getElementById("exportCsv"),
  themeToggle: document.getElementById("themeToggle"),
  langButtons: document.querySelectorAll("[data-lang]")
};

const collatorZh = new Intl.Collator("zh-Hant");
const collatorEn = new Intl.Collator("en");

function init() {
  applyTheme();
  applyLanguage();
  bindEvents();
  render();
}

function applyTheme() {
  if (state.theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (els.themeToggle) {
    els.themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
    els.themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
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
  renderFilters();
  renderMetrics();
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
  const currentRegion = state.region;
  const currentSource = state.source;
  const currentSort = state.sortBy;
  const collator = activeCollator();
  const regions = ["all", ...new Set(jurisdictions.map((item) => item.region))].sort((a, b) => {
    if (a === "all") return -1;
    if (b === "all") return 1;
    return collator.compare(regionLabel(a), regionLabel(b));
  });

  els.regionFilter.innerHTML = regions
    .map((region) => `<option value="${escapeAttr(region)}">${escapeHtml(region === "all" ? t("all") : regionLabel(region))}</option>`)
    .join("");
  els.sourceFilter.innerHTML = [
    ["all", t("all")],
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

  els.regionFilter.value = currentRegion;
  els.sourceFilter.value = currentSource;
  els.sortBy.value = currentSort;
}

function bindEvents() {
  els.searchBox.addEventListener("input", (event) => {
    const query = normalizeText(event.target.value);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = query;
      render();
    }, 150);
  });

  els.regionFilter.addEventListener("change", (event) => {
    state.region = event.target.value;
    state.country = "all";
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

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      state.view = button.dataset.view;
      document.querySelectorAll("[data-view]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderActiveView(lastFilteredRows);
      switchView();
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

  els.resetFilters.addEventListener("click", () => {
    clearTimeout(searchTimer);
    state.search = "";
    state.region = "all";
    state.source = "all";
    state.sortBy = "country";
    state.country = "all";
    state.selectedId = null;
    els.searchBox.value = "";
    applyLanguage();
    render();
  });

  els.exportCsv.addEventListener("click", () => exportCsv(getFilteredRows()));

  if (els.themeToggle) {
    els.themeToggle.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      writeStorage("coinViewerTheme", state.theme);
      applyTheme();
    });
  }
}

function resolveSelectedId(filteredRows) {
  if (!filteredRows.length) {
    state.selectedId = null;
    return;
  }
  if (!filteredRows.some((row) => row.id === state.selectedId)) {
    state.selectedId = filteredRows[0].id;
  }
}

function renderActiveView(filteredRows) {
  if (state.view === "cards") {
    renderCards(filteredRows);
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
  renderCountryList();
  renderResultHeader(filteredRows);
  renderActiveView(filteredRows);
  renderDetail(filteredRows);
  switchView();
}

function getFilteredRows() {
  const text = state.search;
  const collator = activeCollator();
  let output = rows.filter((row) => {
    if (state.region !== "all" && row.region !== state.region) return false;
    if (state.source !== "all" && row.sourceStatus !== state.source) return false;
    if (state.country !== "all" && row.jurisdictionId !== state.country) return false;
    if (!text) return true;
    return searchable(row).includes(text);
  });

  output = [...output].sort((a, b) => {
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

function renderCountryList() {
  const collator = activeCollator();
  const visibleJurisdictions = jurisdictions
    .filter((item) => state.region === "all" || item.region === state.region)
    .filter((item) => state.source === "all" || item.sourceStatus === state.source)
    .sort((a, b) => collator.compare(countryLabel(a), countryLabel(b)));

  els.countryCount.textContent = callT("visibleCount", visibleJurisdictions.length);
  const allActive = state.country === "all" ? "active" : "";
  const allCount = rows.filter((row) => {
    if (state.region !== "all" && row.region !== state.region) return false;
    if (state.source !== "all" && row.sourceStatus !== state.source) return false;
    return true;
  }).length;

  els.countryList.innerHTML = `
    <button class="country-button ${allActive}" type="button" data-country="all">
      <span>${escapeHtml(t("all"))}</span><small>${allCount}</small>
    </button>
    ${visibleJurisdictions
      .map((item) => {
        const count = item.coins.length;
        const active = state.country === item.id ? "active" : "";
        return `
          <button class="country-button ${active}" type="button" data-country="${escapeAttr(item.id)}">
            <span>${escapeHtml(countryLabel(item))}<br><small>${escapeHtml(item.code)} · ${escapeHtml(currencyLabel(item))}</small></span>
            <small>${count}</small>
          </button>
        `;
      })
      .join("")}
  `;

  els.countryList.querySelectorAll("[data-country]").forEach((button) => {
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
  const regions = state.region === "all" ? t("allRegions") : regionLabel(state.region);
  const source = state.source === "all" ? t("allSources") : sourceStatusLabel(state.source);
  els.resultSubtitle.textContent = `${regions} · ${source} · ${callT("records", filteredRows.length)}`;
}

function renderCards(filteredRows) {
  if (!filteredRows.length) {
    els.cardsView.innerHTML = `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
    return;
  }

  els.cardsView.innerHTML = filteredRows.map((row) => coinCard(row)).join("");

  els.cardsView.querySelectorAll("[data-id]").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedId = card.dataset.id;
      renderDetail(filteredRows);
      els.cardsView.querySelectorAll(".coin-card").forEach((item) => {
        item.classList.toggle("active", item.dataset.id === state.selectedId);
      });
    });
  });
}

function coinCard(row) {
  const tone = getTone(row);
  const active = state.selectedId === row.id ? "active" : "";
  const warning = row.sourceStatus === "secondary" ? `<span class="pill warn">${escapeHtml(t("secondarySource"))}</span>` : "";
  return `
    <button class="coin-card ${tone} ${active}" type="button" data-id="${escapeAttr(row.id)}">
      ${cardVisual(row)}
      <div class="coin-meta">
        <h3>${escapeHtml(denominationText(row))}</h3>
        <div class="country-line">${escapeHtml(countryLabel(row))} · ${escapeHtml(currencyLabel(row))}</div>
        <div class="pill-row">
          <span class="pill">${escapeHtml(dateRangeText(row))}</span>
          <span class="pill">${escapeHtml(statusLabel(row.status))}</span>
          ${sizePill(row)}
          ${mintYearPill(row)}
          ${warning}
        </div>
        <p class="motif">${escapeHtml(obverseText(row))} / ${escapeHtml(reverseText(row))}</p>
      </div>
    </button>
  `;
}

function cardVisual(row) {
  if (hasAnyImage(row)) {
    return `
      <div class="coin-visual">
        <div class="coin-photos">
          ${smallImage(row.images.obverse, t("obverse"))}
          ${smallImage(row.images.reverse || row.images.combined, row.images.reverse ? t("reverse") : t("imageStatus"))}
        </div>
      </div>
    `;
  }
  return `
    <div class="coin-visual">
      <div class="coin-face">${shortLabel(denominationText(row))}</div>
      <div class="coin-face reverse">${shortLabel(row.code)}</div>
    </div>
  `;
}

function smallImage(image, label) {
  if (!image?.url) return "";
  return `
    <div class="coin-photo">
      ${imageMarkup(image, "coin-image-small")}
      <small>${escapeHtml(label)}</small>
    </div>
  `;
}

function renderTable(filteredRows) {
  if (!filteredRows.length) {
    els.tableView.innerHTML = `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
    return;
  }

  els.tableView.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>${escapeHtml(t("countryRegion"))}</th>
          <th>${escapeHtml(t("denomination"))}</th>
          <th>${escapeHtml(t("imageStatus"))}</th>
          <th>${escapeHtml(t("coinSize"))}</th>
          <th>${escapeHtml(t("mintYear"))}</th>
          <th>${escapeHtml(t("dateRange"))}</th>
          <th>${escapeHtml(t("obverseDesign"))}</th>
          <th>${escapeHtml(t("reverseDesign"))}</th>
          <th>${escapeHtml(t("materialEdge"))}</th>
          <th>${escapeHtml(t("source"))}</th>
        </tr>
      </thead>
      <tbody>
        ${filteredRows.map((row) => tableRow(row)).join("")}
      </tbody>
    </table>
  `;

  els.tableView.querySelectorAll("tbody tr[data-id]").forEach((row) => {
    const selectRow = () => {
      state.selectedId = row.dataset.id;
      renderDetail(filteredRows);
      els.tableView.querySelectorAll("tbody tr[data-id]").forEach((item) => {
        const active = item.dataset.id === state.selectedId;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
    };
    row.addEventListener("click", selectRow);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectRow();
      }
    });
  });
}

function tableRow(row) {
  const active = state.selectedId === row.id;
  return `
    <tr class="${active ? "active" : ""}" tabindex="0" aria-selected="${active ? "true" : "false"}" data-id="${escapeAttr(row.id)}">
      <td>${escapeHtml(countryLabel(row))}<br><small>${escapeHtml(row.code)} · ${escapeHtml(regionLabel(row.region))}</small></td>
      <td><strong>${escapeHtml(denominationText(row))}</strong><br><small>${escapeHtml(statusLabel(row.status))}</small></td>
      <td>${escapeHtml(imageStatusLabel(row))}</td>
      <td>${escapeHtml(formatCoinSize(row))}</td>
      <td>${escapeHtml(mintYearLabel(row))}</td>
      <td>${escapeHtml(dateRangeText(row))}<br><small>${escapeHtml(dateSystemLabel(row.dateSystem))}</small></td>
      <td>${escapeHtml(obverseText(row))}</td>
      <td>${escapeHtml(reverseText(row))}</td>
      <td>${escapeHtml(materialLabel(row))}<br><small>${escapeHtml(edgeLabel(row))}</small></td>
      <td>${escapeHtml(sourceStatusLabel(row.sourceStatus))}</td>
    </tr>
  `;
}

const SCALE_PX_PER_MM = 4;

function renderScale(filteredRows) {
  const scaled = filteredRows.filter((row) => row.specs?.diameterMm);
  if (!scaled.length) {
    els.scaleView.innerHTML = `<div class="empty-state">${escapeHtml(t("scaleNoData"))}</div>`;
    return;
  }
  const ordered = [...scaled].sort((a, b) => a.specs.diameterMm - b.specs.diameterMm);
  els.scaleView.innerHTML = `
    <p class="scale-hint">${escapeHtml(t("scaleHint"))}</p>
    <div class="scale-strip">
      ${ordered.map((row) => scaleCoin(row)).join("")}
    </div>
  `;

  els.scaleView.querySelectorAll("[data-id]").forEach((node) => {
    node.addEventListener("click", () => {
      state.selectedId = node.dataset.id;
      renderDetail(filteredRows);
      els.scaleView.querySelectorAll(".scale-coin").forEach((item) => {
        item.classList.toggle("active", item.dataset.id === state.selectedId);
      });
    });
  });
}

function scaleCoin(row) {
  const tone = getTone(row);
  const active = state.selectedId === row.id ? "active" : "";
  const px = Math.round(row.specs.diameterMm * SCALE_PX_PER_MM);
  const title = `${countryLabel(row)} ${denominationText(row)}`;
  return `
    <button class="scale-coin ${tone} ${active}" type="button" data-id="${escapeAttr(row.id)}" title="${escapeAttr(title)}">
      <span class="scale-disc" style="width:${px}px;height:${px}px;">${shortLabel(denominationText(row))}</span>
      <span class="scale-caption">${escapeHtml(denominationText(row))}<br><small>${escapeHtml(formatMm(row.specs.diameterMm))}</small></span>
    </button>
  `;
}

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

function renderDetail(filteredRows) {
  const selected = filteredRows.find((row) => row.id === state.selectedId) || filteredRows[0];
  if (!selected) {
    els.detailPanel.innerHTML = `<div class="detail-empty">${escapeHtml(t("noCoin"))}</div>`;
    return;
  }
  state.selectedId = selected.id;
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

  els.detailPanel.innerHTML = `
    ${detailImages(selected)}
    <h2>${escapeHtml(denominationText(selected))}</h2>
    <p class="country-line">${escapeHtml(countryLabel(selected))} · ${escapeHtml(currencyLabel(selected))} · ${escapeHtml(selected.code)}</p>
    <div class="pill-row">
      <span class="pill">${escapeHtml(statusLabel(selected.status))}</span>
      <span class="pill">${escapeHtml(sourceStatusLabel(selected.sourceStatus))}</span>
      <span class="pill">${escapeHtml(imageStatusLabel(selected))}</span>
      ${sizePill(selected)}
      ${mintYearPill(selected)}
    </div>
    <h3>${escapeHtml(t("patternAndDate"))}</h3>
    <div class="detail-list">
      ${detailRow(t("coinDateRange"), dateRangeText(selected))}
      ${detailRow(t("dateSystem"), dateSystemLabel(selected.dateSystem))}
      ${detailRow(t("obverse"), obverseText(selected))}
      ${detailRow(t("reverse"), reverseText(selected))}
      ${detailRow(t("material"), materialLabel(selected))}
      ${detailRow(t("edge"), edgeLabel(selected))}
    </div>
    <h3>${escapeHtml(t("specs"))}</h3>
    <div class="detail-list">
      ${detailRow(t("diameter"), formatMm(selected.specs?.diameterMm))}
      ${detailRow(t("weight"), formatGram(selected.specs?.weightG))}
      ${detailRow(t("thickness"), formatMm(selected.specs?.thicknessMm))}
      ${detailRow(t("shape"), localSpecText(selected.specs, "shape"))}
      ${detailRow(t("mintYear"), mintYearLabel(selected))}
      ${detailRow(t("sourceType"), specSourceLabel(selected.specs))}
    </div>
    <h3>${escapeHtml(t("issueData"))}</h3>
    <div class="detail-list">
      ${detailRow(t("issuer"), issuerLabel(selected.issuer))}
      ${detailRow(t("dataNotes"), notesText(selected))}
    </div>
    <h3>${escapeHtml(t("sources"))}</h3>
    <div class="source-links">${sourceLinks}</div>
  `;
}

function detailImages(row) {
  if (!hasAnyImage(row)) {
    return `<div class="image-missing">${escapeHtml(t("missingImage"))}</div>`;
  }
  if (row.images.combined && !row.images.obverse && !row.images.reverse) {
    return `
      <div class="detail-images">
        ${detailImageCard(t("imageStatus"), row.images.combined)}
      </div>
      ${imageCredit(row.images)}
    `;
  }
  return `
    <div class="detail-images">
      ${detailImageCard(t("obverse"), row.images.obverse)}
      ${detailImageCard(t("reverse"), row.images.reverse)}
    </div>
    ${imageCredit(row.images)}
  `;
}

function detailImageCard(label, image) {
  if (!image?.url) {
    return `
      <div class="detail-image-card">
        <div class="image-missing">${escapeHtml(t("imagePending"))}</div>
        <strong>${escapeHtml(label)}</strong>
      </div>
    `;
  }
  return `
    <div class="detail-image-card">
      ${imageMarkup(image, "coin-image-large")}
      <strong>${escapeHtml(label)}</strong>
      <small>${escapeHtml(localImageAlt(image))}</small>
    </div>
  `;
}

function imageMarkup(image, className) {
  const alt = localImageAlt(image);
  if (image.crop) {
    return `<span class="coin-image-crop ${escapeAttr(className)}" role="img" aria-label="${escapeAttr(alt)}" style="${cropStyle(image)}"></span>`;
  }
  return `<img class="${escapeAttr(className)}" src="${escapeAttr(image.url)}" alt="${escapeAttr(alt)}" loading="lazy" referrerpolicy="no-referrer">`;
}

function cropStyle(image) {
  const { crop } = image;
  const sourceWidth = Number(crop.sourceWidth) || 1;
  const sourceHeight = Number(crop.sourceHeight) || 1;
  const cropWidth = Number(crop.width) || sourceWidth;
  const cropHeight = Number(crop.height) || sourceHeight;
  const x = Number(crop.x) || 0;
  const y = Number(crop.y) || 0;
  const positionX = cropWidth >= sourceWidth ? 50 : (x / (sourceWidth - cropWidth)) * 100;
  const positionY = cropHeight >= sourceHeight ? 50 : (y / (sourceHeight - cropHeight)) * 100;
  return [
    `background-image: url('${cssUrl(image.url)}')`,
    `background-size: ${(sourceWidth / cropWidth) * 100}% ${(sourceHeight / cropHeight) * 100}%`,
    `background-position: ${positionX}% ${positionY}%`
  ].join(";");
}

function imageCredit(images) {
  const safeUrl = safeExternalUrl(images.sourceUrl);
  const source = safeUrl
    ? `<a href="${escapeAttr(safeUrl)}" target="_blank" rel="noreferrer">${escapeHtml(images.sourceLabel)}</a>`
    : escapeHtml(images.sourceLabel || t("imageSource"));
  const type = images.sourceType ? `<br>${escapeHtml(t("sourceType"))}: ${escapeHtml(imageSourceTypeLabel(images.sourceType))}` : "";
  return `<p class="image-credit">${escapeHtml(t("imageSource"))}: ${source}${type}<br>${escapeHtml(t("license"))}: ${escapeHtml(images.license || t("missingValue"))}</p>`;
}

function detailRow(label, value) {
  return `
    <div class="detail-row">
      <span>${escapeHtml(label)}</span>
      <p>${escapeHtml(value || t("missingValue"))}</p>
    </div>
  `;
}

function sizePill(row) {
  if (!row.specs?.diameterMm) return "";
  return `<span class="pill spec">${escapeHtml(formatCoinSize(row))}</span>`;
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
  els.cardsView.classList.toggle("hidden", state.view !== "cards");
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

function cssUrl(value) {
  return String(value ?? "")
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'")
    .replaceAll(")", "\\)")
    .replaceAll("\r", "")
    .replaceAll("\n", "");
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

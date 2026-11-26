window.COIN_SPECS = (() => {
  const official = "official";
  const secondary = "secondary";
  const mixed = "mixed";

  const mintYear = {
    gregorianObverse: yes("正面", "obverse", "有，採西元年份。", "Yes, shown as a Gregorian year."),
    gregorianReverse: yes("反面", "reverse", "有，採西元年份。", "Yes, shown as a Gregorian year."),
    roc: yes("正面", "obverse", "有，採民國紀年；部分新版另有隱藏西元年份。", "Yes, shown using the ROC year system; some newer designs also include a latent Gregorian year."),
    japaneseEra: yes("幣面", "coin face", "有，採日本年號。", "Yes, shown using the Japanese era year."),
    thaiBuddhist: yes("幣面", "coin face", "有，採泰國佛曆年份。", "Yes, shown using the Thai Buddhist Era year."),
    euroNational: yes("各國面", "national side", "有，年份在各國面；通用面本身通常不顯示年份。", "Yes, on the national side; the common side normally does not show the year."),
    edge: yes("邊緣", "edge", "有，年份在幣邊刻字。", "Yes, shown in the edge inscription."),
    solarHijri: yes("幣面", "coin face", "有，採伊朗太陽曆年份。", "Yes, shown using the Solar Hijri (Iranian) calendar year.")
  };

  return {
    ...group(
      { sourceType: official, sourceIds: ["cbc-museum", "cbc-ntd"], mintYear: mintYear.roc },
      [
        ["twd-0-5", 18, 3, null, "圓形", "Round"],
        ["twd-1", 20, 3.8, null, "圓形", "Round"],
        ["twd-5", 22, 4.4, null, "圓形", "Round"],
        ["twd-10-chiang", 26, 7.5, null, "圓形", "Round"],
        ["twd-10-sun", 26, 7.5, null, "圓形", "Round"],
        ["twd-20", 26.85, 8.5, null, "圓形雙金屬", "Round bimetallic"],
        ["twd-50", 28, 10, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["japan-mint-circulating"], mintYear: mintYear.japaneseEra },
      [
        ["jpy-1", 20, 1, null, "圓形", "Round"],
        ["jpy-5", 22, 3.75, null, "圓形中孔", "Round with center hole"],
        ["jpy-10", 23.5, 4.5, null, "圓形", "Round"],
        ["jpy-50", 21, 4, null, "圓形中孔", "Round with center hole"],
        ["jpy-100", 22.6, 4.8, null, "圓形", "Round"],
        ["jpy-500", 26.5, 7.1, null, "圓形雙色三層", "Round bicolor clad"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["bok-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["krw-1", 17.2, 0.729, null, "圓形", "Round"],
        ["krw-5", 20.4, 2.95, null, "圓形", "Round"],
        ["krw-10", 18, 1.22, null, "圓形", "Round"],
        ["krw-50", 21.6, 4.16, null, "圓形", "Round"],
        ["krw-100", 24, 5.42, null, "圓形", "Round"],
        ["krw-500", 26.5, 7.7, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: mixed, sourceIds: ["mas-coins"], mintYear: yes("正面", "obverse", "有，年份在新加坡國徽下方。", "Yes, below the Singapore coat of arms.") },
      [
        ["sgd-0-05", 16.75, 1.7, 1.22, "圓形", "Round"],
        ["sgd-0-10", 18.5, 2.36, 1.38, "圓形", "Round"],
        ["sgd-0-20", 21, 3.85, 1.72, "圓形", "Round"],
        ["sgd-0-50", 23, 6.56, 2.45, "圓形", "Round"],
        ["sgd-1", 24.65, 7.62, 2.5, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["hkma-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["hkd-0-10", 17.5, 1.85, null, "圓形", "Round"],
        ["hkd-0-20", 19, 2.6, null, "扇形", "Scalloped"],
        ["hkd-0-50", 22.5, 4.86, null, "圓形", "Round"],
        ["hkd-1", 25.5, 7.1, null, "圓形", "Round"],
        ["hkd-2", 28, 8.41, null, "扇形", "Scalloped"],
        ["hkd-5", 27, 13.5, null, "圓形", "Round"],
        ["hkd-10", 24, 11, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["bnm-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["myr-0-05", 17.78, 1.72, null, "圓形", "Round"],
        ["myr-0-10", 18.8, 2.98, null, "圓形", "Round"],
        ["myr-0-20", 20.6, 4.18, null, "圓形", "Round"],
        ["myr-0-50", 22.65, 5.66, null, "九凹口西班牙花形", "Nine-indentation Spanish flower"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["bsp-ngc"], mintYear: mintYear.gregorianObverse },
      [
        ["php-0-01", 15, 1.9, null, "圓形", "Round"],
        ["php-0-05", 16, 2.2, null, "圓形", "Round"],
        ["php-0-25", 20, 3.6, null, "圓形", "Round"],
        ["php-1", 23, 6, null, "圓形", "Round"],
        ["php-5", 25, 7.4, null, "九邊形", "Nonagonal"],
        ["php-10", 27, 8, null, "圓形", "Round"],
        ["php-20", 30, 11.5, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["bank-indonesia-currency"], mintYear: mintYear.gregorianObverse },
      [
        ["idr-100", 23, 1.79, null, "圓形", "Round"],
        ["idr-200", 25, 2.38, null, "圓形", "Round"],
        ["idr-500", 27.2, 3.1, null, "圓形", "Round"],
        ["idr-1000", 24.15, 4.5, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["thai-baht-secondary"], mintYear: mintYear.thaiBuddhist },
      [
        ["thb-0-25", 16, 1.9, null, "圓形", "Round"],
        ["thb-0-50", 18, 2.4, null, "圓形", "Round"],
        ["thb-1", 20, 3, null, "圓形", "Round"],
        ["thb-2", 21.75, 4, null, "圓形", "Round"],
        ["thb-5", 24, 6, null, "圓形", "Round"],
        ["thb-10", 26, 8.5, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["us-mint-circulating"], mintYear: mintYear.gregorianObverse },
      [
        ["usd-0-01", 19.05, 2.5, 1.52, "圓形", "Round"],
        ["usd-0-05", 21.21, 5, 1.95, "圓形", "Round"],
        ["usd-0-10", 17.91, 2.268, 1.35, "圓形", "Round"],
        ["usd-0-25", 24.26, 5.67, 1.75, "圓形", "Round"],
        ["usd-0-50", 30.61, 11.34, 2.15, "圓形", "Round"],
        ["usd-1", 26.49, 8.1, 2, "圓形", "Round", { mintYear: mintYear.edge }]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["rcm-circulation"], mintYear: mintYear.gregorianObverse },
      [
        ["cad-0-05", 21.2, 3.95, null, "圓形", "Round"],
        ["cad-0-10", 18.03, 1.75, null, "圓形", "Round"],
        ["cad-0-25", 23.88, 4.4, null, "圓形", "Round"],
        ["cad-0-50", 27.13, 6.9, null, "圓形", "Round"],
        ["cad-1", 26.5, 6.27, null, "十一邊形", "11-sided"],
        ["cad-2", 28, 6.92, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["royal-mint-designs", "royal-mint-2023"], mintYear: mintYear.gregorianObverse },
      [
        ["gbp-0-01", 20.3, 3.56, null, "圓形", "Round"],
        ["gbp-0-02", 25.9, 7.12, null, "圓形", "Round"],
        ["gbp-0-05", 18, 3.25, null, "圓形", "Round"],
        ["gbp-0-10", 24.5, 6.5, null, "圓形", "Round"],
        ["gbp-0-20", 21.4, 5, null, "七邊形", "Heptagonal"],
        ["gbp-0-50", 27.3, 8, null, "七邊形", "Heptagonal"],
        ["gbp-1", 23.43, 8.75, null, "十二邊形雙金屬", "12-sided bimetallic"],
        ["gbp-2", 28.4, 12, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["ecb-coins", "ecb-common"], mintYear: mintYear.euroNational },
      euroRows("eur-common")
    ),
    ...group(
      { sourceType: official, sourceIds: ["central-bank-ireland-euro", "ecb-coins"], mintYear: mintYear.gregorianObverse },
      euroRows("ie-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("de-eur")
    ),
    ...group(
      { sourceType: official, sourceIds: ["ram-circulating"], mintYear: mintYear.gregorianObverse },
      [
        ["aud-0-05", 19.41, 2.83, null, "圓形", "Round"],
        ["aud-0-10", 23.6, 5.65, null, "圓形", "Round"],
        ["aud-0-20", 28.52, 11.3, null, "圓形", "Round"],
        ["aud-0-50", 31.65, 15.55, null, "十二邊形", "Dodecagonal"],
        ["aud-1", 25, 9, null, "圓形", "Round"],
        ["aud-2", 20.5, 6.6, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: mixed, sourceIds: ["rbi-coins", "rbi-all-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["inr-0-50", 19, 2.9, 1.5, "圓形", "Round"],
        ["inr-1", 20, 3.09, null, "圓形", "Round"],
        ["inr-2", 23, 4.07, null, "圓形", "Round"],
        ["inr-5", 25, 6.74, null, "圓形", "Round"],
        ["inr-10", 27, 7.74, null, "圓形雙金屬", "Round bimetallic"],
        ["inr-20", 27, 8.54, null, "十二邊形雙金屬", "Dodecagonal bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["snb-coins", "swissmint-sets"], mintYear: mintYear.gregorianReverse },
      [
        ["chf-0-05", 17.15, 1.8, null, "圓形", "Round"],
        ["chf-0-10", 19.15, 3, null, "圓形", "Round"],
        ["chf-0-20", 21.05, 4, null, "圓形", "Round"],
        ["chf-0-50", 18.2, 2.2, null, "圓形", "Round"],
        ["chf-1", 23.2, 4.4, null, "圓形", "Round"],
        ["chf-2", 27.4, 8.8, null, "圓形", "Round"],
        ["chf-5", 31.45, 13.2, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["banxico"], mintYear: mintYear.gregorianReverse },
      [
        ["mxn-0-50", 17, 3.103, null, "圓形", "Round"],
        ["mxn-1", 21, 3.95, null, "圓形雙金屬", "Round bimetallic"],
        ["mxn-2", 23, 5.19, null, "圓形雙金屬", "Round bimetallic"],
        ["mxn-5", 25.5, 7.07, null, "圓形雙金屬", "Round bimetallic"],
        ["mxn-10", 28, 10.329, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["bcb-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["brl-0-05", 22, 4.1, 1.65, "圓形", "Round"],
        ["brl-0-10", 20, 4.8, 2.23, "圓形", "Round"],
        ["brl-0-25", 25, 7.55, 2.25, "圓形", "Round"],
        ["brl-0-50", 23, 7.81, 2.85, "圓形", "Round"],
        ["brl-1", 27, 7, 1.95, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: official, sourceIds: ["eccb-coins"], mintYear: mintYear.gregorianReverse },
      [
        ["xcd-0-05", 23.11, 1.74, null, "八角波浪形", "8-notched scalloped"],
        ["xcd-0-10", 18.06, 2.59, null, "圓形", "Round"],
        ["xcd-0-25", 23.98, 6.48, 2, "圓形", "Round"],
        ["xcd-1", 26.5, 7.98, null, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      [
        ["vef-0-01", 15, 1.36, 1.2, "圓形", "Round"],
        ["vef-0-05", 17, 2.03, 1.4, "圓形", "Round"],
        ["vef-0-10", 18, 2.62, 1.6, "圓形", "Round"],
        ["vef-0-12-5", 23, 3.93, 1.43, "圓形", "Round"],
        ["vef-0-25", 20, 3.86, 1.83, "圓形", "Round"],
        ["vef-0-50", 22, 4.3, 1.8, "圓形", "Round"],
        ["vef-1", 24, 8.04, 2.54, "圓形雙金屬", "Round bimetallic"],
        ["ves-0-50", 22, 4.3, 1.8, "圓形", "Round"],
        ["ves-1", 24, 8.08, null, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("gr-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("it-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("pt-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("nl-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("es-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      [
        ["sek-1", 19.5, 3.6, 1.8, "圓形", "Round"],
        ["sek-2", 22.5, 4.8, 1.8, "圓形", "Round"],
        ["sek-5", 23.75, 6.1, 2, "圓形", "Round"],
        ["sek-10", 20.5, 6.6, 2.9, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      [
        ["huf-5", 21.2, 4.2, 1.6, "圓形", "Round"],
        ["huf-10", 24.8, 6.1, 1.3, "圓形", "Round"],
        ["huf-20", 26.3, 6.9, 1.9, "圓形", "Round"],
        ["huf-50", 27.4, 7.6, 1.7, "圓形", "Round"],
        ["huf-100", 23.8, 8, 2.2, "圓形雙金屬", "Round bimetallic"],
        ["huf-200", 28.3, 9, 2, "圓形雙金屬", "Round bimetallic"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianObverse },
      euroRows("fr-eur")
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.solarHijri },
      [
        ["irr-250", 18.8, 2.8, null, "圓形", "Round"],
        ["irr-500", 21, 3.9, 1.66, "圓形", "Round"],
        ["irr-1000", 23.7, 5.8, 1.9, "圓形", "Round"]
      ]
    ),
    ...group(
      { sourceType: secondary, sourceIds: ["numista"], mintYear: mintYear.gregorianReverse },
      [
        ["try-0-01", 16.5, 2.2, 1.3, "圓形", "Round"],
        ["try-0-05", 17.5, 2.9, 1.65, "圓形", "Round"],
        ["try-0-10", 18.5, 3.15, 1.55, "圓形", "Round"],
        ["try-0-25", 20.5, 4, 1.5, "圓形", "Round"],
        ["try-0-50", 23.85, 6.8, 2, "圓形雙金屬", "Round bimetallic"],
        ["try-1", 26.15, 8.2, 2, "圓形雙金屬", "Round bimetallic"]
      ]
    )
  };

  function euroRows(prefix) {
    return [
      [`${prefix}-0-01`, 16.25, 2.3, 1.67, "圓形", "Round"],
      [`${prefix}-0-02`, 18.75, 3.06, 1.67, "圓形", "Round"],
      [`${prefix}-0-05`, 21.25, 3.92, 1.67, "圓形", "Round"],
      [`${prefix}-0-10`, 19.75, 4.1, 1.93, "圓形", "Round"],
      [`${prefix}-0-20`, 22.25, 5.74, 2.14, "西班牙花形", "Spanish flower"],
      [`${prefix}-0-50`, 24.25, 7.8, 2.38, "圓形", "Round"],
      [`${prefix}-1`, 23.25, 7.5, 2.33, "圓形雙金屬", "Round bimetallic"],
      [`${prefix}-2`, 25.75, 8.5, 2.2, "圓形雙金屬", "Round bimetallic"]
    ];
  }

  function group(defaults, rows) {
    return Object.fromEntries(
      rows.map(([id, diameterMm, weightG, thicknessMm, shapeZh, shapeEn, override = {}]) => [
        id,
        {
          diameterMm,
          weightG,
          thicknessMm,
          shapeZh,
          shapeEn,
          sourceType: defaults.sourceType,
          sourceIds: defaults.sourceIds,
          mintYear: defaults.mintYear,
          ...override
        }
      ])
    );
  }

  function yes(sideZh, sideEn, noteZh, noteEn) {
    return { present: true, sideZh, sideEn, noteZh, noteEn };
  }
})();

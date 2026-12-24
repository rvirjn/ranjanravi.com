// Copyright © 2018-2026 Raviramamangalam Group Pvt Ltd. All rights reserved.

const C = typeof SAPTARISHI_CONSTANTS !== "undefined" ? SAPTARISHI_CONSTANTS : null;
const CU = window.SaptarishiCommonUtils || null;

function chartText(value) {
  const I18N = window.SaptarishiI18n;
  if (!I18N || typeof I18N.chartText !== "function") return value == null ? "" : String(value);
  return I18N.chartText(value);
}

const PANEL_PLANET_HI = {
  sun: "सूर्य",
  moon: "चंद्र",
  mars: "मंगल",
  mercury: "बुध",
  jupiter: "गुरु",
  venus: "शुक्र",
  saturn: "शनि",
  rahu: "राहु",
  ketu: "केतु",
  lagna: "लग्न"
};

const ORD_HI = {
  "1": "प्रथम",
  "2": "द्वितीय",
  "3": "तृतीय",
  "4": "चतुर्थ",
  "5": "पंचम",
  "6": "षष्ठ",
  "7": "सप्तम",
  "8": "अष्टम",
  "9": "नवम",
  "10": "दशम",
  "11": "एकादश",
  "12": "द्वादश"
};

function ordHi(token) {
  const raw = String(token || "").trim().toLowerCase().replace(/(?:st|nd|rd|th)$/, "");
  return ORD_HI[raw] || "";
}

function panelBodyHi(name) {
  const key = String(name || "").trim().toLowerCase();
  if (key === "benefic" || key === "benefics") return "शुभ ग्रह";
  if (key === "malefic" || key === "malefics") return "पाप ग्रह";
  if (key === "planet" || key === "planets") return "ग्रह";
  return panelPlanetHi(name);
}

const PANEL_BAND_HI = {
  "very strong": "अति प्रबल",
  good: "अच्छा",
  normal: "सामान्य",
  average: "मध्यम",
  weak: "दुर्बल"
};

function panelPlanetHi(name) {
  return PANEL_PLANET_HI[String(name || "").trim().toLowerCase()] || "";
}

function panelPlanetListHi(text) {
  const parts = String(text || "")
    .split(/\s*(?:,| and )\s*/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  const hi = parts.map(panelPlanetHi);
  if (hi.some((part) => !part)) return "";
  return hi.join(", ");
}

const PANEL_DIGNITY_HI = {
  exalted: "उच्च राशि",
  mooltrikona: "मूलत्रिकोण",
  own: "अपनी राशि",
  own_rashi: "अपनी राशि",
  friend: "मित्र राशि",
  friend_rashi: "मित्र राशि",
  great_friend: "परम मित्र राशि",
  great_friend_rashi: "परम मित्र राशि",
  enemy: "शत्रु राशि",
  enemy_rashi: "शत्रु राशि",
  great_enemy: "परम शत्रु राशि",
  great_enemy_rashi: "परम शत्रु राशि",
  debilitated: "नीच राशि",
  neutral: "सम राशि",
  neutral_rashi: "सम राशि",
  neecha_bhanga: "नीच भंग",
  "neecha bhanga": "नीच भंग",
  strong_neecha_bhanga: "प्रबल नीच भंग",
  "strong neecha bhanga": "प्रबल नीच भंग"
};

const PANEL_SIGN_HI = {
  aries: "मेष",
  taurus: "वृषभ",
  gemini: "मिथुन",
  cancer: "कर्क",
  leo: "सिंह",
  virgo: "कन्या",
  libra: "तुला",
  scorpio: "वृश्चिक",
  sagittarius: "धनु",
  capricorn: "मकर",
  aquarius: "कुंभ",
  pisces: "मीन"
};

function panelSignPlaceHi(text) {
  const match = String(text || "").trim().match(/^(.+?) in ([A-Za-z]+)$/i);
  if (!match) return "";
  const name = panelBodyHi(match[1]);
  const sign = PANEL_SIGN_HI[match[2].toLowerCase()];
  return name && sign ? `${name} ${sign} में` : "";
}

function panelDignityHi(text) {
  const parts = String(text || "")
    .split(/\s*,\s*/)
    .map((part) => part.trim().toLowerCase().replace(/[._]+$/g, ""))
    .filter(Boolean);
  if (!parts.length) return "";
  const hi = parts.map((part) => PANEL_DIGNITY_HI[part] || "");
  return hi.filter(Boolean).join(" और ");
}

/** Pitru Dosha detail sentences (BPHS 83.20-30), as the backend writes them. */
const PANEL_PITRU_HI = new Map([
  ["Debilitated Sun in a Saturn navamsa sits in the 5th, hemmed in by malefics", "शनि के नवांश में नीच सूर्य पंचम भाव में है, पाप ग्रहों से घिरा हुआ"],
  ["Sun as lord of the 5th sits in a trikona with a malefic, hemmed in and aspected by malefics", "पंचमेश सूर्य किसी पाप ग्रह के साथ त्रिकोण में है, पाप ग्रहों से घिरा और उनकी दृष्टि में"],
  ["Jupiter is in Leo, the lord of the 5th is with the Sun, and malefics occupy the lagna and the 5th", "गुरु सिंह राशि में है, पंचमेश सूर्य के साथ है, और लग्न तथा पंचम में पाप ग्रह हैं"],
  ["A weak lagna lord sits in the 5th, the lord of the 5th is combust, and malefics occupy the lagna and the 5th", "दुर्बल लग्नेश पंचम में है, पंचमेश अस्त है, और लग्न तथा पंचम में पाप ग्रह हैं"],
  ["The lords of the 5th and 10th exchange houses, and malefics occupy the lagna and the 5th", "पंचमेश और दशमेश का परस्पर भाव-परिवर्तन है, और लग्न तथा पंचम में पाप ग्रह हैं"],
  ["Mars as lord of the 10th is with the lord of the 5th, and malefics occupy the lagna, the 5th and the 10th", "दशमेश मंगल पंचमेश के साथ है, और लग्न, पंचम तथा दशम में पाप ग्रह हैं"],
  ["The lord of the 10th is in the 6th, 8th or 12th, Jupiter is in a malefic sign, and the lords of the lagna and the 5th are with malefics", "दशमेश षष्ठ, अष्टम या द्वादश में है, गुरु पाप ग्रह की राशि में है, और लग्नेश तथा पंचमेश पाप ग्रहों के साथ हैं"],
  ["Sun is in the lagna, Mars and Saturn in the 5th, Rahu in the 8th and Jupiter in the 12th", "सूर्य लग्न में, मंगल और शनि पंचम में, राहु अष्टम में और गुरु द्वादश में है"],
  ["Sun is in the 8th, Saturn in the 5th, the lord of the 5th is with Rahu, and a malefic occupies the lagna", "सूर्य अष्टम में, शनि पंचम में, पंचमेश राहु के साथ है, और लग्न में पाप ग्रह है"],
  ["The lord of the 12th is in the lagna, the lord of the 8th in the 5th and the lord of the 10th in the 8th", "द्वादशेश लग्न में, अष्टमेश पंचम में और दशमेश अष्टम में है"],
  ["The lord of the 6th is in the 5th, the lord of the 10th in the 6th, and Jupiter is with Rahu", "षष्ठेश पंचम में, दशमेश षष्ठ में है, और गुरु राहु के साथ है"],
  ["None of the eleven curse-of-father combinations of BPHS 83 is in this chart", "इस कुंडली में बृहत् पाराशर होरा शास्त्र अध्याय 83 के ग्यारह पितृ-शाप योगों में से कोई नहीं है"]
]);

const PANEL_MONTH_HI = {
  jan: "जनवरी", feb: "फ़रवरी", mar: "मार्च", apr: "अप्रैल", may: "मई", jun: "जून",
  jul: "जुलाई", aug: "अगस्त", sep: "सितंबर", oct: "अक्टूबर", nov: "नवंबर", dec: "दिसंबर"
};

function panelDateHi(day, month, year) {
  const name = PANEL_MONTH_HI[String(month || "").toLowerCase()];
  return name ? `${Number(day)} ${name} ${year}` : "";
}

const PANEL_SET_NOUN_HI = { planet: "ग्रह", benefic: "शुभ ग्रह", malefic: "पाप ग्रह" };

function panelDetailHi(text) {
  const line = String(text || "").trim().replace(/\.$/, "").replace(/[–—]/g, "-");
  const sentences = line.split(/\.\s+(?=[A-Z])/);
  if (sentences.length > 1) {
    const hi = sentences.map((part) => panelDetailHi(part));
    if (hi.every(Boolean)) {
      return hi
        .map((part, index) => (index === 0 ? part : part.replace(/^अर्थात्\s+/, "")))
        .join(" ");
    }
  }
  if (PANEL_PITRU_HI.has(line)) return `अर्थात् ${PANEL_PITRU_HI.get(line)}।`;
  let match = line.match(/^Transit Saturn is in ([A-Za-z]+), the (\d+(?:st|nd|rd|th)) from the Moon in ([A-Za-z]+)$/i);
  if (match) {
    const sat = PANEL_SIGN_HI[match[1].toLowerCase()];
    const moon = PANEL_SIGN_HI[match[3].toLowerCase()];
    const ord = ordHi(match[2]);
    return sat && moon && ord ? `अर्थात् गोचर में शनि ${sat} में है, जो चंद्र राशि ${moon} से ${ord} है।` : "";
  }
  match = line.match(/^This Sade Sati runs from (\d{1,2}) ([A-Za-z]{3}) (\d{4}) to (\d{1,2}) ([A-Za-z]{3}) (\d{4})$/i);
  if (match) {
    const from = panelDateHi(match[1], match[2], match[3]);
    const to = panelDateHi(match[4], match[5], match[6]);
    return from && to ? `यह साढ़े साती ${from} से ${to} तक है।` : "";
  }
  match = line.match(/^This Sade Sati began on (\d{1,2}) ([A-Za-z]{3}) (\d{4})$/i);
  if (match) {
    const from = panelDateHi(match[1], match[2], match[3]);
    return from ? `यह साढ़े साती ${from} को आरंभ हुई।` : "";
  }
  match = line.match(/^No (planet|benefic|malefic) aspects ([A-Za-z]+)$/i);
  if (match) {
    const target = panelPlanetHi(match[2]);
    const noun = PANEL_SET_NOUN_HI[match[1].toLowerCase()];
    return target ? `अर्थात् ${target} पर किसी ${noun} की दृष्टि नहीं।` : "";
  }
  match = line.match(/^([A-Za-z]+(?:, [A-Za-z]+)*) aspects? ([A-Za-z]+)$/i);
  if (match) {
    const names = panelPlanetListHi(match[1]);
    const target = panelPlanetHi(match[2]);
    if (names && target) return `अर्थात् ${target} पर ${names} की दृष्टि है।`;
  }
  match = line.match(/^Lords of houses (\d+) and (\d+) \((.+?) and (.+?)\) are together in house (\d+)$/i);
  if (match) {
    const a = panelPlanetHi(match[3]);
    const b = panelPlanetHi(match[4]);
    return a && b
      ? `अर्थात् भाव ${match[1]} और भाव ${match[2]} के स्वामी (${a} और ${b}) एक साथ भाव ${match[5]} में।`
      : "";
  }
  match = line.match(/^Same lord (.+?) rules houses (\d+) and (\d+)$/i);
  if (match) {
    const name = panelPlanetHi(match[1]);
    return name ? `अर्थात् एक ही स्वामी ${name} भाव ${match[2]} और भाव ${match[3]} दोनों का है।` : "";
  }
  match = line.match(/^Exchange between houses (\d+) and (\d+): (.+?) in house (\d+), (.+?) in house (\d+)$/i);
  if (match) {
    const a = panelPlanetHi(match[3]);
    const b = panelPlanetHi(match[5]);
    return a && b
      ? `अर्थात् भाव ${match[1]} और भाव ${match[2]} का परिवर्तन: ${a} भाव ${match[4]} में, ${b} भाव ${match[6]} में।`
      : "";
  }
  match = line.match(/^Lord of house (\d+) is (.+?) in house (\d+)(?:, (.+))?$/i);
  if (match) {
    const name = panelPlanetHi(match[2]);
    if (!name) return "";
    const dig = match[4] ? panelDignityHi(match[4]) : "";
    const extra = dig ? ` ${dig} में` : "";
    return `अर्थात् भाव ${match[1]} का स्वामी ${name} भाव ${match[3]} में${extra} है।`;
  }
  match = line.match(/^Lord of house (\d+) is (.+?) with strength (\d+(?:\.\d+)?)%$/i);
  if (match) {
    const name = panelPlanetHi(match[2]);
    return name ? `अर्थात् भाव ${match[1]} का स्वामी ${name} है, बल ${match[3]}%।` : "";
  }
  match = line.match(/^(.+?) is in the (\d+(?:st|nd|rd|th)) house from (.+?) \(house (\d+) from house (\d+)\)$/i);
  if (match) {
    const name = panelBodyHi(match[1]);
    const from = panelBodyHi(match[3]);
    const ord = ordHi(match[2]);
    return name && from && ord
      ? `अर्थात् ${name} ${from} से ${ord} भाव में (भाव ${match[4]}, भाव ${match[5]} से)।`
      : "";
  }
  match = line.match(/^All seven planets are in (movable|fixed|dual) signs$/i);
  if (match) return `अर्थात् सातों ग्रह ${SUMMARY_TOKEN_HI[match[1].toLowerCase()]} राशियों में हैं।`;
  match = line.match(/^House (\d+) has (\d+) planets: (.+)$/i);
  if (match) {
    const names = panelPlanetListHi(match[3]);
    return names ? `अर्थात् भाव ${match[1]} में ${match[2]} ग्रह हैं: ${names}।` : "";
  }
  match = line.match(/^(.+?) are not together in one house$/i);
  if (match) {
    const names = panelPlanetListHi(match[1]);
    return names ? `अर्थात् ${names} एक भाव में साथ नहीं हैं।` : "";
  }
  match = line.match(/^(.+?) nakshatra is (.+)$/i);
  if (match) {
    const name = panelPlanetHi(match[1]);
    const nak = chartText(match[2].trim());
    return name && nak && !/[A-Za-z]{3,}/.test(nak) ? `अर्थात् ${name} का नक्षत्र ${nak} है।` : "";
  }
  match = line.match(/^No (planet|benefic|malefic) in houses? \[?([\d,\s]+)\]?$/i);
  if (match) return `अर्थात् भाव ${match[2].trim()} में कोई ${PANEL_SET_NOUN_HI[match[1].toLowerCase()]} नहीं।`;
  match = line.match(/^(.+?) - all (odd|even) signs$/i);
  if (match) {
    const places = match[1].split(/\s*,\s*/).map(panelSignPlaceHi);
    if (places.length && places.every(Boolean)) {
      const parity = match[2].toLowerCase() === "odd" ? "विषम" : "सम";
      const allWord = places.length === 3 ? "तीनों" : "सभी";
      return `अर्थात् ${places.join(", ")}, ${allWord} ${parity} राशियों में।`;
    }
  }
  const parts = line.split(/,\s+(?=[A-Z])/);
  if (parts.length > 1) {
    const hi = parts.map((part) => panelDetailHi(part));
    if (hi.every(Boolean)) {
      return hi
        .map((part, index) => (index === 0 ? part : part.replace(/^अर्थात्\s+/, "")))
        .join(" ");
    }
  }
  match = line.match(/^(.+?) in the (\d+(?:st|nd|rd|th)) from (.+)$/i);
  if (match) {
    const name = panelBodyHi(match[1]);
    const from = panelBodyHi(match[3]);
    const ord = ordHi(match[2]);
    return name && from && ord ? `अर्थात् ${name} ${from} से ${ord} भाव में।` : "";
  }
  match = line.match(/^(.+?) together in house (\d+)$/i);
  if (match) {
    const names = panelPlanetListHi(match[1]);
    return names ? `अर्थात् ${names} एक साथ भाव ${match[2]} में।` : "";
  }
  match = line.match(/^(.+?) are together in house (\d+), not in mutual aspect$/i);
  if (match) {
    const names = panelPlanetListHi(match[1]);
    return names ? `अर्थात् ${names} एक साथ भाव ${match[2]} में हैं, परस्पर दृष्टि में नहीं।` : "";
  }
  match = line.match(/^(.+?) and (.+?) aspect each other \(houses ([^)]+)\)$/i);
  if (match) {
    const a = panelPlanetHi(match[1]);
    const b = panelPlanetHi(match[2]);
    return a && b ? `अर्थात् ${a} और ${b} परस्पर दृष्टि में (भाव ${match[3]})।` : "";
  }
  match = line.match(/^(.+?) in house (\d+)(?:, (.+))?$/i);
  if (match) {
    const name = panelPlanetHi(match[1]);
    if (!name) return "";
    const dig = match[3] ? panelDignityHi(match[3]) : "";
    const extra = dig ? ` ${dig} में` : "";
    return `अर्थात् ${name} भाव ${match[2]} में${extra} है।`;
  }
  match = line.match(/^(.+?) dignity: (.+)$/i);
  if (match) {
    const name = panelPlanetHi(match[1]);
    const dig = panelDignityHi(match[2]);
    return name && dig ? `अर्थात् ${name} ${dig} में है।` : "";
  }
  match = line.match(/^Seven planets span (\d+) distinct signs$/i);
  if (match) return `अर्थात् सात ग्रह ${match[1]} भिन्न राशियों में हैं।`;
  match = line.match(/^(.+?) janma nakshatra (.+?) has is_gandmool=(yes|no)$/i);
  if (match) {
    const name = panelPlanetHi(match[1]);
    const nak = chartText(match[2].trim());
    if (!name || !nak || /[A-Za-z]{3,}/.test(nak)) return "";
    const flag = match[3].toLowerCase() === "yes" ? "गंडमूल है" : "गंडमूल नहीं है";
    return `अर्थात् ${name} का जन्म नक्षत्र ${nak} ${flag}।`;
  }
  match = line.match(/^No (planet|benefic|malefic) in the (.+?) house from (.+)$/i);
  if (match) {
    const noun = PANEL_SET_NOUN_HI[match[1].toLowerCase()];
    const from = panelPlanetHi(match[3]);
    const ords = (String(match[2]).match(/\d+(?:st|nd|rd|th)/gi) || []).map(ordHi);
    if (!from || !ords.length || ords.some((item) => !item)) return "";
    const list = ords.length === 1
      ? ords[0]
      : `${ords.slice(0, -1).join(", ")} और ${ords[ords.length - 1]}`;
    return `अर्थात् ${from} से ${list} भाव में कोई ${noun} नहीं।`;
  }
  return "";
}

function structuredPanelHi(text) {
  const line = String(text || "").trim().replace(/[–—]/g, "-");
  let match = line.match(/^Authority signature: lords of houses (\d+) and (\d+) conjunct\.?$/i);
  if (match) return `अधिकार योग: भाव ${match[1]} और भाव ${match[2]} के स्वामी युति में।`;
  match = line.match(/^Authority via mutual exchange of lords of (\d+) and (\d+)\.?$/i);
  if (match) return `अधिकार योग: भाव ${match[1]} और भाव ${match[2]} के स्वामियों का परस्पर परिवर्तन।`;
  match = line.match(/^(benefics?|malefics?|planets?) in (?:the )?(\d+(?:st|nd|rd|th)) from (.+?)(?:, excluding (.+))?\.?$/i);
  if (match) {
    const what = panelBodyHi(match[1]);
    const ord = ordHi(match[2]);
    const from = panelBodyHi(match[3]);
    const skip = match[4] ? panelBodyHi(match[4]) : "";
    if (what && ord && from) {
      const excl = skip ? `, ${skip} को छोड़कर` : "";
      return `${from} से ${ord} भाव में ${what}${excl}।`;
    }
  }
  match = line.match(/^planets in both (\d+(?:st|nd|rd|th)) and (\d+(?:st|nd|rd|th)) from (.+?)\.?$/i);
  if (match) {
    const a = ordHi(match[1]);
    const b = ordHi(match[2]);
    const from = panelBodyHi(match[3]);
    if (a && b && from) return `${from} से ${a} और ${b} दोनों भावों में ग्रह।`;
  }
  match = line.match(/^(.+?) in kendra from (.+?)\.?$/i);
  if (match) {
    const who = panelBodyHi(match[1]);
    const from = panelBodyHi(match[2]);
    if (who && from) return `${who} ${from} से केंद्र में।`;
  }
  match = line.match(/^(.+?) Mahapurusha\.?$/i);
  if (match) {
    const who = panelBodyHi(match[1]);
    if (who) return `${who} महापुरुष।`;
  }
  match = line.match(/^(.+?)-(.+?) conjunction(?: \/ (.+))?\.?$/i);
  if (match) {
    const a = panelBodyHi(match[1]);
    const b = panelBodyHi(match[2]);
    if (a && b) return `${a}–${b} युति।`;
  }
  match = line.match(/^In your chart\s*:\s*(.+)$/i);
  if (match) {
    const bits = match[1].split(/\s*·\s*/).map((bit) => {
      const house = bit.match(/^House\s+(.+)$/i);
      if (house) return `भाव ${house[1].replace(/\s*,\s*/g, ", ").trim()}`;
      const placed = bit.split(/\s*,\s*/).map((part) => {
        const where = part.match(/^([A-Za-z]+) in house (\d+)$/i);
        const name = where ? panelPlanetHi(where[1]) : "";
        return name ? `${name} भाव ${where[2]} में` : "";
      });
      if (placed.length && placed.every(Boolean)) return placed.join(", ");
      return panelPlanetListHi(bit);
    });
    if (bits.some((bit) => !bit)) return "";
    return `आपकी कुंडली में: ${bits.join(" · ")}`;
  }
  match = line.match(/^(Dosha strength|Yoga strength):\s*(.+)$/i);
  if (match) {
    const kind = /^dosha/i.test(match[1]) ? "दोष बल" : "योग बल";
    const bits = match[2].split(/\s*·\s*/).map((bit) => PANEL_BAND_HI[bit.trim().toLowerCase()] || bit.trim());
    return `${kind}: ${bits.join(" · ")}`;
  }
  match = line.match(/^([A-Za-z]+)-([A-Za-z]+)$/);
  if (match) {
    const a = panelBodyHi(match[1]);
    const b = panelBodyHi(match[2]);
    if (a && b) return `${a}–${b} युति।`;
  }
  match = line.match(/^i\.e\.\s+(.+)$/i);
  if (match) return panelDetailHi(match[1]);
  return panelDetailHi(line);
}

/** Full Hindi sentences for a dosha tile. Unmapped prose stays English, not word-swapped. */
function doshPanelText(text) {
  const raw = String(text || "").trim();
  const I18N = window.SaptarishiI18n;
  if (!raw || !I18N || !I18N.getLang || I18N.getLang() !== "hi") return raw;
  const prefix = raw.match(/^(Desc|Rule):\s*/i);
  const body = prefix ? raw.slice(prefix[0].length).trim() : raw;
  if (I18N.remedyText) {
    const hit = I18N.remedyText(body);
    if (hit && hit !== body) {
      if (prefix && /^desc/i.test(prefix[1])) return `विवरण: ${hit}`;
      if (prefix && /^rule/i.test(prefix[1])) return `नियम: ${hit}`;
      return hit;
    }
  }
  const structured = structuredPanelHi(body);
  if (!structured) return body;
  if (prefix && /^desc/i.test(prefix[1])) return `विवरण: ${structured}`;
  if (prefix && /^rule/i.test(prefix[1])) return `नियम: ${structured}`;
  return structured;
}

function uiText(key) {
  const I18N = window.SaptarishiI18n;
  return I18N && I18N.t ? I18N.t(key) : key;
}

function uiTextFmt(key, vars) {
  const I18N = window.SaptarishiI18n;
  return I18N && I18N.tf ? I18N.tf(key, vars) : key;
}

function bindUiText(el, key, attr) {
  const I18N = window.SaptarishiI18n;
  if (I18N && I18N.bind) return I18N.bind(el, key, attr);
  if (el) el.textContent = key;
  return el;
}

function bindUiFmt(el, key, vars) {
  if (!el) return el;
  el.setAttribute("data-i18n", key);
  el.setAttribute("data-i18n-vars", JSON.stringify(vars || {}));
  el.textContent = uiTextFmt(key, vars);
  return el;
}
if (!C) {
  throw new Error("SAPTARISHI_CONSTANTS is required");
}

/** Cached planet database from ``/api/planet-database`` (``backend/database/data.json``). */
let planetDatabase = null;
/** In-flight ``/api/planet-database`` request, shared so callers do not fetch it twice. */
let planetDatabasePromise = null;
/** Last ``/api/kundali`` payload — used so Q&A can show chart-specific answers (e.g. Kaal Sarp type). */
let lastKundaliPayload = null;
/** ``column_key`` → ``{ color_id: hex }`` from ``planet_rules.color_codes.column_name``. */
let planetColorCodesByColumnKey = null;

const form = document.getElementById("birth-form");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const placePreset = document.getElementById("place-preset");
const customWrap = document.getElementById("custom-place-wrap");
const placeCustom = document.getElementById("place-custom");
const birthDate = document.getElementById("birth-date");
const birthTime = document.getElementById("birth-time");
const birthName = document.getElementById("birth-name");
const birthNameWrap = document.getElementById("birth-name-wrap");
const saveBirth = document.getElementById("save-birth");
const saveBirthWrap = document.getElementById("save-birth-wrap");
const openKundaliWrap = document.getElementById("open-kundali-wrap");
const openKundaliStatusEl = document.getElementById("open-kundali-status");
const savedKundaliSelect = document.getElementById("saved-kundali-select");
const savedKundaliList = document.getElementById("saved-kundali-list");
const savedKundaliSearch = document.getElementById("saved-kundali-search");
const newKundaliFields = document.getElementById("new-kundali-fields");
const tabOpenKundali = document.getElementById("tab-open-kundali");
const tabNewKundali = document.getElementById("tab-new-kundali");

let kundaliMode = "new";
let openKundaliLoadSeq = 0;

/** True when UI is opened from localhost (Docker nginx on :9999 or file://). */
function isLocalDevUi() {
  if (CU && CU.isLocalDevUiHost) return CU.isLocalDevUiHost();
  if (
    document.documentElement.classList.contains("saptarishi-native-app") ||
    /SaptarishiNativeApp/i.test(navigator.userAgent || "")
  ) {
    return false;
  }
  const host = window.location.hostname;
  return window.location.protocol === "file:" || host === "localhost" || host === "127.0.0.1";
}

/** Flask API: localhost:8081 in dev; Render URL in production. */
function getFlaskApiOrigin() {
  if (CU && CU.getApiOrigin) return CU.getApiOrigin(C);
  return isLocalDevUi() ? `http://localhost:${C.FLASK_PORT}` : String(C.PRODUCTION_API_ORIGIN).replace(/\/$/, "");
}

/** Show loading or error text under the birth form; hide when empty. */
function showStatusMessage(message, isError, isLimitError) {
  if (CU && CU.setStatusMessage) {
    CU.setStatusMessage(statusEl, message, isError, isLimitError);
    return;
  }
  if (!statusEl) return;
  const text = message || "";
  statusEl.textContent = text;
  statusEl.hidden = !text;
  statusEl.classList.toggle("error", Boolean(isError));
  statusEl.classList.toggle("status--limit", Boolean(isLimitError));
}

function showKundaliLoadingStatus() {
  if (CU && CU.startStatusLoading) {
    CU.startStatusLoading(statusEl, showStatusMessage);
    return;
  }
  showStatusMessage("Loading…");
}

function removePerIpTextFromMessage(message) {
  if (CU && CU.removePerIpText) return CU.removePerIpText(message);
  return String(message || "").replace(/\s*\(\d+\s+per\s+IP\s+address\)/gi, "");
}

function formatKundaliApiError(err) {
  if (CU && CU.formatApiLoadError) {
    return CU.formatApiLoadError(err, {
      failurePrefix: "Failed to load kundali",
      limitReachedFallback: "Free kundali limit reached."
    });
  }
  const msg = removePerIpTextFromMessage(err?.message || "Request failed");
  return { text: `Failed to load kundali: ${msg}`, limitReached: false };
}

/** Read place string from preset dropdown or custom text field. */
function getBirthPlaceFromKundaliForm() {
  if (CU && CU.getPlaceFromPresetOrCustom) {
    return CU.getPlaceFromPresetOrCustom(placePreset, placeCustom, C.PLACE_CUSTOM_VALUE);
  }
  if (!placePreset) return "";
  if (placePreset.value === C.PLACE_CUSTOM_VALUE) return (placeCustom && placeCustom.value.trim()) || "";
  return placePreset.value.trim();
}

/** Title Case for UI labels and values (each word capitalized, including slash parts). */
function toTitleCaseWords(text) {
  return String(text ?? "")
    .trim()
    .split(/(\s+|\/)/)
    .map((token) => {
      if (!token || /^\s+$/.test(token) || token === "/") return token;
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join("");
}

function formatSummaryTimeValue(iso) {
  const raw = String(iso ?? "").trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}(?::\d{2})?)/);
  if (match) return `${match[1]} ${match[2]}`;
  return raw.replace("T", " ").replace(/[+-]\d{2}:\d{2}$/, "").trim();
}

function formatSummaryCellValue(label, value) {
  const key = normalizeText(label);
  const raw = String(value ?? "");
  if (key === "time") return formatSummaryTimeValue(raw);
  if (key === "gandmool" || key === "mangalik") {
    const flag = normalizeText(raw);
    if (flag === "yes") return "Yes";
    if (flag === "no") return "No";
  }
  if (key === "moon type") {
    const paksha = normalizeText(raw);
    if (paksha === "krishna" || raw.toLowerCase().includes("krishna")) {
      return "Krishna paksha (dark Moon)";
    }
    if (paksha === "shukla" || paksha === "sukla" || raw.toLowerCase().includes("shukla")) {
      return "Shukla paksha (white Moon)";
    }
  }
  return raw;
}

function summaryValueHasPlanetList(value) {
  const text = normalizeText(value);
  return text && text !== "none" && text !== "n/a" && text !== "-" && text !== "—";
}

function summaryValueClassForLabel(label, value) {
  const key = normalizeText(label);
  const text = normalizeText(value);
  if (key === "gandmool" || key === "mangalik") {
    if (text === "yes") return "summary-value--red";
    if (text === "no") return "summary-value--green";
    return "";
  }
  if (!summaryValueHasPlanetList(value)) return "";
  if (
    key === "exalted planet" ||
    key === "deep exalted planet" ||
    key === "mooltrikona planet" ||
    key === "dig bali planet" ||
    key === "vargottama planet" ||
    key === "retrograde planet"
  ) {
    return "summary-value--green";
  }
  if (
    key === "debilitated planet" ||
    key === "deep debilitated planet" ||
    key === "planet in death degree"
  ) {
    return "summary-value--red";
  }
  return "";
}

const KUNDALI_SUMMARY_QA_KEYS = {
  "starting name letter": "starting_name_letter",
  "paya": "paya",
  "gandmool": "gandmool",
  "mangalik": "mangalik",
  "combust planet": "combust_planet",
  "exalted planet": "exalted_planet",
  "deep exalted planet": "deep_exalted_planet",
  "mooltrikona planet": "mooltrikona_planet",
  "dig bali planet": "dig_bali_planet",
  "vargottama planet": "vargottama_planet",
  "debilitated planet": "debilitated_planet",
  "deep debilitated planet": "deep_debilitated_planet",
  "planet in death degree": "death_degree",
  "retrograde planet": "retrograde_planet"
};

/** ``Gold (Swarna)`` → ``paya_gold`` for the value-side i-button. */
function payaTypeQaKeyFromValue(value) {
  const text = normalizeText(value);
  if (!text) return "";
  if (text.startsWith("gold") || text.includes("swarna")) return "paya_gold";
  if (text.startsWith("silver") || text.includes("rajat")) return "paya_silver";
  if (text.startsWith("copper") || text.includes("tamra")) return "paya_copper";
  if (text.startsWith("iron") || text.includes("loha")) return "paya_iron";
  return "paya";
}

const KUNDALI_SUMMARY_LABEL_MARKS = {
  "combust planet": { mark: "⊙", className: "summary-label-mark--combust" },
  "exalted planet": { mark: "↑", className: "summary-label-mark--exalted" },
  "deep exalted planet": { mark: "⇑", className: "summary-label-mark--exalted" },
  "mooltrikona planet": { mark: "△", className: "summary-label-mark--exalted" },
  "dig bali planet": { mark: "◎", className: "summary-label-mark--exalted" },
  "vargottama planet": { mark: "★", className: "summary-label-mark--vargottama" },
  "debilitated planet": { mark: "↓", className: "summary-label-mark--debilitated" },
  "deep debilitated planet": { mark: "⇓", className: "summary-label-mark--debilitated" },
  "retrograde planet": { mark: "↺", className: "summary-label-mark--retro" }
};

function summaryLabelMarkFromRow(label, row = {}) {
  const dumped = String(row.label_mark || "").trim();
  const fallback = KUNDALI_SUMMARY_LABEL_MARKS[normalizeText(label)];
  const mark = dumped || fallback?.mark || "";
  if (!mark) return null;
  const el = document.createElement("span");
  el.className = ["summary-label-mark", String(row.label_mark_class || "").trim() || fallback?.className || ""]
    .filter(Boolean)
    .join(" ");
  el.textContent = mark;
  el.setAttribute("aria-hidden", "true");
  return el;
}

/** One label + value row for the summary facts table. */
const SUMMARY_LABEL_HI = {
  name: "नाम",
  time: "समय",
  weekday: "वार",
  "moon tithi": "चंद्र तिथि",
  "moon type": "चंद्र पक्ष",
  "name/moon rashi": "नाम / चंद्र राशि",
  "janma nakshatra": "जन्म नक्षत्र",
  "starting name letter": "नामाक्षर",
  "lagna rashi": "लग्न राशि",
  "lagna lord": "लग्नेश",
  "exalted planet": "उच्च ग्रह",
  "deep exalted planet": "परमोच्च ग्रह",
  "mooltrikona planet": "मूलत्रिकोण ग्रह",
  "dig bali planet": "दिग्बली ग्रह",
  "vargottama planet": "वर्गोत्तम ग्रह",
  "retrograde planet": "वक्री ग्रह",
  "combust planet": "अस्त ग्रह",
  "debilitated planet": "नीच ग्रह",
  "deep debilitated planet": "परम नीच ग्रह",
  "planet in death degree": "मृत्यु अंश का ग्रह",
  paya: "पाया",
  mangalik: "मांगलिक",
  gandmool: "गंडमूल",
  "kundali strength": "कुंडली बल"
};

const SUMMARY_TOKEN_HI = {
  movable: "चर",
  fixed: "स्थिर",
  dual: "द्विस्वभाव",
  fire: "अग्नि",
  earth: "पृथ्वी",
  air: "वायु",
  water: "जल",
  benefic: "शुभ",
  malefic: "पाप",
  cruel: "क्रूर",
  neutral: "सम",
  deva: "देव",
  manushya: "मनुष्य",
  manush: "मनुष्य",
  nara: "मनुष्य",
  rakshasa: "राक्षस",
  rakshas: "राक्षस",
  sunday: "रविवार",
  monday: "सोमवार",
  tuesday: "मंगलवार",
  wednesday: "बुधवार",
  thursday: "गुरुवार",
  friday: "शुक्रवार",
  saturday: "शनिवार",
  pratipada: "प्रतिपदा",
  dwitiya: "द्वितीया",
  tritiya: "तृतीया",
  chaturthi: "चतुर्थी",
  panchami: "पंचमी",
  shashthi: "षष्ठी",
  shashti: "षष्ठी",
  saptami: "सप्तमी",
  ashtami: "अष्टमी",
  navami: "नवमी",
  dashami: "दशमी",
  ekadashi: "एकादशी",
  ekadasi: "एकादशी",
  dwadashi: "द्वादशी",
  dwadasi: "द्वादशी",
  trayodashi: "त्रयोदशी",
  trayodasi: "त्रयोदशी",
  chaturdashi: "चतुर्दशी",
  purnima: "पूर्णिमा",
  amavasya: "अमावस्या",
  chu: "चु",
  che: "चे",
  cho: "चो",
  la: "ला",
  li: "लि",
  lu: "लु",
  le: "ले",
  lo: "लो",
  a: "अ",
  i: "इ",
  u: "उ",
  e: "ए",
  o: "ओ",
  va: "व",
  vi: "वि",
  vu: "वु",
  ve: "वे",
  vo: "वो",
  ka: "क",
  ki: "कि",
  ku: "कु",
  gha: "घ",
  ng: "ङ",
  ke: "के",
  ko: "को",
  ha: "ह",
  hi: "हि",
  hu: "हु",
  he: "हे",
  ho: "हो",
  di: "डि",
  du: "डु",
  de: "डे",
  do: "डो",
  ma: "म",
  mi: "मि",
  mu: "मु",
  me: "मे",
  mo: "मो",
  pa: "प",
  pi: "पि",
  pu: "पु",
  sha: "ष",
  tha: "ठ",
  pe: "पे",
  po: "पो",
  ra: "र",
  ri: "रि",
  ru: "रु",
  re: "रे",
  ro: "रो",
  ni: "नि",
  nu: "नु",
  ne: "ने",
  no: "नो",
  ya: "य",
  yi: "यि",
  yu: "यु",
  ye: "ये",
  yo: "यो",
  bha: "भ",
  bhi: "भि",
  bhu: "भु",
  pha: "फ",
  bhe: "भे",
  bho: "भो",
  ja: "ज",
  ji: "जि",
  khi: "खि",
  khu: "खु",
  khe: "खे",
  kho: "खो",
  ga: "ग",
  gi: "गि",
  gu: "गु",
  ge: "गे",
  go: "गो",
  sa: "स",
  si: "सि",
  su: "सु",
  se: "से",
  so: "सो"
};

function summaryLangHi() {
  const I18N = window.SaptarishiI18n;
  return Boolean(I18N && I18N.getLang && I18N.getLang() === "hi");
}

function summaryWordHi(word) {
  const key = String(word || "").trim().toLowerCase();
  if (!key) return "";
  if (SUMMARY_TOKEN_HI[key]) return SUMMARY_TOKEN_HI[key];
  if (PANEL_PLANET_HI[key]) return PANEL_PLANET_HI[key];
  if (PANEL_SIGN_HI[key]) return PANEL_SIGN_HI[key];
  const via = chartText(String(word).trim());
  return via && !/[A-Za-z]{2,}/.test(via) ? via : "";
}

function summaryPlanetListHi(text) {
  const raw = String(text || "").trim();
  if (/^none$/i.test(raw)) return "कोई नहीं";
  const parts = raw.split(/\s*,\s*/).filter(Boolean);
  const hi = parts.map((part) => PANEL_PLANET_HI[part.trim().toLowerCase()] || "");
  return parts.length && hi.every(Boolean) ? hi.join(", ") : "";
}

function summaryRashiLineHi(text) {
  const bits = String(text || "").split(/\s*·\s*/).filter(Boolean);
  const hi = bits.map((bit, index) => {
    if (index === 0) {
      const named = bit.trim().match(/^([A-Za-z]+)/);
      return named ? PANEL_SIGN_HI[named[1].toLowerCase()] || "" : "";
    }
    return SUMMARY_TOKEN_HI[bit.trim().toLowerCase()] || "";
  });
  return bits.length && hi.every(Boolean) ? hi.join(" · ") : "";
}

function summaryNakshatraHi(text) {
  const raw = String(text || "").trim();
  const match = raw.match(/^(.+?)\s*\(([^)]+)\)\s*·\s*Pada\s+(\d+)\s*·\s*(.+)$/i);
  if (!match) return "";
  const star = summaryWordHi(match[1]);
  const gana = SUMMARY_TOKEN_HI[match[2].trim().toLowerCase()] || "";
  const lord = summaryWordHi(match[4]);
  return star && gana && lord ? `${star} (${gana}) · पाद ${match[3]} · ${lord}` : "";
}

function summaryTithiHi(text) {
  const match = String(text || "").trim().match(/^([A-Za-z]+)\s*\((\d+)(?:st|nd|rd|th)\)$/i);
  if (!match) return "";
  const name = SUMMARY_TOKEN_HI[match[1].toLowerCase()];
  return name ? `${name} (${match[2]})` : "";
}

function summaryPayaHi(text) {
  const key = String(text || "").trim().toLowerCase();
  if (key.startsWith("gold") || key.includes("swarna")) return "सुवर्ण";
  if (key.startsWith("silver") || key.includes("rajat")) return "रजत";
  if (key.startsWith("copper") || key.includes("tamra")) return "ताम्र";
  if (key.startsWith("iron") || key.includes("loha")) return "लौह";
  return "";
}

function summaryStrengthHi(text) {
  const match = String(text || "").trim().match(
    /^(-?\d+)\s*\[\s*Planets\s*\(([^)]+)\)\s*\+\s*Yogas\s*\(([^)]+)\)\s*\+\s*Dosha\s*\(([^)]+)\)\s*\+\s*Paya\s*\(([^)]+)\)\s*\+\s*Moon\s*\(([^)]+)\)\s*\]$/i
  );
  if (!match) return "";
  return `${match[1]} [ग्रह (${match[2]}) + योग (${match[3]}) + दोष (${match[4]}) + पाया (${match[5]}) + चंद्र (${match[6]})]`;
}

function summaryLabelText(label) {
  const titled = toTitleCaseWords(label);
  if (!summaryLangHi()) return titled;
  return SUMMARY_LABEL_HI[normalizeText(label)] || titled;
}

function summaryValueText(label, value) {
  const formatted = formatSummaryCellValue(label, value);
  if (!summaryLangHi()) return formatted;
  const key = normalizeText(label);
  if (key === "name" || key === "time") return formatted;
  if (key === "weekday") return summaryWordHi(formatted) || formatted;
  if (key === "moon tithi") return summaryTithiHi(formatted) || formatted;
  if (key === "moon type") {
    const paksha = normalizeText(formatted);
    if (paksha.includes("krishna")) return "कृष्ण पक्ष";
    if (paksha.includes("shukla") || paksha.includes("sukla")) return "शुक्ल पक्ष";
  }
  if (key === "name/moon rashi" || key === "lagna rashi") return summaryRashiLineHi(formatted) || formatted;
  if (key === "janma nakshatra") return summaryNakshatraHi(formatted) || formatted;
  if (key === "starting name letter") return SUMMARY_TOKEN_HI[normalizeText(formatted)] || formatted;
  if (key === "lagna lord") {
    const bits = String(formatted).split(/\s*·\s*/);
    const hi = bits.map((bit) => summaryWordHi(bit));
    if (bits.length && hi.every(Boolean)) return hi.join(" · ");
  }
  if (
    key === "exalted planet" ||
    key === "deep exalted planet" ||
    key === "mooltrikona planet" ||
    key === "dig bali planet" ||
    key === "vargottama planet" ||
    key === "retrograde planet" ||
    key === "combust planet" ||
    key === "debilitated planet" ||
    key === "deep debilitated planet" ||
    key === "planet in death degree"
  ) {
    return summaryPlanetListHi(formatted) || formatted;
  }
  if (key === "paya") return summaryPayaHi(formatted) || formatted;
  if (key === "mangalik" || key === "gandmool") {
    const flag = normalizeText(formatted);
    if (flag === "yes") return "हाँ";
    if (flag === "no") return "नहीं";
  }
  if (key === "kundali strength") return summaryStrengthHi(formatted) || formatted;
  return formatted;
}

function createSummaryLabelValueRow(label, value, row = {}) {
  const tr = document.createElement("tr");
  const th = document.createElement("th");
  th.scope = "row";
  const qaKey =
    String(row.qa_key || "").trim() ||
    KUNDALI_SUMMARY_QA_KEYS[normalizeText(label)] ||
    "";
  const markEl = summaryLabelMarkFromRow(label, row);
  if (qaKey || markEl) {
    const wrap = document.createElement("span");
    wrap.className = "kundali-table-header-with-info";
    wrap.appendChild(document.createTextNode(summaryLabelText(label)));
    if (markEl) wrap.appendChild(markEl);
    if (qaKey) wrap.appendChild(createKundaliQaInfoButton(qaKey));
    th.appendChild(wrap);
  } else {
    th.textContent = summaryLabelText(label);
  }
  const td = document.createElement("td");
  const dumpedClass = String(row.value_class || "").trim();
  const valueClass = dumpedClass || summaryValueClassForLabel(label, value);
  if (valueClass) td.classList.add(valueClass);
  const displayValue = (summaryLangHi() && row && row.value_hi) || summaryValueText(label, value);
  const labelKey = normalizeText(label);
  const valueQaKey =
    labelKey === "gandmool" || labelKey === "mangalik"
      ? ""
      : String(row.value_qa_key || "").trim() ||
        (labelKey === "paya" ? payaTypeQaKeyFromValue(value) : "");
  if (valueQaKey) {
    const wrap = document.createElement("span");
    wrap.className = "kundali-table-header-with-info";
    wrap.appendChild(document.createTextNode(displayValue));
    wrap.appendChild(createKundaliQaInfoButton(valueQaKey));
    td.appendChild(wrap);
  } else {
    td.textContent = displayValue;
  }
  tr.appendChild(th);
  tr.appendChild(td);
  return tr;
}

/** Unique aspecting graha keys from ``planets_table`` row / ``planets[]`` (sorted). */
function collectAspectedByPlanetKeys(rowData) {
  const names = [];
  const add = (raw) => {
    const key = normalizeText(raw);
    if (key && !names.includes(key)) names.push(key);
  };
  if (Array.isArray(rowData?.aspected_by_planets)) {
    rowData.aspected_by_planets.forEach(add);
  }
  if (Array.isArray(rowData?.aspected_by)) {
    rowData.aspected_by.forEach(add);
  } else {
    const text = String(rowData?.aspected_by ?? "").trim();
    if (text) text.split(",").forEach((part) => add(part));
  }
  const order = C.VIMSHOTTARI_PLANET_ORDER || [];
  const rank = new Map(order.map((p, i) => [p, i]));
  names.sort((a, b) => (rank.get(a) ?? 99) - (rank.get(b) ?? 99));
  return names;
}

/** ``planet → { friends, enemies, neutrals }`` from planet-database (natural friendship). */
let planetFriendshipLookupCache = null;

function getPlanetFriendshipLookup() {
  if (planetFriendshipLookupCache) return planetFriendshipLookupCache;
  const table = {};
  for (const planet of planetDatabase?.planets || []) {
    const key = normalizeText(planet?.name);
    if (!key || key === "ascendant") continue;
    const toSet = (field) => {
      const raw = planet?.[field] || planet?.[field.charAt(0).toUpperCase() + field.slice(1)] || [];
      return new Set(
        (Array.isArray(raw) ? raw : [])
          .map((name) => normalizeText(name))
          .filter(Boolean)
      );
    };
    table[key] = {
      friends: toSet("friends"),
      enemies: toSet("enemies"),
      neutrals: toSet("neutral")
    };
  }
  planetFriendshipLookupCache = table;
  return table;
}

/**
 * Natural friendship of ``subjectPlanet`` toward ``otherPlanet``:
 * friend | enemy | neutral | "" (unknown / same planet).
 */
function naturalFriendshipKind(subjectPlanet, otherPlanet) {
  const subject = normalizeText(subjectPlanet);
  const other = normalizeText(otherPlanet);
  if (!subject || !other || subject === other) return "";
  const row = getPlanetFriendshipLookup()[subject];
  if (!row) return "";
  if (row.friends.has(other)) return "friend";
  if (row.enemies.has(other)) return "enemy";
  if (row.neutrals.has(other)) return "neutral";
  return "";
}

/**
 * Friendship of row planet toward aspector for Aspected By coloring.
 * Prefers Panchadha great friend/enemy lists from the API row when present.
 */
function friendshipKindForAspectedBy(rowData, otherPlanet) {
  const other = normalizeText(otherPlanet);
  if (!other) return "";
  const greatFriends = (Array.isArray(rowData?.great_friends) ? rowData.great_friends : [])
    .map((name) => normalizeText(name))
    .filter(Boolean);
  const greatEnemies = (Array.isArray(rowData?.great_enemies) ? rowData.great_enemies : [])
    .map((name) => normalizeText(name))
    .filter(Boolean);
  if (greatFriends.includes(other)) return "friend";
  if (greatEnemies.includes(other)) return "enemy";
  return naturalFriendshipKind(rowData?.planet, otherPlanet);
}

/** Comma-separated aspecting graha names (from API string or ``aspected_by_planets`` array). */
function formatAspectedByPlanets(rowData) {
  const names = collectAspectedByPlanetKeys(rowData);
  if (!names.length) return "";
  return names.map((n) => toTitleCaseWords(n)).join(", ");
}

function dedupeCommaList(cell) {
  const parts = String(cell ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  const lower = parts.map((p) => p.toLowerCase());
  if (lower.every((p) => p === lower[0])) return parts[0];
  return parts.join(", ");
}

function formatNavataraName(cell) {
  return String(cell ?? "")
    .split("-")
    .map((part) => toTitleCaseWords(part))
    .join("-");
}

const KARAKWAQT_HARMFUL_LABELS = new Set(["marak", "badhak", "prabal marak"]);

function formatDashaAgeDisplay(ageOrText) {
  if (ageOrText == null || ageOrText === "") return "";
  if (typeof ageOrText === "string") return ageOrText.trim();
  const fromY = Number(ageOrText.from_years);
  const toY = Number(ageOrText.to_years);
  if (!Number.isFinite(fromY) || !Number.isFinite(toY)) return "";
  const start = Math.round(fromY);
  const end = Math.round(toY);
  return `${start}-${end >= start ? end : start}`;
}

/** Tooltip listing component scores, then every rule line. */
function formatPlanetStrengthVerificationTitle(rowData) {
  const adj = rowData?.strength_adjustments;
  if (!adj) return "";
  const base = typeof adj.base === "number" ? adj.base : null;
  const total =
    typeof adj.total === "number"
      ? adj.total
      : typeof rowData.strength_percent === "number"
        ? rowData.strength_percent
        : null;
  if (base == null || total == null) return "";
  const baseLabel = chartText(adj.base_rule === "baladi_avastha" ? "Baladi Avastha" : "Base");
  const lines = [];
  const components = adj.components;
  if (components && typeof components === "object") {
    for (const key of ["rashi_dignity", "house_placement", "nakshatra", "graha_bala", "other"]) {
      const row = components[key];
      if (!row || typeof row.score !== "number") continue;
      const label = chartText(row.label || key);
      const delta =
        typeof row.delta === "number" && row.delta !== 0
          ? ` ${row.delta > 0 ? "+" : ""}${row.delta}`
          : "";
      lines.push(`${label} ${row.score}${delta}`);
    }
    const overall = components.overall;
    if (overall && typeof overall.score === "number") {
      lines.push(`${chartText(overall.label || "Overall")} ${overall.score}`);
    }
    lines.push("");
  }
  lines.push(`${base} (${baseLabel})`);
  for (const items of Object.values(adj.by_column || {})) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (typeof item?.value !== "number" || item.value === 0) continue;
      const sign = item.value > 0 ? "+" : "";
      lines.push(`${sign}${item.value} (${formatStrengthRuleDisplayLabel(item)})`);
    }
  }
  lines.push(`= ${total}`);
  return lines.join("\n");
}

/**
 * ``6 (Base) + 50 (In House Rashi) − 19 (Malefic 6/8/12) = 37%`` from ``strength_split``:
 * each term is the sum of the (+n) numbers that column shows in this planet's row.
 */
function formatPlanetStrengthSplitText(rowData) {
  const parts = rowData?.strength_adjustments?.strength_split;
  if (!Array.isArray(parts) || !parts.length) return "";
  const total = parts.find((part) => part?.key === "total");
  if (typeof total?.value !== "number") return "";
  let text = "";
  for (const part of parts) {
    if (!part || part.key === "total" || typeof part.value !== "number") continue;
    const term = `${Math.abs(part.value)} (${chartText(String(part.label || part.key))})`;
    if (!text) text = part.value < 0 ? `− ${term}` : term;
    else text += part.value < 0 ? ` − ${term}` : ` + ${term}`;
  }
  return text ? `${text} = ${total.value}%` : "";
}

/** Format a strength % change for display in brackets, e.g. ``(+100)`` or ``(-50)``. */
function formatStrengthPercentChangeInBrackets(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value === 0) return "";
  if (value > 0) return ` (+${value})`;
  return ` (${value})`;
}

/** Rules whose +/- is shown on the status text (Friend, Enemy, Own, etc.). */
const STRENGTH_RULE_PRIMARY_FOR_STATUS_COLUMN = {
  planet_status_in_rashi: new Set([
    "exalted",
    "mooltrikona",
    "debilitated",
    "own_rashi",
    "friend_rashi",
    "great_friend_rashi",
    "enemy_rashi",
    "great_enemy_rashi",
    "neutral_rashi"
  ]),
  planet_status_in_nakshatra: new Set([
    "own_nakshatra",
    "friend_nakshatra",
    "enemy_nakshatra",
    "neutral_nakshatra"
  ]),
  benefic_position: new Set(["trikona_house", "kendra_house"])
};

const STRENGTH_RULE_FALLBACK_LABELS = {
  moon_under_gandmool_nakshatra: "gandmool",
  moon_under_precious_nakshatra: "Precious Nakshatra",
  dusthana_house: "Dusthana House",
  mangal_dosha: "mangaldosh",
  trikona_house: "Trikona",
  kendra_house: "Kendra",
  mooltrikona: "Mooltrikona",
  neecha_bhanga: "Neecha Bhanga",
  strong_neecha_bhanga: "Strong Neecha Bhanga",
  retrograde: "Retrograde",
  vargottama: "Vargottama",
  graha_yuddha_loser: "Graha Yuddha",
  combustion: "Combustion",
  death_degree: "Death Degree",
  baladi_avastha: "Baladi Avastha",
  planets_conjunction: "Conjunction",
  incoming_aspect: "Aspect",
  good_karakwaqt: "Good Karakwaqt",
  bad_karakwaqt: "Bad Karakwaqt",
  dig_bala: "Dig Bala",
  dig_bala_nil: "Dig Bala Nil",
  chesta_bala: "Chesta Bala",
  kaala_bala: "Kaala Bala",
  paksha_bala: "Paksha Bala",
  bhava_strong: "Strong House",
  bhava_weak: "Weak House"
};

/** All non-zero strength rules for one planets-table column. */
function getStrengthRulesForTableColumn(rowData, columnKey) {
  const items = rowData?.strength_adjustments?.by_column?.[columnKey];
  if (!Array.isArray(items)) return [];
  return items.filter((item) => typeof item?.value === "number" && item.value !== 0);
}

function formatStrengthRuleDisplayLabel(rule) {
  if (rule?.label) return chartText(String(rule.label));
  const ruleId = String(rule?.rule || "");
  if (STRENGTH_RULE_FALLBACK_LABELS[ruleId]) return chartText(STRENGTH_RULE_FALLBACK_LABELS[ruleId]);
  return chartText(toTitleCaseWords(ruleId.replace(/_/g, " ")));
}

/** Render cell text plus one bracket per rule (never sum unlike rules into one bracket). */
function appendPlanetsTableCellWithStrengthRules(td, rowData, columnKey, mainText) {
  const rules = getStrengthRulesForTableColumn(rowData, columnKey);
  const primarySet = STRENGTH_RULE_PRIMARY_FOR_STATUS_COLUMN[columnKey];
  const mainEl = document.createElement("div");
  mainEl.className = "planets-strength-main";
  mainEl.textContent = mainText;

  // Karakwaqt: keep roles on one line with (+/-), e.g. Karak | Yog Karak (+25).
  if (columnKey === "karakwaqt") {
    for (const rule of rules) {
      appendStrengthPercentChangeLabel(mainEl, rule.value);
    }
    td.appendChild(mainEl);
    return;
  }

  // Dig / Chesta Bala: each rule line already names the bala, so skip the joined summary.
  if (columnKey === "graha_bala" && rules.length) {
    for (const rule of rules) {
      const line = document.createElement("div");
      line.className = "planets-strength-rule-line";
      line.textContent = formatStrengthRuleDisplayLabel(rule);
      appendStrengthPercentChangeLabel(line, rule.value);
      td.appendChild(line);
    }
    return;
  }

  if (primarySet) {
    // Status text already names the dignity (Friend / Great Friend / …).
    // Attach one (+/-) to that line; never repeat the same dignity as a second line.
    const primary =
      rules.find((rule) => primarySet.has(rule.rule)) ||
      rules.find((rule) => statusTextImpliesStrengthRule(mainText, rule));
    if (primary) appendStrengthPercentChangeLabel(mainEl, primary.value);
    td.appendChild(mainEl);
    for (const rule of rules) {
      if (primarySet.has(rule.rule)) continue;
      if (primary && rule.rule === primary.rule) continue;
      if (statusTextImpliesStrengthRule(mainText, rule)) continue;
      const line = document.createElement("div");
      line.className = "planets-strength-rule-line";
      line.textContent = formatStrengthRuleDisplayLabel(rule);
      appendStrengthPercentChangeLabel(line, rule.value);
      td.appendChild(line);
    }
    return;
  }

  td.appendChild(mainEl);
  // Always show named rules on their own line, e.g. gandmool (-400), mangaldosh (-300).
  for (const rule of rules) {
    const line = document.createElement("div");
    line.className = "planets-strength-rule-line";
    line.textContent = formatStrengthRuleDisplayLabel(rule);
    appendStrengthPercentChangeLabel(line, rule.value);
    td.appendChild(line);
  }
}

/** True when a strength rule is already expressed by the status label (avoid duplicate lines). */
function statusTextImpliesStrengthRule(statusText, rule) {
  const status = normalizeText(statusText).replace(/_/g, " ");
  const ruleId = normalizeText(rule?.rule).replace(/_/g, " ");
  const ruleLabel = normalizeText(
    rule?.label || formatStrengthRuleDisplayLabel(rule) || ""
  ).replace(/_/g, " ");
  if (!status) return false;
  if (status === ruleId || status === ruleLabel) return true;
  // "Great Friend" ↔ great_friend_rashi / "Great Friend Rashi"
  if (status === "great friend" && /great friend/.test(ruleId)) return true;
  if (status === "great enemy" && /great enemy/.test(ruleId)) return true;
  if (status === "friend" && ruleId === "friend rashi") return true;
  if (status === "enemy" && ruleId === "enemy rashi") return true;
  if (status === "own" && ruleId === "own rashi") return true;
  if (status === "neutral" && ruleId === "neutral rashi") return true;
  if (status === "mooltrikona" && /mooltrikona/.test(ruleId)) return true;
  if (status === "trikona" && /trikona/.test(ruleId)) return true;
  if (status === "kendra" && /kendra/.test(ruleId)) return true;
  if ((status === "high" || status === "exalted" || status === "deep exaltation") && ruleId === "exalted") {
    return true;
  }
  if ((status === "low" || status === "debilitated" || status === "deep debilitation") && ruleId === "debilitated") {
    return true;
  }
  return false;
}

/** Strength % change from one incoming aspect (e.g. Mars aspect on this planet). */
function getIncomingAspectStrengthChangeForPlanet(rowData, planetKey) {
  const items = rowData?.strength_adjustments?.by_column?.aspected_by;
  if (!Array.isArray(items)) return null;
  const key = normalizeText(planetKey);
  const row = items.find((item) => normalizeText(item?.planet) === key);
  const value = Number(row?.value);
  return Number.isFinite(value) && value !== 0 ? value : null;
}

/** Append a bracketed strength % change label next to existing cell text. */
function appendStrengthPercentChangeLabel(el, delta) {
  if (typeof delta !== "number" || !Number.isFinite(delta) || delta === 0) return;
  const span = document.createElement("span");
  span.className = "planets-strength-delta";
  span.textContent = formatStrengthPercentChangeInBrackets(delta);
  el.appendChild(span);
}

function formatKarakwaqtPlainText(cell) {
  const parts = String(cell ?? "")
    .split(" | ")
    .map((p) => p.trim())
    .filter(Boolean);
  if (!parts.length) return "";
  return parts.map((p) => toTitleCaseWords(p)).join(" | ");
}

function karakwaqtLabelIsHarmful(label) {
  return KARAKWAQT_HARMFUL_LABELS.has(normalizeText(label));
}

function karakwaqtTextIsHarmful(text) {
  return String(text ?? "")
    .split(" | ")
    .map((p) => p.trim())
    .filter(Boolean)
    .some((p) => karakwaqtLabelIsHarmful(p));
}

function karakwaqtTextHasYogKarak(text) {
  return String(text ?? "")
    .split(" | ")
    .map((p) => normalizeText(p))
    .some((p) => p === "yog karak");
}

/** Karakwaqt column tint: green yog karak, red harmful labels. */
function karakwaqtCellColorKind(karakwaqtText) {
  if (karakwaqtTextIsHarmful(karakwaqtText)) return "enemy";
  if (karakwaqtTextHasYogKarak(karakwaqtText)) return "friend";
  return "";
}

/** Planets table cell text from structured ``planets_table`` rows. */
function planetsTableCellText(key, rowData) {
  const flags = rowData.flags || {};
  const status = rowData.status || {};
  if (key === "is_planet_in_6_8_12_house") {
    return flags.malefic_6_8_12 ?? rowData.malefic_6_8_12_display ?? rowData[key];
  }
  if (key === "benefic_position") {
    return flags.benefic_position ?? rowData.benefic_position ?? rowData[key] ?? "";
  }
  if (key === "is_planet_lagna_lord_enemy") {
    return flags.lagna_lord_enemy ?? rowData.is_planet_lagna_lord_enemy_display ?? rowData[key];
  }
  if (key === "is_planet_at_death_degree") {
    return flags.death_degree ?? rowData.is_planet_at_death_degree_display ?? rowData[key];
  }
  if (key === "planet_status_in_rashi") {
    return status.rashi ?? rowData.planet_status_in_rashi ?? rowData[key];
  }
  if (key === "planet_status_in_nakshatra") {
    return status.nakshatra ?? rowData.planet_status_in_nakshatra ?? rowData[key];
  }
  if (key === "karakwaqt") {
    return rowData.karakwaqt ?? rowData.planet_karakwaqt ?? "";
  }
  if (key === "dasha_age") {
    return rowData.dasha_age ?? formatDashaAgeDisplay(rowData.age) ?? "";
  }
  if (key === "aspected_by") {
    return formatAspectedByPlanets(rowData);
  }
  if (key === "house_lord") {
    return rowData.house_lord ?? rowData[key] ?? "";
  }
  if (key === "house_lord_strength") {
    if (rowData.house_lord_strength != null && String(rowData.house_lord_strength).trim()) {
      return rowData.house_lord_strength;
    }
    if (typeof rowData.house_lord_strength_percent === "number") {
      return `${rowData.house_lord_strength_percent}%`;
    }
    return "";
  }
  if (key === "house_status_strength") {
    if (rowData.house_status_strength != null && String(rowData.house_status_strength).trim()) {
      return rowData.house_status_strength;
    }
    if (typeof rowData.house_status_strength_percent === "number") {
      return `${rowData.house_status_strength_percent}%`;
    }
    return "";
  }
  if (key === "house_rashi") {
    const flat = rowData.house_rashi ?? rowData.rashi;
    if (flat != null && String(flat).trim()) {
      return String(flat).trim();
    }
    const hr = rowData.house?.rashi;
    if (hr && typeof hr === "object") {
      return formatRashiDisplayFromHouseMeta({
        rashi_index: hr.index,
        rashi_english: hr.english,
        rashi_sanskrit: hr.sanskrit
      });
    }
    return "";
  }
  return rowData[key];
}

function formatTableCellForDisplay(key, cell) {
  if (cell == null) return "";
  const text = String(cell);
  if (
    key === "is_planet_in_6_8_12_house" ||
    key === "malefic_6_8_12" ||
    key === "benefic_position" ||
    key === "is_planet_lagna_lord_enemy" ||
    key === "is_planet_at_death_degree" ||
    key === "malefic_6_8_12_display" ||
    key === "is_planet_lagna_lord_enemy_display" ||
    key === "is_planet_at_death_degree_display"
  ) {
    if (/^(yes|no)$/i.test(String(text).trim())) {
      return String(text).trim().toLowerCase() === "yes" ? "Yes" : "No";
    }
    if (key === "benefic_position") {
      const s = normalizeText(text);
      if (s === "trikona") return "Trikona";
      if (s === "kendra") return "Kendra";
      if (!s) return "—";
      return toTitleCaseWords(text);
    }
    return text;
  }
  if (key === "planet" || key === "house_lord") {
    if (!String(text).trim()) return key === "planet" ? "No planet" : "—";
    return toTitleCaseWords(text);
  }
  if (key === "planet_status_in_rashi" || key === "planet_status_in_nakshatra") {
    const s = normalizeText(text).replace(/_/g, " ");
    if (!s) return "—";
    if (s === "high") return "High";
    if (s === "low") return "Low";
    if (s === "own") return "Own";
    if (s === "mooltrikona" || s === "mool trikona" || s === "moolatrikona") {
      return "Mooltrikona";
    }
    if (s === "great friend") return "Great Friend";
    if (s === "great enemy") return "Great Enemy";
    if (s === "neutral") return "Neutral";
    return toTitleCaseWords(s);
  }
  if (
    key === "strength" ||
    key === "house_lord_strength" ||
    key === "house_lord" ||
    key === "house_rashi" ||
    key === "degree" ||
    key === "nakshatra" ||
    key === "navatara" ||
    key === "karakwaqt" ||
    key === "dasha_age"
  ) {
    if (!String(text).trim()) return "—";
  }
  if (key === "nakshatra") return formatNavataraName(text.replace(/\s*\(pada\s+\d+\)\s*$/i, ""));
  if (key === "navatara") return formatNavataraName(text);
  if (key === "karakwaqt") {
    return formatKarakwaqtPlainText(text);
  }
  if (key === "aspected_by") return formatAspectedByPlanets({ aspected_by: text });
  if (key === "ruling_planet") return toTitleCaseWords(dedupeCommaList(text));
  if (key === "lucky_day") return toTitleCaseWords(text);
  if (key === "divine_god" || key === "deity") return toTitleCaseWords(dedupeCommaList(text));
  if (key === "lucky_time") return formatLuckyTime(text);
  if (key === "mantra" || key === "remedy" || key === "directions" || key === "lunar_month" || key === "tithi") {
    return text;
  }
  if (key === "symbol" || key === "animal") return toTitleCaseWords(text);
  return text;
}

formatTableCellForDisplay = (function wrapFormatTableCellForDisplay(base) {
  return function (key, cell) {
    const value = base(key, cell);
    if (value == null || value === "" || value === "—" || value === "-") return value;
    if (
      key === "degree" ||
      key === "dasha_age" ||
      key === "lucky_time" ||
      key === "strength" ||
      key === "house_lord_strength" ||
      key === "mantra"
    ) {
      return value;
    }
    return chartText(value);
  };
})(formatTableCellForDisplay);

/** Normalize text for CSS class / comparison (lowercase, collapsed spaces). */
function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/** Chart shading scale from API ``strength_max`` (highest actual strength on the chart). */
function strengthMaxFromPayload(kundaliPayload) {
  const max = kundaliPayload?.strength_max;
  return typeof max === "number" && max > 0 ? max : null;
}

/** Fetch and cache full planet database JSON from API. */
async function ensurePlanetDatabase() {
  if (planetDatabase) return planetDatabase;
  if (!planetDatabasePromise) {
    planetDatabasePromise = loadPlanetDatabaseFromApi().finally(() => {
      planetDatabasePromise = null;
    });
  }
  return planetDatabasePromise;
}

async function loadPlanetDatabaseFromApi() {
  const path = C.API_PLANET_DATABASE_PATH;
  try {
    const payload =
      typeof SaptarishiAuth !== "undefined"
        ? await SaptarishiAuth.apiFetch(path)
        : await (async () => {
            const response = await fetch(`${getFlaskApiOrigin()}${path}`);
            const data = await parseApiJsonResponse(response);
            if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
            return data;
          })();
    planetDatabase = payload;
    planetFriendshipLookupCache = null;
    applyPlanetColorCodesFromDatabase(payload);
    return planetDatabase;
  } catch (err) {
    console.warn("planet-database unavailable:", err.message);
    return null;
  }
}

/** Parse ``#RRGGBB`` / ``#RGB`` into ``r, g, b`` for CSS ``rgba(var(--x), a)``. */
function hexColorToRgbChannels(hex) {
  const raw = String(hex || "").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    const r = parseInt(raw[0] + raw[0], 16);
    const g = parseInt(raw[1] + raw[1], 16);
    const b = parseInt(raw[2] + raw[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }
  return "";
}

/**
 * Apply ``planet_rules.color_codes`` from data.json as CSS variables
 * (``--planet-color-<color>`` hex from palette ``color`` field)
 * and index by ``column_name`` for per-column gating.
 */
function applyPlanetColorCodesFromDatabase(db) {
  const rows = db?.planet_rules?.color_codes;
  if (!Array.isArray(rows) || !rows.length || typeof document === "undefined") {
    planetColorCodesByColumnKey = null;
    return;
  }
  const root = document.documentElement;
  const byColumn = {};
  for (const row of rows) {
    const palette = String(row?.color || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");
    const code = String(row?.color_code || "").trim();
    const apply = String(row?.apply_rule || "yes").trim().toLowerCase();
    if (!palette || !code || apply === "no") continue;
    root.style.setProperty(`--planet-color-${palette}`, code);
    const rgb = hexColorToRgbChannels(code);
    if (rgb) root.style.setProperty(`--planet-color-${palette}-rgb`, rgb);

    const columnName = String(row?.column_name || "").trim().toLowerCase();
    if (!columnName) continue;
    const columnKey = C.COLOR_CODE_COLUMN_NAME_TO_KEY[columnName];
    if (!columnKey) continue;
    if (!byColumn[columnKey]) byColumn[columnKey] = {};
    byColumn[columnKey][palette] = code;
  }
  planetColorCodesByColumnKey = byColumn;
}

/** Map CSS cell kind → palette ``color`` (green / red / neutral). */
function cellKindToColorCodeId(kind) {
  const k = String(kind || "")
    .trim()
    .toLowerCase();
  if (k === "high" || k === "own" || k === "friend" || k === "great_friend") return "green";
  if (k === "low" || k === "enemy" || k === "great_enemy") return "red";
  if (k === "neutral") return "neutral";
  return "";
}

/**
 * True when ``color_codes.column_name`` allows this palette for the column.
 * If color_codes not loaded yet, allow (Python ``cell_styles`` already gated).
 */
function isPlanetCellColorAllowedForColumn(columnKey, colorKind) {
  if (!colorKind) return false;
  if (!planetColorCodesByColumnKey) return true;
  const allowed = planetColorCodesByColumnKey[columnKey];
  if (!allowed || !Object.keys(allowed).length) return false;
  const palette = cellKindToColorCodeId(colorKind);
  if (!palette) return false;
  if (allowed[palette]) return true;
  if (palette === "green" && allowed.green_text) return true;
  if (palette === "red" && allowed.red_text) return true;
  if (palette === "neutral" && (allowed.lord_neutral || allowed.black)) return true;
  return false;
}

/** Whether helpful/harmful navatara row tint is allowed for Nakshatra navatara column. */
function isNavataraRowColorAllowed(helpful) {
  return isPlanetCellColorAllowedForColumn("navatara", helpful ? "friend" : "enemy");
}

/** Lord Comparison tones gated by color_codes column_name ``Lord Comparison``. */
function isLordComparisonToneAllowed(tone) {
  if (!planetColorCodesByColumnKey) return true;
  const allowed = planetColorCodesByColumnKey.lord_comparison;
  if (!allowed || !Object.keys(allowed).length) return false;
  const t = String(tone || "")
    .trim()
    .toLowerCase();
  if (t === "plus") return Boolean(allowed.lord_plus || allowed.green);
  if (t === "minus") return Boolean(allowed.lord_minus || allowed.red);
  if (t === "neutral") return Boolean(allowed.lord_neutral || allowed.neutral);
  return true;
}

/** Parse API JSON; surface HTML error pages as a clear message. */
async function parseApiJsonResponse(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    const hint =
      `API returned HTML (HTTP ${response.status}). ` +
      `Restart the Flask container on port ${C.FLASK_PORT} after code updates.`;
    throw new Error(hint);
  }
}

function strengthPercentFromRow(row) {
  if (typeof row?.strength_percent === "number") return row.strength_percent;
  return null;
}

/** Map strength % to 0–1 chart shading using API ``strength_max``. */
function planetStrengthVisualVars(strengthPercent, strengthMax) {
  if (!(strengthMax > 0) || typeof strengthPercent !== "number") {
    return { intensity: 0 };
  }
  const pct = Math.max(0, strengthPercent);
  const intensity = Math.min(1, pct / strengthMax);
  return { intensity };
}

function applyPlanetStrengthStyle(el, strengthPercent, strengthMax) {
  if (!(strengthMax > 0) || typeof strengthPercent !== "number") {
    return;
  }
  const { intensity } = planetStrengthVisualVars(strengthPercent, strengthMax);
  el.style.setProperty("--planet-strength", String(intensity));
}

/** Lagna / ascendant row from ``planets[]`` (legacy top-level ``ascendant`` supported). */
function findAscendantPlanet(payload) {
  const planets = payload?.planets || [];
  const row = planets.find((p) => normalizeText(p?.name) === "ascendant");
  if (row) return row;
  return payload?.ascendant || null;
}

/** Whole-sign houses 1–12 from lagna (replaces ``houses_whole_sign`` in API). */
function wholeSignHousesFromPayload(payload) {
  const lagnaRi = findAscendantPlanet(payload)?.rashi_index;
  if (typeof lagnaRi !== "number" || lagnaRi < 0 || lagnaRi >= 12) {
    return {};
  }
  const eng = C.RASHI_IN_ENG || [];
  const out = {};
  for (let house = 1; house <= 12; house += 1) {
    const ri = (lagnaRi + house - 1) % 12;
    out[house] = {
      house,
      rashi_index: ri,
      rashi_english: eng[ri] || ""
    };
  }
  return out;
}

function planetHouseNumber(planet) {
  const h = planet?.house;
  if (h && typeof h === "object" && typeof h.number === "number") {
    return h.number;
  }
  return planet?.whole_sign_house;
}

/** Status columns use one intensity so Own/Friend/Enemy match across rashi and nakshatra. */
function applyPlanetStatusCellColorIntensity(el) {
  const intensity = C.PLANET_STATUS_COLOR_INTENSITY ?? 0.72;
  el.style.setProperty("--planet-strength", String(intensity));
}

function strengthToOpacity(row, strengthMax) {
  return planetStrengthVisualVars(strengthPercentFromRow(row), strengthMax).intensity;
}

/** Status kind for cell tint: high/low beat own/friend/enemy when combined. */
function planetStatusKind(status) {
  const s = normalizeText(status).replace(/_/g, " ");
  if (!s || s === "unknown" || s === "—") return "";
  if (s === "high" || /\bhigh\b/.test(s)) return "high";
  if (s === "low" || /\blow\b/.test(s)) return "low";
  if (s === "mooltrikona" || s === "mool trikona" || s === "moolatrikona") return "own";
  if (s === "own" || /\bown\b/.test(s)) return "own";
  if (/\bfriend\b/.test(s)) return "friend";
  if (/\benemy\b/.test(s)) return "enemy";
  return "";
}

/** Apply ``cell_styles`` color from API (kundali.py), gated by ``color_codes.column_name``. */
function applyPlanetTableCellStyle(td, colorKind, columnKey) {
  if (!colorKind) return;
  if (!isPlanetCellColorAllowedForColumn(columnKey, colorKind)) return;
  const yesNoCol =
    columnKey === "is_planet_in_6_8_12_house" ||
    columnKey === "benefic_position" ||
    columnKey === "is_planet_lagna_lord_enemy" ||
    columnKey === "is_planet_at_death_degree" ||
    columnKey === "navatara" ||
    columnKey === "karakwaqt";
  const extra = td.className ? `${td.className} ` : "";
  td.className =
    `${extra}${yesNoCol ? "planets-td-yesno" : "planets-td-status"} planet-cell planet-cell--${colorKind}`.trim();
  applyPlanetStatusCellColorIntensity(td);
}

/** Aspected By cell: each aspector tinted by natural friendship to the row planet. */
function appendPlanetsAspectedByCell(tr, rowData) {
  const td = document.createElement("td");
  td.className = "planets-td-aspected-by";
  const names = collectAspectedByPlanetKeys(rowData);
  if (!names.length) {
    td.textContent = "—";
    tr.appendChild(td);
    return;
  }

  const rowPlanet = normalizeText(rowData?.planet);
  names.forEach((name, index) => {
    if (index > 0) td.appendChild(document.createTextNode(", "));
    const english = toTitleCaseWords(name);
    const label = chartText(english);
    const delta = getIncomingAspectStrengthChangeForPlanet(rowData, name);
    const text = `${label}${formatStrengthPercentChangeInBrackets(delta)}`;
    const kind = friendshipKindForAspectedBy(rowData, name);
    if (!kind) {
      td.appendChild(document.createTextNode(text));
      return;
    }
    const otherNorm = normalizeText(name);
    const isGreatFriend = (Array.isArray(rowData?.great_friends) ? rowData.great_friends : [])
      .some((n) => normalizeText(n) === otherNorm);
    const isGreatEnemy = (Array.isArray(rowData?.great_enemies) ? rowData.great_enemies : [])
      .some((n) => normalizeText(n) === otherNorm);
    const span = document.createElement("span");
    span.className = `aspected-by-planet aspected-by-planet--${kind}`;
    span.textContent = text;
    const rowTitle = toTitleCaseWords(rowPlanet);
    if (isGreatFriend) {
      span.title = chartText(`${english} is a great friend (Adhi Mitra) of ${rowTitle}`);
    } else if (isGreatEnemy) {
      span.title = chartText(`${english} is a great enemy (Adhi Shatru) of ${rowTitle}`);
    } else if (kind === "friend") {
      span.title = chartText(`${english} is a natural friend of ${rowTitle}`);
    } else if (kind === "enemy") {
      span.title = chartText(`${english} is a natural enemy of ${rowTitle}`);
    } else {
      span.title = chartText(`${english} is natural neutral to ${rowTitle}`);
    }
    td.appendChild(span);
  });
  tr.appendChild(td);
}

/** True when API dumped a CSS hex (``#rgb`` / ``#rrggbb``). */
function isCssHexColor(value) {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value || "").trim());
}

/**
 * Chart planet color from API ``planet_status_color``.
 * Prefer dumped hex (``#2e7d32``); legacy kinds (high/friend/enemy) still map to classes.
 */
function planetChartStatusClass(planet) {
  const raw = String(planet?.planet_status_color || "").trim();
  if (isCssHexColor(raw)) return "";
  const kind = raw.toLowerCase();
  if (!kind) return "kundali-chart-planet--neutral";
  // Same allow-list as the Planet Strength column in planets_table.
  if (!isPlanetCellColorAllowedForColumn("strength", kind)) {
    return "kundali-chart-planet--neutral";
  }
  if (kind === "high") return "kundali-chart-planet--high";
  if (kind === "low") return "kundali-chart-planet--low";
  if (kind === "own") return "kundali-chart-planet--own";
  if (kind === "friend") return "kundali-chart-planet--friend";
  if (kind === "enemy") return "kundali-chart-planet--enemy";
  return "kundali-chart-planet--neutral";
}

/** Apply dumped hex fill or status class onto a chart planet ``tspan``. */
function applyPlanetChartColor(tspan, entry) {
  const raw = String(entry?.planet_status_color || "").trim();
  if (isCssHexColor(raw)) {
    tspan.setAttribute("class", "kundali-chart-planet");
    tspan.style.fill = raw;
    return;
  }
  const statusClass = planetChartStatusClass(entry);
  tspan.setAttribute(
    "class",
    statusClass ? `kundali-chart-planet ${statusClass}` : "kundali-chart-planet kundali-chart-planet--neutral"
  );
}

/** Color birth-chart rashi numbers from that house's lord strength. */
function applyChartHouseLordColor(el, cell) {
  if (!el) return;
  const raw = String(cell?.house_lord_status_color || "").trim();
  if (isCssHexColor(raw)) {
    el.style.fill = raw;
  }
}

function planetByNameFromPayload(payload, name) {
  const want = normalizeText(name);
  if (!want) return null;
  return (payload?.planets || []).find((p) => normalizeText(p?.name) === want) || null;
}

function houseLordStatusColorFromPayload(payload, rashiIndex) {
  const lords = C.RASHI_SIGN_LORD_IN_EN || [];
  if (typeof rashiIndex !== "number" || rashiIndex < 0 || rashiIndex >= lords.length) {
    return "";
  }
  const lord = planetByNameFromPayload(payload, lords[rashiIndex]);
  return String(lord?.planet_status_color || "").trim();
}

function stylePlanetTspan(tspan, entry, strengthMax) {
  applyPlanetChartColor(tspan, entry);
  applyPlanetStrengthStyle(tspan, entry.strength_percent, strengthMax);
}

function isChartYesFlag(value) {
  return normalizeText(value) === "yes";
}

function isChartPlanetCombust(entry) {
  if (isChartYesFlag(entry?.combustion) || isChartYesFlag(entry?.combust)) return true;
  const items = entry?.strength_adjustments?.by_column?.degree;
  if (!Array.isArray(items)) return false;
  return items.some((item) => normalizeText(item?.rule) === "combustion");
}

function chartPlanetDegreeInSign(p) {
  const phase = p?.sign_degree_phase;
  if (phase && typeof phase === "object") {
    const deg = phase.at_birth_degrees_in_sign;
    if (typeof deg === "number" && Number.isFinite(deg)) return deg;
  }
  if (typeof p?.degree_in_rashi === "number" && Number.isFinite(p.degree_in_rashi)) {
    return p.degree_in_rashi;
  }
  return null;
}

function formatChartPlanetDegree(deg) {
  if (typeof deg !== "number" || !Number.isFinite(deg)) return "";
  const rounded = Math.round(deg * 10) / 10;
  const body = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${body}°`;
}

function chartPlanetDignityKind(entry) {
  if (isChartYesFlag(entry?.exalted_sign)) return "exalted";
  const dignity = normalizeText(entry?.planet_dignity);
  if (dignity === "exalted") return "exalted";
  if (dignity === "debilitated") return "debilitated";
  const status = normalizeText(entry?.planet_status_in_rashi);
  if (status === "high") return "exalted";
  if (status === "low") return "debilitated";
  return "";
}

function isChartPlanetRetrograde(entry) {
  return (
    isChartYesFlag(entry?.retrograde) || Boolean(String(entry?.retrograde_mark || "").trim())
  );
}

function chartPlanetExponentParts(entry) {
  const parts = [];
  const degreeText = formatChartPlanetDegree(entry?.degree_in_sign);
  if (degreeText) {
    parts.push({
      text: degreeText,
      className: "kundali-chart-planet kundali-chart-planet-exponent kundali-chart-planet-degree",
      colorFromPlanet: true
    });
  }
  const dignity = chartPlanetDignityKind(entry);
  if (dignity === "exalted") {
    parts.push({
      text: isChartYesFlag(entry?.deep_exaltation) ? "⇑" : "↑",
      className:
        "kundali-chart-planet-exponent kundali-chart-planet-power kundali-chart-planet-power--exalted"
    });
  } else if (dignity === "debilitated") {
    parts.push({
      text: isChartYesFlag(entry?.deep_debilitation) ? "⇓" : "↓",
      className:
        "kundali-chart-planet-exponent kundali-chart-planet-power kundali-chart-planet-power--debilitated"
    });
  }
  const vargMark = String(entry?.vargottama_mark || "").trim();
  if (vargMark || isChartYesFlag(entry?.vargottama)) {
    parts.push({
      text: vargMark || "★",
      className:
        "kundali-chart-planet-exponent kundali-chart-planet-power kundali-chart-planet-power--vargottama"
    });
  }
  if (isChartPlanetCombust(entry)) {
    parts.push({
      text: "⊙",
      className:
        "kundali-chart-planet-exponent kundali-chart-planet-power kundali-chart-planet-power--combust"
    });
  }
  if (isChartPlanetRetrograde(entry)) {
    parts.push({
      text: "↺",
      className:
        "kundali-chart-planet-exponent kundali-chart-planet-power kundali-chart-planet-power--retro"
    });
  }
  return parts;
}

/** Nava-tara row shading depth from API ``auspicious`` (yes/no in data.json). */
function navataraIntensity(_navataraName, isHelpful) {
  return isHelpful ? 0.72 : 0.72;
}

function formatHouseForList(text) {
  return chartText(
    String(text ?? "")
      .split(",")
      .map((part) => toTitleCaseWords(part.trim()))
      .filter(Boolean)
      .join(", ")
  );
}

function houseFromTableRow(rowData) {
  const h = rowData?.house;
  if (h && typeof h === "object") {
    return { number: h.number, for: h.for };
  }
  return { number: rowData?.house, for: rowData?.house_for };
}

function appendPlanetsPlanetCell(tr, rowData, cellStyles) {
  const td = document.createElement("td");
  td.className = "planets-td-planet";
  const nameEl = document.createElement("div");
  nameEl.className = "planets-planet-name planets-strength-main";
  nameEl.textContent = formatTableCellForDisplay("planet", rowData.planet);
  td.appendChild(nameEl);

  const strengthText = planetsTableStrengthCellText(rowData);
  if (strengthText && strengthText !== "—") {
    const strengthEl = document.createElement("div");
    strengthEl.className = "planets-planet-strength planets-strength-main";
    strengthEl.textContent = strengthText;
    td.appendChild(strengthEl);
  }

  const verifyTitle = formatPlanetStrengthVerificationTitle(rowData);
  if (verifyTitle) td.title = verifyTitle;
  applyPlanetTableCellStyle(
    td,
    cellStyles?.strength || cellStyles?.planet || "",
    "strength"
  );
  tr.appendChild(td);
}

/** Degree column: degree, then the Baladi Avastha base (``Base 25 (Youth)``), then retro/combustion. */
function appendPlanetsDegreeCell(tr, rowData, cellStyles) {
  const td = document.createElement("td");
  const mainEl = document.createElement("div");
  mainEl.className = "planets-strength-main";
  mainEl.textContent = formatTableCellForDisplay("degree", rowData.degree) || "—";
  td.appendChild(mainEl);
  const baladiAvastha = String(rowData?.baladi_avastha || "").trim();
  if (baladiAvastha) {
    const bandEl = document.createElement("div");
    bandEl.className = "planets-planet-strength";
    bandEl.textContent = chartText(baladiAvastha);
    td.appendChild(bandEl);
  }
  for (const rule of getStrengthRulesForTableColumn(rowData, "degree")) {
    const line = document.createElement("div");
    line.className = "planets-strength-rule-line";
    line.textContent = formatStrengthRuleDisplayLabel(rule);
    appendStrengthPercentChangeLabel(line, rule.value);
    td.appendChild(line);
  }
  applyPlanetTableCellStyle(td, cellStyles?.degree || "", "degree");
  tr.appendChild(td);
}

function appendPlanetsConjunctionCell(tr, rowData) {
  const td = document.createElement("td");
  td.className = "planets-td-conjunction";
  const text = String(rowData?.planets_conjunction || "").trim();
  if (!text) {
    td.textContent = "—";
    tr.appendChild(td);
    return;
  }
  for (const line of text.split("\n").map((part) => part.trim()).filter(Boolean)) {
    const lineEl = document.createElement("div");
    lineEl.className = "planets-strength-main";
    const match = line.match(/^(.*?)\s*\(([+-]?\d+)\)$/);
    lineEl.textContent = chartText(match ? match[1] : line);
    if (match) appendStrengthPercentChangeLabel(lineEl, Number(match[2]));
    td.appendChild(lineEl);
  }
  tr.appendChild(td);
}

/** Nakshatra name + Nakshatra Status (with strength rules) in one cell. */
function appendPlanetsNakshatraCell(tr, rowData, cellStyles) {
  const td = document.createElement("td");
  td.className = "planets-td-nakshatra";

  const nameText =
    formatTableCellForDisplay("nakshatra", planetsTableCellText("nakshatra", rowData)) || "—";
  const nameEl = document.createElement("div");
  nameEl.className = "planets-nakshatra-name planets-strength-main";
  nameEl.textContent = nameText;
  td.appendChild(nameEl);

  for (const rule of getStrengthRulesForTableColumn(rowData, "nakshatra")) {
    const line = document.createElement("div");
    line.className = "planets-strength-rule-line";
    line.textContent = formatStrengthRuleDisplayLabel(rule);
    appendStrengthPercentChangeLabel(line, rule.value);
    td.appendChild(line);
  }

  const statusRaw = planetsTableCellText("planet_status_in_nakshatra", rowData);
  const statusText = formatTableCellForDisplay("planet_status_in_nakshatra", statusRaw);
  if (statusText && statusText !== "—") {
    appendPlanetsTableCellWithStrengthRules(
      td,
      rowData,
      "planet_status_in_nakshatra",
      statusText
    );
  }

  applyPlanetTableCellStyle(
    td,
    cellStyles?.planet_status_in_nakshatra || cellStyles?.nakshatra || "",
    "planet_status_in_nakshatra"
  );
  tr.appendChild(td);
}

/** Rashi status for a planet row; at the BPHS deep degree it reads Deep Exaltation / Deep Debilitation. */
function planetRashiStatusRaw(rowData) {
  if (isChartYesFlag(rowData?.deep_exaltation)) return "deep exaltation";
  if (isChartYesFlag(rowData?.deep_debilitation)) return "deep debilitation";
  return planetsTableCellText("planet_status_in_rashi", rowData);
}

/** House Rashi name + Rashi Status (with strength rules) in one cell. */
function appendPlanetsHouseRashiCell(tr, rowData, cellStyles) {
  const td = document.createElement("td");
  td.className = "planets-td-house-rashi";

  const rashiText =
    formatTableCellForDisplay("house_rashi", planetsTableCellText("house_rashi", rowData)) ||
    "—";
  const nameEl = document.createElement("div");
  nameEl.className = "planets-house-rashi-name planets-strength-main";
  nameEl.textContent = rashiText;
  td.appendChild(nameEl);

  const statusRaw = planetRashiStatusRaw(rowData);
  const statusText = formatTableCellForDisplay("planet_status_in_rashi", statusRaw);
  if (statusText && statusText !== "—") {
    appendPlanetsTableCellWithStrengthRules(
      td,
      rowData,
      "planet_status_in_rashi",
      statusText
    );
  }

  applyPlanetTableCellStyle(
    td,
    cellStyles?.planet_status_in_rashi || cellStyles?.house_rashi || "",
    "planet_status_in_rashi"
  );
  tr.appendChild(td);
}

/** House Lord name + House Lord Strength in one cell. */
function appendPlanetsHouseLordCell(tr, rowData, cellStyles, allRows) {
  const td = document.createElement("td");
  td.className = "planets-td-house-lord";

  const lordText =
    formatTableCellForDisplay("house_lord", planetsTableCellText("house_lord", rowData)) ||
    "—";
  const nameEl = document.createElement("div");
  nameEl.className = "planets-house-lord-name planets-strength-main";
  nameEl.textContent = lordText;
  td.appendChild(nameEl);

  const strengthText = houseLordStrengthCellText(rowData, allRows);
  if (strengthText && strengthText !== "—") {
    const strengthEl = document.createElement("div");
    strengthEl.className = "planets-house-lord-strength planets-strength-main";
    strengthEl.textContent = strengthText;
    td.appendChild(strengthEl);
  }

  applyPlanetTableCellStyle(
    td,
    houseLordStrengthColorKind(rowData, allRows) || cellStyles?.house_lord || "",
    "strength"
  );
  tr.appendChild(td);
}

function appendPlanetsHouseCell(tr, rowData) {
  const td = document.createElement("td");
  td.className = "planets-td-house";
  const { number: num, for: forRaw } = houseFromTableRow(rowData);
  const forText = formatHouseForList(forRaw);
  if (num != null && num !== "") {
    const numEl = document.createElement("div");
    numEl.className = "planets-house-num";
    numEl.textContent = String(num);
    const houseRule = getStrengthRulesForTableColumn(rowData, "house")[0];
    if (houseRule) appendStrengthPercentChangeLabel(numEl, houseRule.value);
    td.appendChild(numEl);
  }
  if (forText) {
    const forEl = document.createElement("div");
    forEl.className = "planets-house-for";
    forEl.textContent = forText;
    td.appendChild(forEl);
  }
  tr.appendChild(td);
}

function formatRashiDisplayFromHouseMeta(houseMeta) {
  const ri = houseMeta?.rashi_index;
  const eng = C.RASHI_IN_EN?.[ri] || houseMeta?.rashi_english || "";
  const sa = C.RASHI_IN_SANSKRIT?.[ri] || "";
  const enTitle = toTitleCaseWords(eng);
  if (!enTitle) return "—";
  return chartText(sa ? `${enTitle} (${toTitleCaseWords(sa)})` : enTitle);
}

/** Planets-table columns that show rule +/- (excluding total on Planet Strength). */
const KUNDALI_PLANETS_TABLE_COLUMNS_WITH_STRENGTH_BREAKDOWN = {
  planet_status_in_rashi: "planet_status_in_rashi",
  is_planet_lagna_lord_enemy: null,
  nakshatra: "nakshatra",
  planet_status_in_nakshatra: "planet_status_in_nakshatra",
  karakwaqt: "karakwaqt",
  is_planet_in_6_8_12_house: "is_planet_in_6_8_12_house",
  benefic_position: "benefic_position",
  graha_bala: "graha_bala",
  is_planet_at_death_degree: "is_planet_at_death_degree"
};

/** Planets table columns (keep in sync with kundali.html thead). */
const KUNDALI_PLANETS_TABLE_COLUMNS = [
  { key: "planet", header: "Planet" },
  { type: "aspected_by", header: "Aspected By" },
  { key: "planets_conjunction", header: "Conjunction" },
  { key: "nakshatra", header: "Nakshatra", qaKey: "nakshatra" },
  { type: "house", header: "In House" },
  { key: "house_rashi", header: "In House Rashi" },
  { key: "house_lord", header: "In House Lord" },
  { key: "dasha_age", header: "Mahadasha on Age" },
  { key: "karakwaqt", header: "Karakwaqt", qaKey: "karakwaqt" },
  { key: "is_planet_in_6_8_12_house", header: "Malefic 6/8/12", qaKey: "malefic_6_8_12" },
  { key: "benefic_position", header: "Benefic 1/5/9", qaKey: "benefic_position" },
  { key: "graha_bala", header: "Dig / Chesta Bala" },
  { key: "navatara", header: "Nakshatra navatara", qaKey: "nakshatra_navatara" },
  { key: "degree", header: "Degree" },
  { key: "is_planet_at_death_degree", header: "Death Degree", qaKey: "death_degree" },
  { key: "is_planet_lagna_lord_enemy", header: "Lagna Lord Enemy" }
];

const KUNDALI_PLANETS_HEADER_QA_KEYS = Object.fromEntries(
  KUNDALI_PLANETS_TABLE_COLUMNS.filter((col) => col.qaKey).map((col) => [col.header, col.qaKey])
);

const KUNDALI_PLANETS_TABLE_HEADERS = KUNDALI_PLANETS_TABLE_COLUMNS.map((col) => col.header);
const KUNDALI_PLANETS_TABLE_COLUMNS_WITHOUT_HOUSE = KUNDALI_PLANETS_TABLE_COLUMNS.filter(
  (col) => col.type !== "house"
);
const KUNDALI_PLANETS_GRID_TABLE_HEADERS = KUNDALI_PLANETS_TABLE_COLUMNS_WITHOUT_HOUSE.map(
  (col) => col.header
);

const KUNDALI_PLANET_STATUS_HEADING = "Planet Status";
const KUNDALI_HOUSE_STATUS_HEADING = "House Status";

/** Group ``planets_table`` rows by whole-sign house number (1–12). */
function groupPlanetsTableRowsByHouse(rows) {
  const byHouse = {};
  for (let house = 1; house <= 12; house += 1) byHouse[house] = [];
  for (const rowData of rows || []) {
    const houseNum = Number(houseFromTableRow(rowData).number);
    if (houseNum >= 1 && houseNum <= 12) byHouse[houseNum].push(rowData);
  }
  return byHouse;
}

/** Rows in this house that have a planet (same rows the full table shows). */
function housePlanetTableRows(houseRows) {
  return (houseRows || []).filter((row) => String(row?.planet || "").trim());
}

/** Same Planet Strength cell text as the full table view. */
function planetsTableStrengthCellText(rowData) {
  const direct = formatTableCellForDisplay(
    "strength",
    planetsTableCellText("strength", rowData)
  );
  if (direct && direct !== "—") return direct;
  const total = rowData?.strength_adjustments?.total;
  if (typeof total === "number" && Number.isFinite(total)) return `${total}%`;
  if (typeof rowData?.strength_percent === "number") return `${rowData.strength_percent}%`;
  return "—";
}

/** House Lord Strength from the row, or the lord planet's Planet Strength. */
function houseLordStrengthCellText(rowData, allRows) {
  const direct = formatTableCellForDisplay(
    "house_lord_strength",
    planetsTableCellText("house_lord_strength", rowData)
  );
  if (direct && direct !== "—") return direct;
  if (typeof rowData?.house_lord_strength_percent === "number") {
    return `${rowData.house_lord_strength_percent}%`;
  }
  const lordRow = planetTableRowByName(allRows, houseLordNameFromRow(rowData));
  return lordRow ? planetsTableStrengthCellText(lordRow) : "—";
}

/** Color kind for House Lord Strength (same palette as Planet Strength). */
function houseLordStrengthColorKind(rowData, allRows) {
  const direct = rowData?.cell_styles?.house_lord_strength;
  if (direct) return direct;
  const lordRow = planetTableRowByName(allRows, houseLordNameFromRow(rowData));
  return lordRow?.cell_styles?.strength || "";
}

/** Row that drives tile tint: first planet in this house, else the empty-house table row. */
function pickHouseTileRepresentativeRow(houseRows) {
  if (!Array.isArray(houseRows) || !houseRows.length) return null;
  const planetRows = housePlanetTableRows(houseRows);
  return planetRows[0] || houseRows[0] || null;
}

/** Display text for one ``planets_table`` column on a single row. */
function planetsTableRowDisplayForColumn(rowData, col) {
  if (col.key === "planet") {
    const text = formatTableCellForDisplay("planet", rowData.planet);
    if (isPlaceholderPlanetLabel(rowData.planet) || isPlaceholderPlanetLabel(text)) return "";
    const strength = planetsTableStrengthCellText(rowData);
    if (strength && strength !== "—") return `${text} (${strength})`;
    return text;
  }
  if (col.type === "house") {
    const { number: num, for: forRaw } = houseFromTableRow(rowData);
    const forText = formatHouseForList(forRaw);
    if (num != null && num !== "" && forText) return `${num} — ${forText}`;
    if (num != null && num !== "") return String(num);
    return forText;
  }
  if (col.type === "aspected_by") {
    const text = formatAspectedByPlanets(rowData);
    return text || "—";
  }
  if (col.key === "planets_conjunction") {
    return String(rowData?.planets_conjunction || "").trim() || "—";
  }
  if (col.key === "degree") {
    const deg = formatTableCellForDisplay("degree", rowData.degree) || "—";
    const band = String(rowData?.baladi_avastha || "").trim();
    return band ? `${deg}\n${band}` : deg;
  }
  if (col.key === "nakshatra") {
    const name =
      formatTableCellForDisplay("nakshatra", planetsTableCellText("nakshatra", rowData)) || "";
    const status = formatTableCellForDisplay(
      "planet_status_in_nakshatra",
      planetsTableCellText("planet_status_in_nakshatra", rowData)
    );
    if (name && status && status !== "—") return `${name} (${status})`;
    return name || status || "—";
  }
  if (col.key === "house_rashi") {
    const name =
      formatTableCellForDisplay("house_rashi", planetsTableCellText("house_rashi", rowData)) ||
      "";
    const status = formatTableCellForDisplay("planet_status_in_rashi", planetRashiStatusRaw(rowData));
    if (name && status && status !== "—") return `${name} (${status})`;
    return name || status || "—";
  }
  if (col.key === "house_lord") {
    const name =
      formatTableCellForDisplay("house_lord", planetsTableCellText("house_lord", rowData)) ||
      "";
    const strength = houseLordStrengthCellText(rowData);
    if (name && strength && strength !== "—") return `${name} (${strength})`;
    return name || strength || "—";
  }
  if (col.key === "strength") {
    return planetsTableStrengthCellText(rowData);
  }
  if (col.key === "house_lord_strength") {
    return houseLordStrengthCellText(rowData);
  }
  const key = col.key;
  const displayValue = planetsTableCellText(key, rowData);
  return formatTableCellForDisplay(key, displayValue);
}

/** Combine column values for all planets sitting in one house. */
function houseColumnDisplayForRows(houseRows, col) {
  const rows = Array.isArray(houseRows) ? houseRows : [];
  const planetRows = housePlanetTableRows(rows);
  const sourceRows = planetRows.length ? planetRows : rows.slice(0, 1);
  if (col.key === "planet") {
    const names = planetRows
      .map((row) => formatTableCellForDisplay("planet", row.planet))
      .filter((name) => !isPlaceholderPlanetLabel(name));
    return names.length ? names.join(", ") : "—";
  }
  if (col.key === "strength") {
    if (!planetRows.length) return "—";
    if (planetRows.length === 1) return planetsTableStrengthCellText(planetRows[0]);
    return planetRows
      .map((row) => {
        const name = formatTableCellForDisplay("planet", row.planet);
        return `${name}: ${planetsTableStrengthCellText(row)}`;
      })
      .join("\n");
  }
  if (col.key === "house_lord_strength") {
    const sample = sourceRows[0];
    return sample ? houseLordStrengthCellText(sample, rows) : "—";
  }
  const values = sourceRows
    .map((row) => planetsTableRowDisplayForColumn(row, col))
    .filter((value) => value && value !== "—");
  if (!values.length) return "—";
  return [...new Set(values)].join(", ");
}

/** House Status tile %: lord + aspector + sitting (from API). */
function formatHouseTileStrengthPercent(houseRows, allRows) {
  const sample = Array.isArray(houseRows) && houseRows.length ? houseRows[0] : null;
  if (!sample) return "—";
  const direct = formatTableCellForDisplay(
    "house_status_strength",
    planetsTableCellText("house_status_strength", sample)
  );
  if (direct && direct !== "—") return direct;
  if (typeof sample.house_status_strength_percent === "number") {
    return `${sample.house_status_strength_percent}%`;
  }
  return houseLordStrengthCellText(sample, allRows || houseRows);
}

/** Header equation: ``Sun 135 + Mars 66 + Jupiter 185 = 386%``. */
function formatHouseStatusStrengthBreakdown(houseRows) {
  const sample = Array.isArray(houseRows) && houseRows.length ? houseRows[0] : null;
  const bd = sample?.house_status_strength_breakdown;
  if (!bd || typeof bd !== "object") return "";

  const parts = [];
  const lordName = String(bd.house_lord || "").trim();
  const lordPct = bd.house_lord_strength_percent;
  if (lordName && typeof lordPct === "number") {
    parts.push(`${toTitleCaseWords(lordName)} ${lordPct}`);
  }
  for (const row of Array.isArray(bd.aspected_by) ? bd.aspected_by : []) {
    const display = String(row?.display || "").trim();
    if (display) {
      parts.push(display);
      continue;
    }
    const name = String(row?.planet || "").trim();
    const pct = row?.strength_percent;
    if (name && typeof pct === "number") {
      parts.push(`${toTitleCaseWords(name)} ${pct}`);
    }
  }
  for (const row of Array.isArray(bd.sitting) ? bd.sitting : []) {
    const name = String(row?.planet || "").trim();
    const pct = row?.strength_percent;
    if (name && typeof pct === "number") {
      parts.push(`${toTitleCaseWords(name)} ${pct}`);
    }
  }
  const total =
    typeof bd.total_percent === "number"
      ? bd.total_percent
      : typeof sample.house_status_strength_percent === "number"
        ? sample.house_status_strength_percent
        : null;
  if (!parts.length || total == null) return "";
  const joined = parts.join(" + ");
  const houseDivisor = Number(bd.house_divisor);
  if (
    houseDivisor > 1 &&
    typeof bd.sum_percent === "number" &&
    Number.isFinite(bd.sum_percent)
  ) {
    return `${joined} = ${bd.sum_percent} ÷ ${houseDivisor} = ${total}%`;
  }
  return `${joined} = ${total}%`;
}

/** Color kind for House Status tile: same as that house lord's planet strength. */
function houseStatusStrengthColorKind(rowData, allRows) {
  const direct = rowData?.cell_styles?.house_status_strength;
  if (direct) return direct;
  return houseLordStrengthColorKind(rowData, allRows);
}

/** Apply house-status strength tint onto a house tile button. */
function applyHousePlanetsTileStyle(btn, representativeRow, allRows) {
  if (!btn || !representativeRow) return;
  const colorKind = houseStatusStrengthColorKind(representativeRow, allRows);
  applyPlanetTableCellStyle(btn, colorKind, "strength");
}

/** Apply planet strength tint onto a planet status tile button. */
function applyPlanetStatusTileStyle(btn, rowData) {
  if (!btn || !rowData) return;
  applyPlanetTableCellStyle(btn, rowData?.cell_styles?.strength || "", "strength");
}

/** True for a blank house row, in English or Hindi. */
function isPlaceholderPlanetLabel(text) {
  const key = normalizeText(text);
  return !key || key === "no planet" || key === "कोई ग्रह नहीं";
}

/** Planet rows only (skip empty-house placeholder rows), strongest first. */
function listPlanetStatusRows(rows) {
  const order = C.PLANET_DISPLAY_ORDER || C.VIMSHOTTARI_PLANET_ORDER || [];
  const rank = new Map(order.map((p, i) => [normalizeText(p), i]));
  return (Array.isArray(rows) ? rows : [])
    .filter((row) => !isPlaceholderPlanetLabel(row?.planet))
    .sort((a, b) => {
      const ds = planetRowStrengthSortValue(b) - planetRowStrengthSortValue(a);
      if (ds !== 0) return ds;
      const dn = (Number(b?.naisargika_bala) || 0) - (Number(a?.naisargika_bala) || 0);
      if (dn !== 0) return dn;
      const ak = normalizeText(a?.planet);
      const bk = normalizeText(b?.planet);
      return (rank.get(ak) ?? 99) - (rank.get(bk) ?? 99);
    });
}

function planetRowStrengthSortValue(row) {
  if (typeof row?.strength_percent === "number" && Number.isFinite(row.strength_percent)) {
    return row.strength_percent;
  }
  const total = row?.strength_adjustments?.total;
  if (typeof total === "number" && Number.isFinite(total)) return total;
  const n = Number.parseInt(String(planetsTableStrengthCellText(row) || "").replace(/%/g, ""), 10);
  return Number.isFinite(n) ? n : Number.NEGATIVE_INFINITY;
}

function formatPlanetStatusTileSubtitle(rowData) {
  // Backend ``planets_table[].for`` is already top planet significations (~12 words).
  return formatHouseForList(rowData?.for || "");
}

function planetStatusTileIsAdverse(rowData) {
  if (!rowData) return false;
  if (isAdversePlanetColorKind(rowData?.cell_styles?.strength)) return true;
  const text = planetsTableStrengthCellText(rowData);
  const n = Number.parseInt(String(text).replace(/%/g, ""), 10);
  return Number.isFinite(n) && n < 0;
}

function remedyPageHref() {
  if (window.SaptarishiNativeApp?.pageHref) {
    return window.SaptarishiNativeApp.pageHref("remedy.html");
  }
  const prefix = C.DEPLOY_PREFIX || "";
  if (/\/frontend\/html\//i.test(window.location.pathname)) {
    return `${prefix}/frontend/html/remedy.html`;
  }
  return (C.PAGE_FILE_TO_PATH && C.PAGE_FILE_TO_PATH["remedy.html"]) || `${prefix}/frontend/html/remedy.html`;
}

function getCurrentBirthDetailsForRemedy() {
  if (typeof window.SaptarishiKundaliPage?.getMainBirthInput === "function") {
    const input = window.SaptarishiKundaliPage.getMainBirthInput();
    if (input && (input.date || input.time || input.place || input.name)) return input;
  }
  return {
    name: birthName?.value?.trim() || "",
    date: birthDate?.value?.trim() || "",
    time: birthTime?.value?.trim() || "",
    place: getBirthPlaceFromKundaliForm(),
    save: false
  };
}

function openRemedyForCurrentBirth(options = {}) {
  const birth = getCurrentBirthDetailsForRemedy();
  if (window.SaptarishiNativeApp?.setActiveChart && birth?.date && birth?.time && birth?.place) {
    window.SaptarishiNativeApp.setActiveChart(birth);
  }
  const params = new URLSearchParams();
  if (birth?.date) params.set("date", birth.date);
  if (birth?.time) params.set("time", birth.time);
  if (birth?.place) params.set("place", birth.place);
  if (birth?.name) params.set("name", birth.name);
  params.set("save", "0");
  params.set("run", "1");
  const planet = String(options.planet || "").trim();
  const house = String(options.house || "").trim();
  const dosh = String(options.dosh || "").trim();
  if (planet) params.set("planet", planet);
  if (house) params.set("house", house);
  if (dosh) params.set("dosh", dosh);
  const qs = params.toString();
  window.location.href = qs ? `${remedyPageHref()}?${qs}` : remedyPageHref();
}

function appendAdverseSheetRemedyHint(sheet, options = {}) {
  if (!sheet) return;
  const kind = String(options.kind || "").trim().toLowerCase();
  const label = String(options.label || "").trim();
  const wrap = document.createElement("div");
  wrap.className = "house-planets-sheet__remedy";

  const text = document.createElement("p");
  text.className = "house-planets-sheet__remedy-text";
  if (kind === "planet" && label) {
    bindUiFmt(text, "kundali.remedyPlanet", { label });
  } else if (kind === "house") {
    bindUiFmt(text, "kundali.remedyHouse", { label: label || uiText("kundali.thisHouse") });
  } else if (kind === "dosh" && label) {
    const shown = window.SaptarishiI18n && window.SaptarishiI18n.doshName
      ? window.SaptarishiI18n.doshName(label)
      : label;
    bindUiFmt(text, "kundali.remedyDosh", { label: shown });
  } else {
    bindUiText(text, "kundali.remedyGeneric");
  }

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "house-planets-sheet__remedy-btn";
  bindUiText(btn, "kundali.openRemedy");
  btn.setAttribute("data-i18n-aria", "kundali.openRemedyAria");
  btn.setAttribute("aria-label", uiText("kundali.openRemedyAria"));
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openRemedyForCurrentBirth({
      planet: options.planet || "",
      house: options.house || "",
      dosh: options.dosh || ""
    });
  });

  wrap.append(text, btn);
  sheet.appendChild(wrap);
}

function createPlanetStatusSheetElement(rowData, allRows, descriptions) {
  const sheet = document.createElement("div");
  sheet.className = "house-planets-sheet planet-status-sheet";

  const head = document.createElement("div");
  head.className = "house-planets-sheet__head";

  const title = document.createElement("div");
  title.className = "house-planets-sheet__title";
  const planetLabel = document.createElement("strong");
  const planetName = formatTableCellForDisplay("planet", rowData?.planet) || "Planet";
  planetLabel.textContent = planetName;
  title.appendChild(planetLabel);
  head.appendChild(title);

  const strengthText = planetsTableStrengthCellText(rowData);
  if (strengthText && strengthText !== "—") {
    const pct = document.createElement("span");
    pct.className = "house-planets-sheet__pct";
    pct.textContent = strengthText;
    head.appendChild(pct);
  }
  const splitText = formatPlanetStrengthSplitText(rowData);
  if (splitText) {
    const split = document.createElement("div");
    split.className = "house-planets-sheet__split";
    split.textContent = splitText;
    head.appendChild(split);
  }

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap house-planets-sheet__table-wrap";
  const table = document.createElement("table");
  table.className = "navatara-data-table kundali-table house-planets-sheet__table";
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const label of KUNDALI_PLANETS_GRID_TABLE_HEADERS) {
    headerRow.appendChild(createPlanetsTableHeaderCell(label));
  }
  thead.appendChild(headerRow);
  const tbody = document.createElement("tbody");
  renderPlanetsTableWithColors(tbody, [rowData], { allRows, hideHouseColumn: true });
  table.append(thead, tbody);
  tableWrap.appendChild(table);

  sheet.append(head, tableWrap);

  const desc = document.createElement("div");
  desc.className = "house-planets-sheet__desc";
  desc.setAttribute("aria-label", `${planetName} reading`);
  if (renderPlanetGridDescription(desc, descriptions, rowData?.planet)) {
    sheet.appendChild(desc);
  }

  return sheet;
}

/** Render planet square tiles (Planet Status view). */
function renderPlanetStatusTiles(container, rows, options = {}) {
  if (!container) return;
  container.innerHTML = "";
  container.classList.remove("tiles-all-expanded");
  const allRows = Array.isArray(rows) ? rows : [];
  const planetRows = listPlanetStatusRows(allRows);
  const descriptions = options.descriptions || null;
  const tileToggle = {
    buttonSelector: ".house-planets-tile-btn",
    activeClass: "house-planets-tile-btn--active"
  };
  if (!planetRows.length) {
    mountTilesExpandAll(container.previousElementSibling, container, tileToggle);
    return;
  }

  for (const rowData of planetRows) {
    const planetKey = normalizeText(rowData?.planet);
    const planetName = formatTableCellForDisplay("planet", rowData?.planet) || planetKey;
    const strengthText = planetsTableStrengthCellText(rowData);
    const subtitle = formatPlanetStatusTileSubtitle(rowData);

    const wrap = document.createElement("div");
    wrap.className = "house-planets-tile-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "house-planets-tile-btn";
    btn.dataset.planet = planetKey;
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-expanded", "false");
    btn.title = [planetName, subtitle, strengthText].filter(Boolean).join(" · ");
    applyPlanetStatusTileStyle(btn, rowData);

    const numEl = document.createElement("span");
    numEl.className = "house-planets-tile-btn__num";
    numEl.textContent = planetName;
    btn.appendChild(numEl);

    if (subtitle) {
      const forEl = document.createElement("span");
      forEl.className = "house-planets-tile-btn__for";
      forEl.textContent = subtitle;
      btn.appendChild(forEl);
    }

    if (strengthText && strengthText !== "—") {
      const pctEl = document.createElement("span");
      pctEl.className = "house-planets-tile-btn__pct";
      pctEl.textContent = strengthText;
      btn.appendChild(pctEl);
    }

    const panel = document.createElement("div");
    panel.className = "house-planets-tile-panel";
    panel.hidden = true;
    const sheet = createPlanetStatusSheetElement(rowData, allRows, descriptions);
    if (planetStatusTileIsAdverse(rowData)) {
      appendAdverseSheetRemedyHint(sheet, {
        kind: "planet",
        label: planetName,
        planet: planetKey
      });
    }
    panel.appendChild(sheet);

    wrap.append(btn, panel);
    container.appendChild(wrap);
  }

  bindExclusiveTilePanels(container, tileToggle);
  mountTilesExpandAll(container.previousElementSibling, container, tileToggle);
}

/** Show planet and house status tiles together (planet block first). */
function applyKundaliPlanetsView(fromEl) {
  const sections = fromEl
    ? [fromEl.closest?.(".planets-status-section") || fromEl].filter(Boolean)
    : Array.from(document.querySelectorAll(".planets-status-section"));
  for (const section of sections) {
    if (!section?.querySelector) continue;
    const houseTiles = section.querySelector(".house-planets-tiles:not(.planet-status-tiles)");
    const planetTiles = section.querySelector(".planet-status-tiles");
    const tableWrap = section.querySelector(".planets-table-wrap");
    if (houseTiles) {
      houseTiles.hidden = houseTiles.childElementCount === 0;
    }
    if (planetTiles) {
      planetTiles.hidden = planetTiles.childElementCount === 0;
    }
    if (tableWrap) tableWrap.hidden = true;
  }
}

function createHouseSheetPlanetTableElement(rowData, allRows, houseAspectedBy = null) {
  if (!rowData) return null;
  const tableRow = withHouseAspectedBy(rowData, houseAspectedBy) || rowData;
  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap house-planets-sheet__table-wrap";
  const table = document.createElement("table");
  table.className = "navatara-data-table kundali-table house-planets-sheet__table";
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const label of KUNDALI_PLANETS_GRID_TABLE_HEADERS) {
    headerRow.appendChild(createPlanetsTableHeaderCell(label));
  }
  thead.appendChild(headerRow);
  const tbody = document.createElement("tbody");
  renderPlanetsTableWithColors(tbody, [tableRow], {
    hideHouseColumn: true,
    allRows: Array.isArray(allRows) ? allRows : []
  });
  table.append(thead, tbody);
  tableWrap.appendChild(table);
  return tableWrap;
}

/** House-level aspectors: prefer house_grid_descriptions columns, then planets_table row. */
function houseAspectedByFromHouseContext(houseRows, descriptions, houseNum) {
  const entry = houseGridDescriptionEntry(descriptions, houseNum);
  const cols = entry?.columns?.aspected_by;
  if (Array.isArray(cols) && cols.length) {
    const planets = cols.map((name) => normalizeText(name)).filter(Boolean);
    if (planets.length) {
      return {
        planets,
        text: cols.map((name) => toTitleCaseWords(name)).join(", ")
      };
    }
  }
  const sample = (Array.isArray(houseRows) ? houseRows : []).find(Boolean);
  if (sample) {
    const planets = collectAspectedByPlanetKeys(sample);
    if (planets.length) {
      return {
        planets,
        text: String(sample.aspected_by || "").trim() || formatAspectedByPlanets(sample)
      };
    }
  }
  return { planets: [], text: "" };
}

/** Overlay this house's aspectors onto a table row (house lord may sit elsewhere). */
function withHouseAspectedBy(rowData, houseAspect) {
  if (!rowData || !houseAspect?.planets?.length) return rowData;
  return {
    ...rowData,
    aspected_by_planets: [...houseAspect.planets],
    aspected_by: houseAspect.text || formatAspectedByPlanets({
      aspected_by_planets: houseAspect.planets
    })
  };
}

function renderStatusGridDescriptionSections(descEl, entry, options = {}) {
  if (!entry || typeof entry !== "object") return false;
  const sections = Array.isArray(entry.sections) ? entry.sections : [];
  const allRows = Array.isArray(options.allRows) ? options.allRows : [];
  const houseAspect = options.houseAspectedBy || null;
  if (sections.length) {
    for (const section of sections) {
      if (!section || typeof section !== "object") continue;
      if (section.kind === "planet") {
        const wrap = document.createElement("div");
        wrap.className = "house-planets-sheet__planet-read";
        const role = normalizeText(section.role);
        const isAspect = role === "aspect" || role === "aspected" || role === "aspected planet";
        const hideStatusTitle = isAspect || role === "sitting in this house";
        if (!hideStatusTitle) {
          const title = document.createElement("p");
          title.className = "house-planets-sheet__planet-read-title";
          title.textContent = chartText(String(section.title || "").trim());
          if (title.textContent) wrap.appendChild(title);
        }
        // One-row table after status title / before Pros-Cons (house lord + sitting planets).
        // Aspected By = who aspects *this house* (not the lord's own house).
        if (role === "house lord" || role === "sitting in this house") {
          const planetRow = planetTableRowByName(allRows, section.planet);
          const tableEl = createHouseSheetPlanetTableElement(planetRow, allRows, houseAspect);
          if (tableEl) wrap.appendChild(tableEl);
        }
        appendHouseDescriptionLabeledList(
          wrap,
          planetProsConsHeading(section, "pros"),
          section.pros,
          "pros"
        );
        appendHouseDescriptionLabeledList(
          wrap,
          planetProsConsHeading(section, "cons"),
          section.cons,
          "cons"
        );
        if (wrap.children.length) descEl.appendChild(wrap);
        continue;
      }
      if (section.kind === "detail") {
        const label = String(section.label || "").trim();
        const text = String(section.text || "").trim();
        if (!text) continue;
        const p = document.createElement("p");
        p.className = "house-planets-sheet__detail";
        if (label && text.toLowerCase().startsWith(`${label.toLowerCase()}:`)) {
          const strong = document.createElement("strong");
          strong.textContent = chartText(`${label}:`);
          p.appendChild(strong);
          p.appendChild(document.createTextNode(chartText(text.slice(label.length + 1))));
        } else {
          p.textContent = chartText(text);
        }
        descEl.appendChild(p);
        continue;
      }
      const text = String(section.text || "").trim();
      if (!text || isHouseRelatesLine(text)) continue;
      const p = document.createElement("p");
      if (section.kind === "themes") p.className = "house-planets-sheet__themes";
      if (section.kind === "intro") p.className = "house-planets-sheet__intro";
      p.textContent = chartText(text);
      descEl.appendChild(p);
    }
    return descEl.children.length > 0;
  }
  const paragraphs = Array.isArray(entry.paragraphs)
    ? entry.paragraphs.map((t) => String(t || "").trim()).filter(Boolean)
    : [];
  for (const text of paragraphs) {
    if (isHouseRelatesLine(text)) continue;
    const p = document.createElement("p");
    p.textContent = chartText(text);
    descEl.appendChild(p);
  }
  return paragraphs.length > 0;
}

function planetGridDescriptionEntry(descriptions, planetName) {
  const block = descriptions && typeof descriptions === "object" ? descriptions : null;
  if (!block || block.error) return null;
  const key = normalizeText(planetName);
  if (!key) return null;
  if (block[key] && typeof block[key] === "object") return block[key];
  for (const [name, entry] of Object.entries(block)) {
    if (normalizeText(name) === key && entry && typeof entry === "object") return entry;
  }
  return null;
}

function renderPlanetGridDescription(descEl, descriptions, planetName) {
  const entry = planetGridDescriptionEntry(descriptions, planetName);
  return renderStatusGridDescriptionSections(descEl, entry);
}

function houseGridDescriptionEntry(descriptions, houseNum) {
  const block = descriptions && typeof descriptions === "object" ? descriptions : null;
  if (!block) return null;
  return block[String(houseNum)] || block[houseNum] || null;
}

function houseGridDescriptionParagraphs(descriptions, houseNum) {
  const entry = houseGridDescriptionEntry(descriptions, houseNum);
  if (!entry) return [];
  if (Array.isArray(entry.paragraphs)) {
    return entry.paragraphs.map((part) => String(part || "").trim()).filter(Boolean);
  }
  const text = String(entry.text || "").trim();
  return text ? [text] : [];
}

function planetProsConsHeading(section, kind) {
  const fromApi = String(
    (kind === "cons" ? section?.cons_heading : section?.pros_heading) || ""
  ).trim();
  if (fromApi) return fromApi;
  const planet = String(section?.planet || "").trim();
  const word = kind === "cons" ? "Cons" : "Pros";
  return planet ? `${planet} Planet ${word} in your kundali` : `${word}:`;
}

/** Yoga and dosha lines are listed in their own sections, so skip them here. */
function isPlanetFormedMatchLine(item) {
  const text = item && typeof item === "object" && !Array.isArray(item)
    ? String(item.text || "")
    : String(item || "");
  return /^.+\sforms\s.+\.?$/i.test(text.trim());
}

/**
 * A line is shown only with its Impact. The backend sends ``impact`` only when at least two
 * different books state the result and their conditions hold in this chart; nothing is counted here.
 */
function hasBookResult(item) {
  if (!item || typeof item !== "object" || Array.isArray(item) || isPlanetFormedMatchLine(item)) return false;
  return Boolean(String(item.impact || "").trim());
}

function appendHouseDescriptionLabeledList(parent, label, allItems, kind) {
  const items = (Array.isArray(allItems) ? allItems : []).filter(hasBookResult);
  if (!items.length) return;
  const wrap = document.createElement("div");
  wrap.className = "house-planets-sheet__pc";
  const heading = document.createElement("strong");
  const tone = normalizeText(kind || label).replace(/:$/, "");
  heading.className = "house-planets-sheet__pc-label";
  if (tone === "pros") heading.classList.add("house-planets-sheet__pc-label--pros");
  if (tone === "cons") heading.classList.add("house-planets-sheet__pc-label--cons");
  if (/^(positive|negative) impact on /i.test(String(label || "").trim())) {
    heading.classList.add("house-planets-sheet__pc-label--impact");
  }
  heading.textContent = chartText(label);
  const list = document.createElement("ol");
  list.className = "house-planets-sheet__pc-list";
  for (const item of items) {
    const li = document.createElement("li");
    const rendered = appendProsConsLineContent(li, item);
    if (rendered) list.appendChild(li);
  }
  if (!list.children.length) return;
  wrap.append(heading, list);
  parent.appendChild(wrap);
}

function isHouseRelatesLine(text) {
  return /^The \d+(?:st|nd|rd|th) house relates to /i.test(String(text || "").trim());
}

function appendSourceBookTitle(title, source, index) {
  const label = document.createElement("span");
  label.className = "house-planets-sheet__source-book-no";
  label.textContent = `${chartText("Book")} ${index + 1}: `;
  title.appendChild(label);
  const hi = summaryLangHi();
  const book = String((hi && source.book_hi) || source.book || "").trim();
  const quoting = String((hi && source.quoting_hi) || source.quoting || "").trim();
  const bits = [];
  if (book) bits.push(quoting ? `${book} (${chartText("quoting")} ${quoting}).` : `${book}.`);
  const chapter = sourceLocatorText(source.chapter);
  const page = sourceLocatorText(source.page);
  const shloka = sourceLocatorText(source.verse);
  if (chapter) bits.push(`${chartText("Chapter")}. ${chapter}.`);
  if (shloka) bits.push(`${chartText("Shloka")}. ${shloka}.`);
  if (page) bits.push(`${chartText("Page")}. ${page}.`);
  if (!bits.length) return;
  const value = document.createElement("span");
  value.className = "house-planets-sheet__source-book-value";
  value.textContent = bits.join(" ");
  title.appendChild(value);
}

/** Hindi hides worded locators ("part ii ch vi …"); numbers and PDF pages stay. */
function sourceLocatorText(value) {
  const text = String(value || "").trim();
  if (!text || !summaryLangHi()) return text;
  const pdf = text.match(/^pdf\s*(\d+)$/i);
  if (pdf) return `${pdf[1]} (पीडीएफ)`;
  return /[A-Za-z]/.test(text) ? "" : text;
}

function sourceBookDetails(source) {
  const bits = [];
  if (summaryLangHi() && source.citation_hi) {
    bits.push(`${String(source.citation_hi).trim()}।`);
    const paragraphNo = sourceLocatorText(source.paragraph_number);
    if (paragraphNo) bits.push(`${chartText("Paragraph")}. ${paragraphNo}.`);
    return bits.join(" ");
  }
  const citation = String(source.citation || "").trim();
  const version = String(source.version || "").trim();
  if (version && (!citation || !citation.toLowerCase().includes(version.toLowerCase()))) {
    bits.push(version);
  }
  if (citation) bits.push(citation.endsWith(".") ? citation : `${citation}.`);
  const paragraphNo = String(source.paragraph_number || "").trim();
  if (paragraphNo) bits.push(`${chartText("Paragraph")}. ${paragraphNo}.`);
  return bits.join(" ");
}

function appendBookDetails(title, details) {
  const full = String(details || "").trim();
  if (!full) return;
  const words = full.split(/\s+/).filter(Boolean);
  title.appendChild(document.createTextNode(" "));
  if (words.length <= 2) {
    const value = document.createElement("span");
    value.className = "house-planets-sheet__source-details";
    value.textContent = full;
    title.appendChild(value);
    return;
  }
  const short = `${words[0]} ${words[1]}....`;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "house-planets-sheet__source-details";
  btn.setAttribute("aria-expanded", "false");
  const paint = (open) => {
    btn.textContent = open ? full : short;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  };
  paint(false);
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    paint(btn.getAttribute("aria-expanded") !== "true");
  });
  title.appendChild(btn);
}

function sourceNote(label, text) {
  const note = String(text || "").trim();
  if (!note) return null;
  const line = document.createElement("div");
  line.className = "house-planets-sheet__source-note";
  const name = document.createElement("span");
  name.className = "house-planets-sheet__source-kicker";
  name.textContent = chartText(label);
  const body = document.createElement("span");
  body.className = "house-planets-sheet__source-body";
  body.textContent = note;
  line.append(name, body);
  return line;
}

/** ``key`` of a book result in the language of the page; English when there is no Hindi for it. */
function hindiOrEnglish(entry, key) {
  const hindi = summaryLangHi() ? String(entry[`${key}_hi`] || "").trim() : "";
  return hindi || String(entry[key] || "").trim();
}

/** Book, version, author and publisher, page, paragraph, the line, and the full paragraph. */
function appendProsConsSources(li, item) {
  const sources = item && typeof item === "object" && !Array.isArray(item) ? item.sources : null;
  if (!Array.isArray(sources) || !sources.length) return;
  const wrap = document.createElement("div");
  wrap.className = "house-planets-sheet__sources";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "house-planets-sheet__sources-toggle";
  toggle.setAttribute("aria-expanded", "false");
  const count = Number.isInteger(item.books_count) ? item.books_count : sources.length;
  toggle.textContent = chartText(
    count === 1 ? "Sources of Truth · From 1 book" : `Sources of Truth · From ${count} books`
  );
  const body = document.createElement("div");
  body.className = "house-planets-sheet__sources-body";
  body.hidden = true;
  toggle.addEventListener("click", () => {
    const open = body.hidden;
    body.hidden = !open;
    wrap.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  wrap.append(toggle, body);
  sources.forEach((source, index) => {
    if (!source || typeof source !== "object") return;
    const block = document.createElement("div");
    block.className = "house-planets-sheet__source";
    const title = document.createElement("div");
    title.className = "house-planets-sheet__source-title";
    appendSourceBookTitle(title, source, index);
    appendBookDetails(title, sourceBookDetails(source));
    block.appendChild(title);
    const hi = summaryLangHi();
    const original = String(source.original || "").trim();
    const printedOnly = hi && original && original !== String(source.paragraph || "").trim();
    // Hindi mode: the _hi text when the backend has it; printed-text sources never fall back to English.
    const pick = (key) => {
      const hindi = hi ? String(source[`${key}_hi`] || "").trim() : "";
      return hindi || (printedOnly ? "" : String(source[key] || "").trim());
    };
    const appendNotes = () => {
      const placement = hindiOrEnglish(source, "placement");
      if (placement) block.appendChild(sourceNote("Placement the book speaks of:", ` ${placement}`));
      [["conditions", "Book's condition:"], ["derivation", "Derived from"], ["limitation", "Limitation"]].forEach(
        ([key, label]) => {
          const note = sourceNote(label, ` ${pick(key)}`);
          if (note) block.appendChild(note);
        }
      );
      const metLines = hi && source.condition_met_hi ? source.condition_met_hi : source.condition_met;
      const met = Array.isArray(metLines) ? metLines : [];
      const metText = [placement ? chartText("This placement is in your chart.") : "", ...met]
        .map((bit) => String(bit || "").trim())
        .filter(Boolean)
        .join(" ");
      const metNote = sourceNote("Condition met in your chart:", ` ${metText}`);
      if (metNote) block.appendChild(metNote);
      const passages = Number(source.passages) || 0;
      if (passages > 1) {
        block.appendChild(sourceNote("Passages:", ` ${passages} ${chartText("passages in this book, counted as 1 book")}`));
      }
      const quoting = hi && source.quoted_by_hi ? source.quoted_by_hi : source.quoted_by;
      const quotedBy = Array.isArray(quoting) ? quoting.filter(Boolean) : [];
      if (quotedBy.length) {
        block.appendChild(
          sourceNote("Also quoted in:", ` ${quotedBy.join(", ")} (${chartText("counted as this one book")})`)
        );
      }
      const note = sourceNote("Note:", ` ${hindiOrEnglish(source, "note")}`);
      if (note) block.appendChild(note);
    };
    if (printedOnly) {
      block.appendChild(sourceNote("Paragraph from book:", ` ${original}`));
      appendNotes();
      body.appendChild(block);
      return;
    }
    const line = pick("line");
    const paragraph = pick("paragraph");
    const same = line && paragraph && line.replace(/\s+/g, " ") === paragraph.replace(/\s+/g, " ");
    const translated = Boolean(String(source.translation || "").trim());
    if (line && !same) block.appendChild(sourceNote("The book says:", ` ${line}`));
    if (paragraph) {
      block.appendChild(
        sourceNote(translated ? "Paragraph (English translation):" : "Paragraph from book:", ` ${paragraph}`)
      );
    }
    if (original && original !== paragraph) {
      const language = String(source.original_language || "").trim();
      const label = language ? `${chartText("Printed text")} (${chartText(language)})` : chartText("Printed text");
      const printed = document.createElement("div");
      printed.className = "house-planets-sheet__source-note";
      const name = document.createElement("span");
      name.className = "house-planets-sheet__source-kicker";
      name.textContent = label;
      const body = document.createElement("span");
      body.className = "house-planets-sheet__source-body";
      body.textContent = original;
      printed.append(name, body);
      block.appendChild(printed);
    }
    appendNotes();
    body.appendChild(block);
  });
  if (body.children.length) li.appendChild(wrap);
}

/** Render a Pros/Cons line; yoga/dosh lines get an i-button after the match name. */
function appendProsConsImpact(li, item) {
  const impact = item && typeof item === "object" && !Array.isArray(item)
    ? hindiOrEnglish(item, "impact")
    : "";
  if (!impact) return;
  const line = document.createElement("div");
  line.className = "house-planets-sheet__pc-impact";
  const label = document.createElement("span");
  label.className = "house-planets-sheet__pc-impact-label";
  label.textContent = chartText("Impact:");
  line.append(label, document.createTextNode(` ${impact}`));
  const book = hindiOrEnglish(item, "impact_book");
  if (item.impact_translation) {
    const tag = document.createElement("span");
    tag.className = "house-planets-sheet__pc-impact-tag";
    tag.textContent = book ? `${chartText("translation")} · ${book}` : chartText("translation");
    line.append(document.createTextNode(" "), tag);
  }
  li.appendChild(line);
  const printed = String(item.impact_printed || "").trim();
  if (item.impact_translation && printed) {
    const language = String(item.impact_printed_language || "").trim();
    const name = language ? `${chartText("Printed text")} (${chartText(language)}):` : `${chartText("Printed text")}:`;
    const note = sourceNote(name, ` ${printed}`);
    note.classList.add("house-planets-sheet__pc-impact-printed");
    li.appendChild(note);
  }
}

function appendProsConsLineContent(li, item) {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const text = String(item.text || "").trim();
    const qaKey = String(item.qa_key || "").trim();
    const matchName = String(item.match_name || "").trim();
    if (!text) return false;
    if (qaKey && matchName) {
      const idx = text.indexOf(matchName);
      if (idx >= 0) {
        const before = text.slice(0, idx);
        const after = text.slice(idx + matchName.length);
        if (before) li.appendChild(document.createTextNode(chartText(before)));
        const nameWrap = document.createElement("span");
        nameWrap.className = "house-planets-sheet__match-with-info";
        const nameEl = document.createElement("span");
        nameEl.className = "house-planets-sheet__match-name";
        nameEl.textContent = chartText(matchName);
        nameWrap.append(nameEl, createKundaliQaInfoButton(qaKey));
        li.appendChild(nameWrap);
        if (after) li.appendChild(document.createTextNode(chartText(after)));
        appendProsConsImpact(li, item);
        appendProsConsSources(li, item);
        return true;
      }
    }
    if (qaKey) {
      const row = document.createElement("span");
      row.className = "house-planets-sheet__match-with-info";
      row.appendChild(document.createTextNode(chartText(text)));
      row.appendChild(createKundaliQaInfoButton(qaKey));
      li.appendChild(row);
      appendProsConsImpact(li, item);
      appendProsConsSources(li, item);
      return true;
    }
    li.appendChild(document.createTextNode(chartText(text)));
    appendProsConsImpact(li, item);
    appendProsConsSources(li, item);
    return true;
  }
  const text = String(item || "").trim();
  if (!text) return false;
  li.textContent = chartText(text);
  return true;
}

function renderHouseGridDescription(descEl, descriptions, houseNum, options = {}) {
  const entry = houseGridDescriptionEntry(descriptions, houseNum);
  if (!entry) return false;
  const houseAspectedBy =
    options.houseAspectedBy ||
    houseAspectedByFromHouseContext(options.houseRows, descriptions, houseNum);
  if (
    renderStatusGridDescriptionSections(descEl, entry, {
      ...options,
      houseAspectedBy
    })
  ) {
    return true;
  }
  const paragraphs = houseGridDescriptionParagraphs({ [String(houseNum)]: entry }, houseNum);
  for (const text of paragraphs) {
    if (isHouseRelatesLine(text)) continue;
    const p = document.createElement("p");
    p.textContent = chartText(text);
    descEl.appendChild(p);
  }
  return paragraphs.length > 0;
}

function createHousePlanetsSheetElement(houseNum, strengthText, houseRows, descriptions, options = {}) {
  const sheet = document.createElement("div");
  sheet.className = "house-planets-sheet";
  const allRows = Array.isArray(options.allRows) ? options.allRows : [];
  const rows = Array.isArray(houseRows) ? houseRows : [];
  const houseAspectedBy = houseAspectedByFromHouseContext(rows, descriptions, houseNum);

  const head = document.createElement("div");
  head.className = "house-planets-sheet__head";

  const title = document.createElement("div");
  title.className = "house-planets-sheet__title";
  const houseLabel = document.createElement("strong");
  houseLabel.textContent = chartText(`House ${houseNum}`);
  title.appendChild(houseLabel);
  head.appendChild(title);

  if (strengthText && strengthText !== "—") {
    const pctWrap = document.createElement("span");
    pctWrap.className = "house-planets-sheet__pct-wrap";
    const pct = document.createElement("span");
    pct.className = "house-planets-sheet__pct";
    pct.textContent = strengthText;
    pctWrap.appendChild(pct);
    head.appendChild(pctWrap);
    const equation = chartText(formatHouseStatusStrengthBreakdown(rows));
    if (equation) {
      const split = document.createElement("div");
      split.className = "house-planets-sheet__split";
      split.textContent = equation;
      head.appendChild(split);
    }
  }

  sheet.appendChild(head);

  // Empty house: still show the house row so Aspected By (drishti on this house) is visible.
  const sitting = housePlanetTableRows(rows);
  if (!sitting.length && rows[0]) {
    const emptyHouseTable = createHouseSheetPlanetTableElement(
      rows[0],
      allRows,
      houseAspectedBy
    );
    if (emptyHouseTable) sheet.appendChild(emptyHouseTable);
  }

  const desc = document.createElement("div");
  desc.className = "house-planets-sheet__desc";
  desc.setAttribute("aria-label", chartText(`House ${houseNum} reading`));
  if (
    renderHouseGridDescription(desc, descriptions, houseNum, {
      allRows,
      houseRows: rows,
      houseAspectedBy
    })
  ) {
    sheet.appendChild(desc);
  }

  return sheet;
}

function tilePanelForButton(btn) {
  const panel = btn && btn.nextElementSibling;
  if (!panel || !panel.classList) return null;
  if (
    panel.classList.contains("house-planets-tile-panel") ||
    panel.classList.contains("remedy-navatara-panel")
  ) {
    return panel;
  }
  return null;
}

function tileToggleButtons(container, options) {
  if (!container) return [];
  const selector = (options && options.buttonSelector) || "button";
  return Array.from(container.querySelectorAll(selector)).filter((btn) => tilePanelForButton(btn));
}

function setTileExpanded(btn, open, activeClass) {
  const panel = tilePanelForButton(btn);
  if (activeClass) btn.classList.toggle(activeClass, Boolean(open));
  btn.setAttribute("aria-pressed", open ? "true" : "false");
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (panel) panel.hidden = !open;
}

function allTilePanelsOpen(container, options) {
  const buttons = tileToggleButtons(container, options);
  return buttons.length > 0 && buttons.every((btn) => {
    const panel = tilePanelForButton(btn);
    return panel && !panel.hidden;
  });
}

function syncExpandAllButton(container) {
  const toggle = container && container._tilesExpandBtn;
  if (!toggle) return;
  const options = toggle._tilesOptions || {};
  const buttons = tileToggleButtons(container, options);
  toggle.hidden = buttons.length < 2;
  const showCollapse = container.classList.contains("tiles-all-expanded") && allTilePanelsOpen(container, options);
  bindUiText(toggle, showCollapse ? "tiles.collapseAll" : "tiles.expandAll");
  toggle.setAttribute("aria-pressed", showCollapse ? "true" : "false");
}

function applyAllTilesExpanded(container, open, options) {
  if (!container) return;
  const activeClass = (options && options.activeClass) || "";
  container.classList.toggle("tiles-all-expanded", Boolean(open));
  tileToggleButtons(container, options).forEach((btn) => {
    setTileExpanded(btn, open, activeClass);
  });
  syncExpandAllButton(container);
}

function resolveTilesHeading(node) {
  if (!node || !node.classList) return null;
  if (node.classList.contains("section-heading-row")) {
    return node.querySelector(".result-heading");
  }
  if (node.classList.contains("result-heading")) return node;
  return null;
}

function setSectionHeadingHidden(headingEl, hidden) {
  if (!headingEl) return;
  const row = headingEl.classList.contains("section-heading-row")
    ? headingEl
    : (headingEl.parentElement && headingEl.parentElement.classList.contains("section-heading-row")
      ? headingEl.parentElement
      : null);
  if (row) {
    row.hidden = Boolean(hidden);
    const heading = row.querySelector(".result-heading");
    if (heading) heading.hidden = false;
    return;
  }
  headingEl.hidden = Boolean(hidden);
}

/** Place Expand all beside a section heading. It opens every tile in that grid. */
function mountTilesExpandAll(headingNode, container, options) {
  if (!container) return;
  const heading = resolveTilesHeading(headingNode);
  if (!heading) {
    container._tilesExpandBtn = null;
    return;
  }
  let row = heading.parentElement && heading.parentElement.classList.contains("section-heading-row")
    ? heading.parentElement
    : null;
  if (!row) {
    const hidden = heading.hidden;
    row = document.createElement("div");
    row.className = "section-heading-row";
    heading.parentNode.insertBefore(row, heading);
    row.appendChild(heading);
    row.hidden = hidden;
    heading.hidden = false;
  } else if (heading.hidden) {
    row.hidden = true;
    heading.hidden = false;
  }
  let toggle = row.querySelector(":scope > .tiles-expand-all");
  if (!toggle) {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "tiles-expand-all";
    toggle.addEventListener("click", () => {
      const host = toggle._tilesHost;
      const opts = toggle._tilesOptions || {};
      if (!host) return;
      const collapse = host.classList.contains("tiles-all-expanded") && allTilePanelsOpen(host, opts);
      applyAllTilesExpanded(host, !collapse, opts);
    });
    row.appendChild(toggle);
  }
  toggle._tilesHost = container;
  toggle._tilesOptions = options || {};
  container._tilesExpandBtn = toggle;
  syncExpandAllButton(container);
}

/** Open one square tile's detail panel and close the others in the same grid. */
function bindExclusiveTilePanels(container, options = {}) {
  if (!container) return;
  const buttonSelector = options.buttonSelector || "button";
  const activeClass = options.activeClass || "";
  const buttons = tileToggleButtons(container, { buttonSelector });
  buttons.forEach((btn) => {
    const panel = tilePanelForButton(btn);
    if (!panel) return;
    btn.addEventListener("click", () => {
      const willOpen = panel.hidden;
      if (container.classList.contains("tiles-all-expanded")) {
        setTileExpanded(btn, willOpen, activeClass);
        syncExpandAllButton(container);
        if (willOpen) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      buttons.forEach((other) => {
        setTileExpanded(other, Boolean(willOpen && other === btn), activeClass);
      });
      syncExpandAllButton(container);
      if (willOpen) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

/** Square house tiles. The reading opens under the grid when a tile is clicked. */
function renderHousePlanetsTiles(container, rows, options = {}) {
  if (!container) return;
  container.innerHTML = "";
  container.classList.remove("house-planets-tiles--open", "tiles-all-expanded");
  const tileToggle = {
    buttonSelector: ".house-planets-tile-btn",
    activeClass: "house-planets-tile-btn--active"
  };
  const allRows = Array.isArray(rows) ? rows : [];
  if (!allRows.length) {
    mountTilesExpandAll(container.previousElementSibling, container, tileToggle);
    return;
  }

  const byHouse = groupPlanetsTableRowsByHouse(allRows);
  const descriptions = options.descriptions || null;

  const order = Array.isArray(options.houseOrder) && options.houseOrder.length
    ? options.houseOrder.map(Number).filter((n) => n >= 1 && n <= 12)
    : Array.from({ length: 12 }, (_, i) => i + 1);
  const houseNums = order.filter((houseNum) => byHouse[houseNum]?.[0]);

  for (const houseNum of houseNums) {
    const houseRows = byHouse[houseNum];
    const sampleRow = houseRows[0];
    if (!sampleRow) continue;

    const { number: num, for: forRaw } = houseFromTableRow(sampleRow);
    const forText = formatHouseForList(forRaw);
    const representativeRow = pickHouseTileRepresentativeRow(houseRows);
    const strengthText = formatHouseTileStrengthPercent(houseRows, allRows);
    const houseLabel = num != null && num !== "" ? String(num) : String(houseNum);
    const adverse = housePlanetsTileIsAdverse(houseRows, representativeRow, allRows);

    const wrap = document.createElement("div");
    wrap.className = "house-planets-tile-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "house-planets-tile-btn";
    btn.dataset.house = String(houseNum);
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-expanded", "false");
    btn.title = [chartText(`House ${houseLabel}`), forText, strengthText].filter(Boolean).join(" · ");
    applyHousePlanetsTileStyle(btn, representativeRow, allRows);

    const numEl = document.createElement("span");
    numEl.className = "house-planets-tile-btn__num";
    numEl.textContent = houseLabel;
    btn.appendChild(numEl);

    if (forText) {
      const forEl = document.createElement("span");
      forEl.className = "house-planets-tile-btn__for";
      forEl.textContent = forText;
      btn.appendChild(forEl);
    }

    if (strengthText && strengthText !== "—") {
      const pctEl = document.createElement("span");
      pctEl.className = "house-planets-tile-btn__pct";
      pctEl.textContent = strengthText;
      btn.appendChild(pctEl);
    }

    const panel = document.createElement("div");
    panel.className = "house-planets-tile-panel";
    panel.hidden = true;
    const sheet = createHousePlanetsSheetElement(houseLabel, strengthText, houseRows, descriptions, {
      allRows
    });
    panel.appendChild(sheet);

    if (adverse) {
      const lordRaw = houseLordNameFromRow(representativeRow);
      const lordName =
        formatTableCellForDisplay(
          "house_lord",
          planetsTableCellText("house_lord", representativeRow)
        ) || toTitleCaseWords(lordRaw);
      const hasLord = Boolean(lordName && lordName !== "—");
      appendAdverseSheetRemedyHint(sheet, {
        kind: "house",
        label: chartText(hasLord ? `House ${houseLabel} Lord ${lordName}` : `House ${houseLabel}`),
        house: houseNum,
        planet: hasLord ? normalizeText(lordRaw || lordName) : ""
      });
    }

    wrap.append(btn, panel);
    container.appendChild(wrap);
  }

  bindExclusiveTilePanels(container, tileToggle);
  mountTilesExpandAll(container.previousElementSibling, container, tileToggle);
}

/** Planets table: values and ``cell_styles`` come from API (kundali.py). */
function renderPlanetsTableWithColors(tbody, rows, options = {}) {
  if (!tbody) return;
  tbody.innerHTML = "";
  const columns = options.hideHouseColumn
    ? KUNDALI_PLANETS_TABLE_COLUMNS_WITHOUT_HOUSE
    : KUNDALI_PLANETS_TABLE_COLUMNS;
  const sortedRows = Array.isArray(rows) ? rows : [];
  const lookupRows = Array.isArray(options.allRows) ? options.allRows : sortedRows;
  for (const rowData of sortedRows) {
    const tr = document.createElement("tr");
    const cellStyles = rowData.cell_styles || {};
    for (const col of columns) {
      if (col.key === "planet") {
        appendPlanetsPlanetCell(tr, rowData, cellStyles);
        continue;
      }
      if (col.key === "house_lord") {
        appendPlanetsHouseLordCell(tr, rowData, cellStyles, lookupRows);
        continue;
      }
      if (col.key === "nakshatra") {
        appendPlanetsNakshatraCell(tr, rowData, cellStyles);
        continue;
      }
      if (col.key === "house_rashi") {
        appendPlanetsHouseRashiCell(tr, rowData, cellStyles);
        continue;
      }
      if (col.key === "planets_conjunction") {
        appendPlanetsConjunctionCell(tr, rowData);
        continue;
      }
      if (col.key === "degree") {
        appendPlanetsDegreeCell(tr, rowData, cellStyles);
        continue;
      }
      if (col.type === "house") {
        appendPlanetsHouseCell(tr, rowData);
        continue;
      }
      if (col.type === "aspected_by") {
        appendPlanetsAspectedByCell(tr, rowData);
        continue;
      }
      const key = col.key;
      const td = document.createElement("td");
      const displayValue = planetsTableCellText(key, rowData);
      const deltaKey = KUNDALI_PLANETS_TABLE_COLUMNS_WITH_STRENGTH_BREAKDOWN[key];
      const formatted = formatTableCellForDisplay(key, displayValue);
      if (deltaKey) {
        appendPlanetsTableCellWithStrengthRules(td, rowData, deltaKey, formatted);
      } else {
        td.textContent = formatted;
      }
      applyPlanetTableCellStyle(td, cellStyles[key] || "", key);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

/** Normalize lucky time for display: AM/PM and hyphen ranges only. */
function formatLuckyTime(cell) {
  let text = String(cell ?? "").trim();
  if (!text) return "";
  text = text
    .replace(/\bsunrise\b/gi, "6:00 AM")
    .replace(/\bafter sunset\b/gi, "6:00 PM")
    .replace(/\bsunset\b/gi, "6:00 PM")
    .replace(/\bnoon\b/gi, "12:00 PM")
    .replace(/\btwilight\s*\([^)]*\)/gi, "6:00 AM - 7:00 AM")
    .replace(/\bto\b/gi, "-")
    .replace(/\s*;\s*/g, " / ")
    .replace(/\s*-\s*/g, " - ")
    .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
  return text;
}

function formatNavataraAbout(cell) {
  const text = cell != null ? String(cell).trim() : "";
  if (!text) return "";
  return /^for\s/i.test(text) ? text : `For ${text}`;
}

/** Nakshatra table columns (after Nakshatra name and Navatara title cells). */
const NAKSHATRA_TABLE_COLUMNS = [
  { key: "symbol", className: "nakshatra-td-symbol" },
  { key: "ruling_planet", className: "nakshatra-td-ruling_planet" },
  { key: "deity", className: "nakshatra-td-deity" },
  { key: "tree", className: "nakshatra-td-tree" },
  { key: "directions", className: "nakshatra-td-directions" },
  { key: "lunar_month", className: "nakshatra-td-lunar_month" },
  { key: "tithi", className: "nakshatra-td-tithi" },
  { key: "remedy", className: "nakshatra-td-remedy" },
  { key: "mantra", className: "nakshatra-td-mantra" },
  { key: "animal", className: "nakshatra-td-animal" },
  { key: "lucky_colors", className: "nakshatra-td-colors" },
  { key: "lucky_number", className: "nakshatra-td-lucky-number" },
  { key: "lucky_day", className: "nakshatra-td-lucky-day" },
  { key: "lucky_time", className: "nakshatra-td-lucky-time" }
];

function nakshatraCellValue(rowData, col) {
  const raw = rowData[col.key] ?? (col.fallbackKey ? rowData[col.fallbackKey] : "");
  if (col.format) return col.format(raw);
  return formatTableCellForDisplay(col.key, raw);
}

function applyNakshatraRowColors(tr, rowData) {
  const helpful = normalizeText(rowData.auspicious) === "yes";
  if (!isNavataraRowColorAllowed(helpful)) return;
  tr.classList.add(helpful ? "navatara-row--helpful" : "navatara-row--harmful");
  const navataraKey = normalizeText(rowData.navatara);
  tr.style.setProperty("--navatara-intensity", String(navataraIntensity(rowData.navatara, helpful)));
  if (navataraKey) {
    tr.classList.add(`navatara-row--${navataraKey.replace(/[^a-z0-9]+/g, "-")}`);
  }
}

function appendNakshatraNameCell(tr, rowData) {
  const td = document.createElement("td");
  td.className = "nakshatra-td-nakshatra";
  td.textContent = formatTableCellForDisplay("nakshatra", rowData.nakshatra);
  tr.appendChild(td);
}

/** Navatara column: tara name + result line (like planets House number + for). */
function appendNakshatraNavataraCell(tr, rowData) {
  const td = document.createElement("td");
  td.className = "nakshatra-td-navatara";
  const name = formatNavataraName(rowData.navatara);
  if (name) {
    const nameEl = document.createElement("div");
    nameEl.className = "nakshatra-navatara-name";
    nameEl.textContent = chartText(name);
    td.appendChild(nameEl);
  }
  const about = formatNavataraAbout(rowData.about);
  if (about) {
    const aboutEl = document.createElement("div");
    aboutEl.className = "nakshatra-navatara-about";
    aboutEl.textContent = chartText(about);
    td.appendChild(aboutEl);
  }
  tr.appendChild(td);
}

function appendNakshatraColumnCell(tr, rowData, col) {
  const td = document.createElement("td");
  td.className = col.className;
  td.textContent = nakshatraCellValue(rowData, col);
  tr.appendChild(td);
}

/** Nakshatra table: 27 rows in janma-wheel order; nava-tara row tint by auspicious. */
function renderNakshatraTableWithColors(tbody, rows) {
  if (!tbody) return;
  tbody.innerHTML = "";
  const ordered = [...(rows || [])].sort(
    (a, b) => (Number(a.position) || 0) - (Number(b.position) || 0)
  );
  for (const rowData of ordered) {
    const tr = document.createElement("tr");
    tr.className = "nakshatra-data-row";
    applyNakshatraRowColors(tr, rowData);
    appendNakshatraNameCell(tr, rowData);
    appendNakshatraNavataraCell(tr, rowData);
    for (const col of NAKSHATRA_TABLE_COLUMNS) {
      appendNakshatraColumnCell(tr, rowData, col);
    }
    tbody.appendChild(tr);
  }
}

/** Planet short label from output JSON ``planets[].name`` (no retrograde brackets). */
function planetShortLabelFromJson(name) {
  const key = String(name || "").toLowerCase();
  const I18N = window.SaptarishiI18n;
  if (I18N && I18N.getLang && I18N.getLang() === "hi" && I18N.planetShortHi && I18N.planetShortHi[key]) {
    return I18N.planetShortHi[key];
  }
  return C.PLANET_SHORT[key] || "";
}

/** Chart entry for a graha (sitting or aspecting). */
function chartPlanetEntryFromPayloadPlanet(p, planetOrder) {
  const key = normalizeText(p?.name);
  const label = planetShortLabelFromJson(key);
  if (!key || !label) return null;
  return {
    name: key,
    label,
    order: planetOrder.indexOf(key),
    planet_status_color: p.planet_status_color || "",
    planet_status_in_rashi:
      p.planet_status_in_rashi || p.planet_relation_with_rashi_lord,
    planet_dignity: p.planet_dignity || "",
    exalted_sign: p.exalted_sign || "",
    deep_exaltation: p.deep_exaltation || "",
    deep_debilitation: p.deep_debilitation || "",
    retrograde: p.retrograde,
    retrograde_mark:
      String(p.retrograde_mark || "").trim() ||
      (isChartYesFlag(p.retrograde) ? "↺" : ""),
    combustion: p.combustion || p.combust || "",
    vargottama: p.vargottama || "",
    vargottama_mark:
      String(p.vargottama_mark || "").trim() ||
      (isChartYesFlag(p.vargottama) ? "★" : ""),
    strength_adjustments: p.strength_adjustments,
    degree_in_sign: chartPlanetDegreeInSign(p),
    strength_percent:
      typeof p.planet_strength === "number"
        ? p.planet_strength
        : p.sign_degree_phase?.strength_percent
  };
}

function sortChartPlanetEntries(entries) {
  return [...(entries || [])].sort((a, b) => {
    const ao = a.order < 0 ? 99 : a.order;
    const bo = b.order < 0 ? 99 : b.order;
    return ao - bo;
  });
}

/** House numbers (1–12) from ``planets[].aspect.houses``. */
function aspectHouseNumbersFromPlanet(planet) {
  const raw = planet?.aspect?.houses;
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    const n = Number(item);
    if (Number.isInteger(n) && n >= 1 && n <= 12) out.push(n);
  }
  return out;
}

/**
 * Grahas whose drishti hits each whole-sign house (from API ``aspect.houses``).
 * Excludes planets already sitting in that house.
 */
function aspectingPlanetsByHouseFromPayload(payload, planetsByHouse) {
  const planetOrder = C.PLANET_DISPLAY_ORDER || [];
  const byHouse = {};
  for (let h = 1; h <= 12; h += 1) byHouse[h] = [];

  for (const p of payload?.planets || []) {
    if (normalizeText(p?.name) === "ascendant") continue;
    const entry = chartPlanetEntryFromPayloadPlanet(p, planetOrder);
    if (!entry) continue;
    for (const house of aspectHouseNumbersFromPlanet(p)) {
      const sitting = planetsByHouse[house] || [];
      if (sitting.some((s) => s.name === entry.name)) continue;
      if (byHouse[house].some((s) => s.name === entry.name)) continue;
      byHouse[house].push(entry);
    }
  }
  for (const house of Object.keys(byHouse)) {
    byHouse[house] = sortChartPlanetEntries(byHouse[house]);
  }
  return byHouse;
}

/** Sign number 1–12 from cell or legacy ``rashi_index`` / ``rashi_english`` (no names). */
function rashiNumberFromCell(cell) {
  if (cell?.rashi_number != null) return cell.rashi_number;
  const ri = cell?.rashi_index;
  if (typeof ri === "number" && ri >= 0 && ri < 12) return ri + 1;
  const en = String(cell?.rashi_english || "").toLowerCase();
  const idx = (C.RASHI_IN_EN || []).indexOf(en);
  return idx >= 0 ? idx + 1 : null;
}

/** Chart glyph for the current language (Su / सू). API cells always store the English short. */
function localizeChartPlanetEntry(entry) {
  if (!entry || typeof entry !== "object") return entry;
  const label = planetShortLabelFromJson(entry.name);
  if (!label || label === entry.label) return entry;
  return { ...entry, label };
}

/** Prefer API-ready ``kundali_chart.cells``; fall back to assembling from planets. */
function buildNorthIndianChartFromPayload(payload) {
  const ready =
    (Array.isArray(payload?.cells) && payload.cells.length ? payload : null) ||
    (Array.isArray(payload?.kundali_chart?.cells) && payload.kundali_chart.cells.length
      ? payload.kundali_chart
      : null);
  if (ready) {
    const regions = C.NORTH_INDIAN_HOUSE_REGIONS || [];
    const cxCyByHouse = new Map(
      regions.map(([house, , cx, cy]) => [house, { cx, cy }])
    );
    return {
      layout: ready.layout || "north_indian",
      lagna_label: ready.lagna_label || "",
      lagna_rashi_number:
        ready.lagna_rashi_number != null ? ready.lagna_rashi_number : null,
      strength_max:
        typeof ready.strength_max === "number"
          ? ready.strength_max
          : strengthMaxFromPayload(payload),
      cells: (ready.cells || []).map((cell) => {
        const pos = cxCyByHouse.get(cell.house) || {};
        return {
          ...cell,
          cx: cell.cx ?? pos.cx ?? 50,
          cy: cell.cy ?? pos.cy ?? 50,
          planets: (cell.planets || []).map(localizeChartPlanetEntry),
          aspecting_planets: (cell.aspecting_planets || []).map(localizeChartPlanetEntry)
        };
      })
    };
  }

  const asc = findAscendantPlanet(payload) || {};
  const lagnaRi = asc.rashi_index;
  const lagnaRashiNumber =
    typeof lagnaRi === "number" && lagnaRi >= 0 && lagnaRi < 12 ? lagnaRi + 1 : null;
  const lagnaLabel = lagnaRashiNumber != null ? String(lagnaRashiNumber) : "";

  const housesByNo = wholeSignHousesFromPayload(payload);

  const planetOrder = C.PLANET_DISPLAY_ORDER || [];
  const planetsByHouse = {};
  for (const p of payload?.planets || []) {
    if (normalizeText(p?.name) === "ascendant") continue;
    const house = planetHouseNumber(p);
    if (typeof house !== "number") continue;
    const entry = chartPlanetEntryFromPayloadPlanet(p, planetOrder);
    if (!entry) continue;
    (planetsByHouse[house] ||= []).push(entry);
  }
  for (const house of Object.keys(planetsByHouse)) {
    planetsByHouse[house] = sortChartPlanetEntries(planetsByHouse[house]);
  }

  const aspectingByHouse = aspectingPlanetsByHouseFromPayload(payload, planetsByHouse);

  const regions = C.NORTH_INDIAN_HOUSE_REGIONS || [];
  const cells = regions.map(([house, polygon, cx, cy]) => {
    const hdata = housesByNo[house] || {};
    const ri = hdata.rashi_index;
    const rashiNumber = typeof ri === "number" && ri >= 0 && ri < 12 ? ri + 1 : null;
    return {
      house,
      polygon,
      cx,
      cy,
      rashi_number: rashiNumber,
      house_lord_status_color: houseLordStatusColorFromPayload(payload, ri),
      planets: planetsByHouse[house] || [],
      aspecting_planets: aspectingByHouse[house] || [],
      is_lagna_house: house === 1
    };
  });

  return {
    layout: "north_indian",
    lagna_label: lagnaLabel,
    lagna_rashi_number: lagnaRashiNumber,
    strength_max: strengthMaxFromPayload(payload),
    cells
  };
}

/**
 * Eye outline scale by planet count. Kept smaller than sitting-planet glyphs.
 * Labels are sized separately so they stay inside (uniform group scale would
 * grow text with the eye and keep overflowing).
 */
function aspectEyeShapeScale(aspectCount, crowded) {
  const n = Math.max(1, Number(aspectCount) || 1);
  const table = {
    1: [0.36, 0.36],
    2: [0.58, 0.46],
    3: [1.0, 0.66],
    4: [1.2, 0.72],
    5: [1.12, 0.86],
    6: [1.26, 0.94]
  };
  let pair = table[n];
  if (!pair) {
    pair = [Math.min(1.4, 1.0 + (n - 3) * 0.08), Math.min(1.05, 0.66 + (n - 3) * 0.06)];
  }
  let [sx, sy] = pair;
  if (crowded) {
    sx *= 0.92;
    sy *= 0.92;
  }
  return { sx: sx * 1.15, sy: sy * 1.15 };
}

/** Compact label font inside the eye — smaller than sitting planets in the house. */
function aspectEyeLabelFontPx(aspectCount) {
  const n = Math.max(1, Number(aspectCount) || 1);
  if (n <= 1) return 2.5;
  if (n === 2) return 2.3;
  if (n === 3) return 2.05;
  if (n === 4) return 1.85;
  return 1.75;
}

/**
 * Place the aspect eye clear of sitting planets / rashi labels (toward chart center / free corner).
 */
function aspectClusterOriginForHouse(cell, sittingCount, aspectCount, manuscriptFit) {
  const cx = cell.cx ?? 50;
  const cy = cell.cy ?? 50;
  const crowded = sittingCount > 0;
  const sitRows = Math.max(1, Math.ceil(sittingCount / 2));

  let x = cx;
  let y = cy;
  switch (cell.house) {
    case 1:
      // Sitting near cy+2.5; park eye deeper toward diamond center.
      x = cx;
      y = crowded ? cy + 10.5 + (sitRows - 1) * 1.4 : cy + 5.5;
      break;
    case 2:
      // Top-leftmost so a multi-planet eye clears the chart diagonal.
      x = crowded ? cx - 14 : cx - 12;
      y = crowded ? cy - 5.5 + (sitRows - 1) * 0.3 : cy - 5.2;
      break;
    case 12:
      // Full up, then right — nudge left from extreme edge.
      x = crowded ? cx + 10 : cx + 8;
      y = crowded ? cy - 5.5 : cy - 5.2;
      break;
    case 3:
      // Keep eye on the outer-left so it does not sit on the chart diagonal.
      x = crowded ? cx - 1.5 : cx - 0.5;
      y = crowded ? cy + 7.5 : cy + 4;
      break;
    case 11:
      // Mirror of 3rd: outer-right, clear of the chart diagonal.
      x = crowded ? cx + 1.5 : cx + 0.5;
      y = crowded ? cy + 6 : cy + 2.8;
      break;
    case 4:
      // Sitting on mid horizontal line; keep eye below-right toward center.
      x = crowded ? cx + 7.5 : cx + 4.5;
      y = crowded ? cy + 6.2 : cy + 3.8;
      break;
    case 10:
      x = crowded ? cx - 7.5 : cx - 4.5;
      y = crowded ? cy + 6.2 : cy + 3.8;
      break;
    case 5:
      // Outer-left (clear of chart line) and further below sitting planets.
      x = crowded ? cx - 1.5 : cx - 0.5;
      y = crowded ? cy + 8.2 + (sitRows - 1) * 1.3 : cy + 4.5;
      break;
    case 9:
      // Outer-right (clear of chart line) and further below sitting planets.
      x = crowded ? cx + 1.5 : cx + 0.5;
      y = crowded ? cy + 8.2 + (sitRows - 1) * 1.3 : cy + 4.5;
      break;
    case 6:
      // Bottom-left: keep eye left of the 6–7 dividing line (toward chart center).
      x = crowded ? cx - 5.5 : cx - 4.5;
      y = crowded ? cy - 6.5 : cy + 3;
      break;
    case 8:
      // Shift right so a multi-planet eye clears the chart line.
      x = crowded ? cx + 5.8 : cx + 4.8;
      y = crowded ? cy - 6.5 : cy + 4;
      break;
    case 7:
      // Sitting above sign; park eye further up toward center.
      x = cx;
      y = crowded ? cy - 11 - (sitRows - 1) * 1.4 : cy - 6;
      break;
    default:
      y = cy + (crowded ? 8 : 5);
      break;
  }

  if (manuscriptFit) {
    const pull = {
      1: [0, 4],
      2: [-4, -2],
      3: [-2, 2],
      4: [4, 0],
      5: [-2, 1],
      6: [-3, -4],
      7: [0, -4],
      8: [3, -4],
      9: [2, 1],
      10: [-4, 0],
      11: [2, 2],
      12: [4, -2]
    }[cell.house];
    if (pull) {
      x += pull[0];
      y += pull[1];
    }
  }

  x = Math.min(96, Math.max(4, x));
  y = Math.min(96, Math.max(4, y));
  return { x, y, crowded };
}

/**
 * One eye per house (with eyebrow). All aspecting planet abbreviations sit inside it.
 * Eye outline grows wider for 3+ planets; label font is sized separately so symbols stay inside.
 */
function appendAspectEyeWithPlanets(parentG, aspectPlanets, originX, originY, options = {}) {
  const list = aspectPlanets || [];
  if (!list.length) return;

  const n = list.length;
  const crowded = Boolean(options.crowded);
  const fit = Number(options.scale) > 0 ? Number(options.scale) : 1;
  const shape = aspectEyeShapeScale(n, crowded);
  const sx = shape.sx * fit;
  const sy = shape.sy * fit;
  const fontPx = aspectEyeLabelFontPx(n) * fit;
  // One comma-separated row up to 4; wrap after that.
  const cols = n <= 4 ? n : Math.min(3, n);
  const rows = Math.ceil(n / cols);
  const cellH = Math.max(fontPx + 0.3 * fit, (rows === 1 ? 1.65 : 1.5) * fit);
  const gapY = 0.16 * fit;
  const contentH = rows * cellH + Math.max(0, rows - 1) * gapY;

  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "kundali-chart-aspect-eye");
  g.setAttribute("transform", "translate(" + originX + "," + originY + ")");
  g.setAttribute("role", "img");
  g.setAttribute(
    "aria-label",
    (summaryLangHi() ? "दृष्टि: " : "Aspected by ") + list.map((e) => e.label).join(", ")
  );

  // Eye shape only — widen for more planets (does not enlarge the text).
  const eyeG = document.createElementNS("http://www.w3.org/2000/svg", "g");
  eyeG.setAttribute("class", "kundali-chart-aspect-eye__shape");
  eyeG.setAttribute("transform", "scale(" + sx + "," + sy + ")");

  const brow = document.createElementNS("http://www.w3.org/2000/svg", "path");
  brow.setAttribute("d", "M -5.4,-4.05 Q 0,-5.85 5.4,-4.05");
  brow.setAttribute("class", "kundali-chart-aspect-eye__brow");
  eyeG.appendChild(brow);

  const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
  outline.setAttribute(
    "d",
    "M -6.1,0 " +
      "C -4.2,-3.35 -2.1,-3.9 0,-3.9 " +
      "C 2.1,-3.9 4.2,-3.35 6.1,0 " +
      "C 4.2,3.35 2.1,3.9 0,3.9 " +
      "C -2.1,3.9 -4.2,3.35 -6.1,0 Z"
  );
  outline.setAttribute("class", "kundali-chart-aspect-eye__outline");
  eyeG.appendChild(outline);

  if (n === 1) {
    const iris = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
    iris.setAttribute("cx", "0");
    iris.setAttribute("cy", "0.15");
    iris.setAttribute("rx", "2.35");
    iris.setAttribute("ry", "2.2");
    iris.setAttribute("class", "kundali-chart-aspect-eye__iris");
    eyeG.appendChild(iris);

    const pupil = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    pupil.setAttribute("cx", "0");
    pupil.setAttribute("cy", "0.15");
    pupil.setAttribute("r", "0.85");
    pupil.setAttribute("class", "kundali-chart-aspect-eye__pupil");
    eyeG.appendChild(pupil);
  }
  g.appendChild(eyeG);

  for (let row = 0; row < rows; row += 1) {
    const rowEntries = list.slice(row * cols, row * cols + cols);
    if (!rowEntries.length) continue;
    const y = -contentH / 2 + cellH / 2 + row * (cellH + gapY);
    const textEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
    textEl.setAttribute("x", "0");
    textEl.setAttribute("y", String(y));
    textEl.setAttribute("text-anchor", "middle");
    textEl.setAttribute("dominant-baseline", "central");
    textEl.setAttribute("class", "kundali-chart-aspect-eye__labels");

    rowEntries.forEach((entry, i) => {
      if (i > 0) {
        const comma = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
        comma.setAttribute("class", "kundali-chart-aspect-eye__comma");
        comma.setAttribute("style", "font-size:" + fontPx + "px");
        comma.textContent = ",";
        textEl.appendChild(comma);
      }
      const tspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      applyPlanetChartColor(tspan, entry);
      tspan.classList.add("kundali-chart-aspect-eye__label");
      tspan.style.fontSize = fontPx + "px";
      applyPlanetStrengthStyle(tspan, entry.strength_percent, options.strengthMax);
      tspan.textContent = entry.label;
      textEl.appendChild(tspan);
    });
    g.appendChild(textEl);
  }

  parentG.appendChild(g);
}

/** Traditional North Indian chart: diagonals + diamond house regions (SVG). */
/** North Indian house boxes (viewBox 0–100), matching the chart diagonals. */
const BIRTH_LAGNA_HOUSE_POLYGONS = {
  1: "50,0 75,25 50,50 25,25",
  2: "0,0 50,0 25,25",
  3: "0,0 25,25 0,50",
  4: "0,50 25,25 50,50 25,75",
  5: "0,50 25,75 0,100",
  6: "0,100 50,100 25,75",
  7: "25,75 50,50 75,75 50,100",
  8: "50,100 100,100 75,75",
  9: "100,100 100,50 75,75",
  10: "50,50 75,25 100,50 75,75",
  11: "100,0 100,50 75,25",
  12: "50,0 100,0 75,25"
};

function appendBirthLagnaHouseHits(svg, cells) {
  const ns = "http://www.w3.org/2000/svg";
  const hits = document.createElementNS(ns, "g");
  hits.setAttribute("class", "kundali-chart-house-hits");
  for (const cell of cells || []) {
    const points = BIRTH_LAGNA_HOUSE_POLYGONS[cell.house];
    if (!points) continue;
    const poly = document.createElementNS(ns, "polygon");
    poly.setAttribute("points", points);
    poly.setAttribute("class", "kundali-chart-house-hit");
    poly.dataset.house = String(cell.house);
    poly.setAttribute("role", "button");
    poly.setAttribute("tabindex", "0");
    poly.setAttribute("aria-label", chartText(`House ${cell.house}`));
    hits.appendChild(poly);
  }
  const highlight = document.createElementNS(ns, "polygon");
  highlight.setAttribute("class", "kundali-chart-house-highlight");
  highlight.setAttribute("pointer-events", "none");
  svg.appendChild(hits);
  svg.appendChild(highlight);
}

function birthChartHouseDetailPanel(chartHost) {
  const id = `${chartHost.id || "kundali-chart"}-house-detail`;
  const existing = document.getElementById(id);
  if (existing) return existing;
  const panel = document.createElement("div");
  panel.id = id;
  panel.className = "kundali-chart-house-detail";
  panel.hidden = true;
  const row = chartHost.closest(".summary-chart-row");
  if (row) row.insertAdjacentElement("afterend", panel);
  else chartHost.insertAdjacentElement("afterend", panel);
  return panel;
}

function hideBirthChartHouseDetail(chartHost) {
  if (!chartHost) return;
  const panel = document.getElementById(`${chartHost.id || "kundali-chart"}-house-detail`);
  if (!panel) return;
  panel.hidden = true;
  panel.replaceChildren();
}

function buildBirthLagnaHouseDetail(houseNum, payload) {
  const allRows = Array.isArray(payload?.planets_table) ? payload.planets_table : [];
  const houseRows = groupPlanetsTableRowsByHouse(allRows)[houseNum] || [];
  const representativeRow = pickHouseTileRepresentativeRow(houseRows);
  const sample = houseRows[0];
  const num = sample ? houseFromTableRow(sample).number : houseNum;
  const houseLabel = num != null && num !== "" ? String(num) : String(houseNum);
  const strengthText = formatHouseTileStrengthPercent(houseRows, allRows);
  const sheet = createHousePlanetsSheetElement(
    houseLabel,
    strengthText,
    houseRows,
    payload?.house_grid_descriptions || null,
    {
      divisionalCharts: payload?.divisional_charts,
      strengthMax: typeof payload?.strength_max === "number" ? payload.strength_max : undefined,
      allRows
    }
  );
  const adverse = housePlanetsTileIsAdverse(houseRows, representativeRow, allRows);
  if (adverse) {
    const lordRaw = houseLordNameFromRow(representativeRow);
    const lordName =
      formatTableCellForDisplay(
        "house_lord",
        planetsTableCellText("house_lord", representativeRow)
      ) || toTitleCaseWords(lordRaw);
    const hasLord = Boolean(lordName && lordName !== "—");
    appendAdverseSheetRemedyHint(sheet, {
      kind: "house",
      label: chartText(hasLord ? `House ${houseLabel} Lord ${lordName}` : `House ${houseLabel}`),
      house: houseNum,
      planet: hasLord ? normalizeText(lordRaw || lordName) : ""
    });
  }
  const wrap = document.createElement("div");
  wrap.className = "kundali-chart-house-detail__body";
  wrap.appendChild(sheet);
  return wrap;
}

/** Click a birth-lagna house box to show that house's reading under the chart. */
function bindBirthLagnaHouseDetails(chartHost, payload) {
  if (!chartHost || !payload) return;
  const svg = chartHost.querySelector(".kundali-chart-svg");
  const panel = birthChartHouseDetailPanel(chartHost);
  if (!svg || !panel) return;
  let selected = "";

  const clearSelection = () => {
    selected = "";
    svg.querySelectorAll(".kundali-chart-house-hit--active").forEach((el) => {
      el.classList.remove("kundali-chart-house-hit--active");
      el.setAttribute("aria-pressed", "false");
    });
    const highlight = svg.querySelector(".kundali-chart-house-highlight");
    if (highlight) highlight.setAttribute("points", "");
    panel.hidden = true;
    panel.replaceChildren();
  };

  const selectHouse = (houseNum, event) => {
    event.preventDefault();
    event.stopPropagation();
    const key = String(houseNum);
    if (selected === key && !panel.hidden) {
      clearSelection();
      return;
    }
    clearSelection();
    selected = key;
    const hit = svg.querySelector(`.kundali-chart-house-hit[data-house="${key}"]`);
    const highlight = svg.querySelector(".kundali-chart-house-highlight");
    if (hit) {
      hit.classList.add("kundali-chart-house-hit--active");
      hit.setAttribute("aria-pressed", "true");
      if (highlight) {
        highlight.setAttribute("points", hit.getAttribute("points") || "");
        svg.appendChild(highlight);
      }
    }
    panel.hidden = false;
    panel.replaceChildren(buildBirthLagnaHouseDetail(Number(houseNum), payload));
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  svg.querySelectorAll(".kundali-chart-house-hit").forEach((poly) => {
    poly.addEventListener("click", (event) => selectHouse(poly.dataset.house, event));
    poly.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") selectHouse(poly.dataset.house, event);
    });
  });
}

/* ---------- Fit each house's sign, planets and aspect eye inside its box ----------
   Every label is measured, then placed where it fits inside the house lines without
   touching another label. A crowded house gets smaller text rather than spilling over. */

/** Chart font sizes (viewBox units) at full scale; match .kundali-chart-* in styles.css. */
const CHART_FONT = { planet: 4.75, degree: 2.75, power: 3, rashi: 4.9 };
/** Font scales tried, largest first, until a house's labels fit. */
const CHART_LABEL_SCALES = [1, 0.92, 0.85, 0.78, 0.72, 0.66, 0.6, 0.55, 0.5, 0.45];
/** Keep glyphs this far inside the house lines (viewBox units). */
const CHART_HOUSE_MARGIN = 1.1;
/** Degree / dignity marks sit this far above the planet baseline (times the planet font). */
const CHART_EXPONENT_RAISE = 0.42;

let chartMeasureCtx = null;
const chartMeasureCache = new Map();
const chartHouseShapeCache = new Map();

function chartFontFamily(host) {
  let family = "";
  try {
    family = getComputedStyle(host || document.documentElement).getPropertyValue("--font-ui").trim();
  } catch {
    family = "";
  }
  return family || '"Segoe UI", "Nirmala UI", Mangal, system-ui, sans-serif';
}

/** Text width in viewBox units. Uses a canvas, so it works while the chart is hidden. */
function measureChartText(text, fontPx, weight, family) {
  const key = `${weight}|${family}|${text}`;
  let per100 = chartMeasureCache.get(key);
  if (per100 == null) {
    if (!chartMeasureCtx) chartMeasureCtx = document.createElement("canvas").getContext("2d");
    if (chartMeasureCtx) {
      chartMeasureCtx.font = `${weight} 100px ${family}`;
      per100 = chartMeasureCtx.measureText(text).width;
    }
    if (!per100) per100 = 62 * Array.from(text).length;
    chartMeasureCache.set(key, per100);
  }
  return ((per100 * fontPx) / 100) * 1.06;
}

/** House polygon as half-planes ``a*x + b*y + c >= 0`` (distance inside), plus its bounds. */
function chartHouseShape(house) {
  if (chartHouseShapeCache.has(house)) return chartHouseShapeCache.get(house);
  const pts = String(BIRTH_LAGNA_HOUSE_POLYGONS[house] || "")
    .trim()
    .split(/\s+/)
    .map((p) => p.split(",").map(Number));
  if (pts.length < 3) return null;
  let area = 0;
  pts.forEach(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  });
  const s = Math.sign(area) || 1;
  const planes = pts.map(([x1, y1], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    return {
      a: (-s * (y2 - y1)) / len,
      b: (s * (x2 - x1)) / len,
      c: (s * ((y2 - y1) * x1 - (x2 - x1) * y1)) / len
    };
  });
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const shape = {
    planes,
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys)
  };
  chartHouseShapeCache.set(house, shape);
  return shape;
}

/** X range where a point at height ``y`` is at least ``margin`` inside the house. */
function chartHouseXRange(shape, y, margin) {
  let lo = -Infinity;
  let hi = Infinity;
  for (const { a, b, c } of shape.planes) {
    const need = margin - b * y - c;
    if (Math.abs(a) < 1e-9) {
      if (need > 1e-9) return null;
    } else if (a > 0) {
      lo = Math.max(lo, need / a);
    } else {
      hi = Math.min(hi, need / a);
    }
  }
  return lo <= hi ? [lo, hi] : null;
}

/** X range for a box spanning ``yTop``–``yBot`` to sit fully inside the house. */
function chartHouseBandRange(shape, yTop, yBot, margin) {
  const top = chartHouseXRange(shape, yTop, margin);
  const bot = top && chartHouseXRange(shape, yBot, margin);
  if (!bot) return null;
  const lo = Math.max(top[0], bot[0]);
  const hi = Math.min(top[1], bot[1]);
  return lo <= hi ? [lo, hi] : null;
}

function chartBoxesOverlap(a, b, pad) {
  return a.x1 < b.x2 + pad && b.x1 < a.x2 + pad && a.y1 < b.y2 + pad && b.y1 < a.y2 + pad;
}

/** One planet's label plus its degree / dignity marks, measured at full scale. */
function measureChartPlanetChip(entry, showHouseMarks, family) {
  const parts = showHouseMarks ? chartPlanetExponentParts(entry) : [];
  let width = measureChartText(entry.label, CHART_FONT.planet, 700, family);
  for (const part of parts) {
    width += part.colorFromPlanet
      ? measureChartText(part.text, CHART_FONT.degree, 700, family)
      : measureChartText(part.text, CHART_FONT.power, 800, family);
  }
  return { entry, parts, width };
}

/** Split planets into rows of ``perRow``. */
function chartChipRows(chips, perRow) {
  const rows = [];
  for (let i = 0; i < chips.length; i += perRow) rows.push(chips.slice(i, i + perRow));
  return rows;
}

/** Stack the rows top to bottom; return every position where all of them fit, best first. */
function chartBlockCandidates(shape, rows, gap, target, margin) {
  const height = rows.reduce((sum, r) => sum + r.ascent + r.descent, 0) + gap * (rows.length - 1);
  const out = [];
  for (let top = shape.minY + margin; top + height <= shape.maxY - margin + 1e-6; top += 0.25) {
    let y = top;
    const placed = [];
    let xOff = 0;
    for (const row of rows) {
      const yBot = y + row.ascent + row.descent;
      const range = chartHouseBandRange(shape, y, yBot, margin);
      if (!range || range[1] - range[0] < row.width) break;
      const half = row.width / 2;
      const cx = Math.min(range[1] - half, Math.max(range[0] + half, target.x));
      xOff += Math.abs(cx - target.x);
      placed.push({ row, x1: cx - half, x2: cx + half, y1: y, y2: yBot, cx, baseline: y + row.ascent });
      y = yBot + gap;
    }
    if (placed.length !== rows.length) continue;
    const score = Math.abs(top + height / 2 - target.y) + (0.6 * xOff) / rows.length;
    out.push({ placed, score });
  }
  out.sort((p, q) => p.score - q.score);
  return out;
}

/** Aspect eye size (offsets from its centre) at ``scale``. */
function chartEyeExtent(aspectCount, crowded, scale) {
  const { sx, sy } = aspectEyeShapeScale(aspectCount, crowded);
  return {
    halfW: 6.1 * sx * scale + 0.2,
    up: 5.0 * sy * scale + 0.2,
    down: 3.9 * sy * scale + 0.2
  };
}

/** Nearest spot to ``pref`` where the eye fits in the house and clears ``boxes``. */
function placeChartEye(shape, extent, boxes, pref) {
  const margin = CHART_HOUSE_MARGIN * 0.6;
  let best = null;
  for (let y = shape.minY + extent.up; y <= shape.maxY - extent.down; y += 0.5) {
    const range = chartHouseBandRange(shape, y - extent.up, y + extent.down, margin);
    if (!range || range[1] - range[0] < 2 * extent.halfW) continue;
    for (let x = range[0] + extent.halfW; x <= range[1] - extent.halfW + 1e-6; x += 0.5) {
      const box = { x1: x - extent.halfW, x2: x + extent.halfW, y1: y - extent.up, y2: y + extent.down };
      if (boxes.some((b) => chartBoxesOverlap(box, b, 0.3))) continue;
      const d = Math.hypot(x - pref.x, y - pref.y);
      if (!best || d < best.d) best = { x, y, d };
    }
  }
  return best;
}

/** Rows-per-line choices for ``n`` planets, most natural first. */
function chartPerRowChoices(n) {
  const order = [2, 3, 1, 4, 5, 6, 7, 8, 9];
  return order.filter((k) => k <= Math.max(1, n));
}

/**
 * Lay out one house: sign number, sitting planets (rows), aspect eye.
 * Returns { scale, placed: [{row, x1, x2, baseline}], eye: {x, y, scale} | null }.
 */
function layoutChartHouse(cell, chips, rashiText, aspectCount, opts) {
  const shape = chartHouseShape(cell.house);
  const target = { x: cell.cx ?? 50, y: cell.cy ?? 50 };
  const crowded = chips.length > 0;
  const eyePref = aspectCount
    ? aspectClusterOriginForHouse(cell, chips.length, aspectCount, opts.manuscriptFit)
    : null;
  const rashiWidth = rashiText ? measureChartText(rashiText, CHART_FONT.rashi, 600, opts.family) : 0;
  const rashiLast = cell.house === 7;
  const hasMarks = chips.some((c) => c.parts.length);

  const buildRows = (scale, perRow) => {
    const F = CHART_FONT.planet * scale;
    const gapX = 0.45 * F;
    const rows = chartChipRows(chips, perRow).map((items) => ({
      kind: "planets",
      items,
      gapX,
      width: items.reduce((sum, c) => sum + c.width * scale, 0) + gapX * (items.length - 1),
      ascent: (hasMarks ? 0.95 : 0.82) * F,
      descent: 0.3 * F
    }));
    if (rashiText) {
      const R = CHART_FONT.rashi * Math.max(scale, 0.7);
      const rashiRow = { kind: "rashi", width: rashiWidth * Math.max(scale, 0.7), ascent: 0.74 * R, descent: 0.06 * R };
      if (rashiLast) rows.push(rashiRow);
      else rows.unshift(rashiRow);
    }
    return { rows, gap: 0.15 * F };
  };

  const boxesOf = (placed) => placed.map((p) => ({ x1: p.x1, x2: p.x2, y1: p.y1, y2: p.y2 }));

  for (const scale of CHART_LABEL_SCALES) {
    const eyeScales = aspectCount ? [scale, scale * 0.8, scale * 0.65] : [null];
    for (const eyeScale of eyeScales) {
      let best = null;
      for (const perRow of chartPerRowChoices(chips.length)) {
        const { rows, gap } = buildRows(scale, perRow);
        const candidates = chartBlockCandidates(shape, rows, gap, target, CHART_HOUSE_MARGIN);
        for (const cand of candidates.slice(0, aspectCount ? 40 : 1)) {
          let eye = null;
          if (aspectCount) {
            const extent = chartEyeExtent(aspectCount, crowded, eyeScale);
            const spot = placeChartEye(shape, extent, boxesOf(cand.placed), eyePref);
            if (!spot) continue;
            eye = { x: spot.x, y: spot.y, scale: eyeScale };
          }
          const score = cand.score + (eye ? 0.15 * Math.hypot(eye.x - eyePref.x, eye.y - eyePref.y) : 0);
          if (!best || score < best.score) best = { scale, placed: cand.placed, eye, score };
          break;
        }
        // Keep two planets a line when that fits; only fall back to other line widths otherwise.
        if (best) break;
      }
      if (best) return best;
    }
  }

  // Nothing fits even at the smallest size: smallest text, one planet a line, at the house centre.
  const scale = CHART_LABEL_SCALES[CHART_LABEL_SCALES.length - 1];
  const { rows, gap } = buildRows(scale, 1);
  const loose = chartBlockCandidates(shape, rows, gap, target, 0)[0];
  let placed = loose && loose.placed;
  if (!placed) {
    let y = target.y - (rows.reduce((s, r) => s + r.ascent + r.descent, 0) + gap * (rows.length - 1)) / 2;
    placed = rows.map((row) => {
      const p = { row, x1: target.x - row.width / 2, x2: target.x + row.width / 2, y1: y, y2: y + row.ascent + row.descent, cx: target.x, baseline: y + row.ascent };
      y = p.y2 + gap;
      return p;
    });
  }
  const eye = aspectCount ? { x: eyePref.x, y: eyePref.y, scale: scale * 0.65 } : null;
  return { scale, placed, eye };
}

/** Draw one house's sign, planets and aspect eye from {@link layoutChartHouse}. */
function appendFittedHouseLabels(g, cell, planetOpts) {
  const ns = "http://www.w3.org/2000/svg";
  const showHouseMarks = Boolean(planetOpts.showHouseMarks);
  const chips = (cell.planets || []).map((entry) =>
    measureChartPlanetChip(entry, showHouseMarks, planetOpts.family)
  );
  const rashiNum = rashiNumberFromCell(cell);
  const rashiText = rashiNum != null ? String(rashiNum) : "";
  const aspects = cell.aspecting_planets || [];
  const layout = layoutChartHouse(cell, chips, rashiText, aspects.length, planetOpts);
  const scale = layout.scale;

  // Aspect eye first (behind), then the sign and planets on top.
  if (layout.eye) {
    appendAspectEyeWithPlanets(g, aspects, layout.eye.x, layout.eye.y, {
      ...planetOpts,
      crowded: chips.length > 0,
      scale: layout.eye.scale
    });
  }

  for (const p of layout.placed) {
    if (p.row.kind === "rashi") {
      const signEl = document.createElementNS(ns, "text");
      signEl.setAttribute("x", String(p.cx));
      signEl.setAttribute("y", String(p.baseline));
      signEl.setAttribute("class", "kundali-chart-label kundali-chart-label-rashi");
      signEl.setAttribute("text-anchor", "middle");
      signEl.style.fontSize = `${CHART_FONT.rashi * Math.max(scale, 0.7)}px`;
      signEl.textContent = rashiText;
      applyChartHouseLordColor(signEl, cell);
      g.appendChild(signEl);
      continue;
    }
    let x = p.x1;
    for (const chip of p.row.items) {
      const F = CHART_FONT.planet * scale;
      const textEl = document.createElementNS(ns, "text");
      textEl.setAttribute("x", String(x));
      textEl.setAttribute("y", String(p.baseline));
      textEl.setAttribute("text-anchor", "start");
      textEl.setAttribute("class", "kundali-chart-label kundali-chart-label-planets");
      textEl.style.fontSize = `${F}px`;

      const label = document.createElementNS(ns, "tspan");
      label.textContent = chip.entry.label;
      stylePlanetTspan(label, chip.entry, planetOpts.strengthMax);
      label.style.fontSize = `${F}px`;
      textEl.appendChild(label);

      chip.parts.forEach((part, i) => {
        const el = document.createElementNS(ns, "tspan");
        if (part.colorFromPlanet) {
          applyPlanetChartColor(el, chip.entry);
          el.classList.add("kundali-chart-planet-exponent", "kundali-chart-planet-degree");
          el.style.fontSize = `${CHART_FONT.degree * scale}px`;
        } else {
          el.setAttribute("class", part.className);
          el.style.fontSize = `${CHART_FONT.power * scale}px`;
        }
        if (i === 0) el.setAttribute("dy", String(-CHART_EXPONENT_RAISE * F));
        el.textContent = part.text;
        textEl.appendChild(el);
      });
      g.appendChild(textEl);
      x += chip.width * scale + p.row.gapX;
    }
  }
}

function renderKundaliChart(chartData, chartHost = "kundali-chart", options = {}) {
  const host =
    typeof chartHost === "string" ? document.getElementById(chartHost) : chartHost;
  if (!host) return;
  host.innerHTML = "";
  if (!chartData || !Array.isArray(chartData.cells)) {
    return;
  }

  const showHouseMarks = options.showHouseMarks !== false;
  const strengthMax = chartData.strength_max;
  const hostIdEarly = typeof chartHost === "string" ? chartHost : chartHost && chartHost.id;
  const manuscriptFit =
    hostIdEarly === "kundali-chart" &&
    document.body &&
    document.body.classList.contains("kundali-page");
  const planetOpts = {
    strengthMax,
    showHouseMarks,
    manuscriptFit,
    family: chartFontFamily(host)
  };

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", "kundali-chart-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", summaryLangHi() ? "उत्तर भारतीय कुंडली चार्ट" : "North Indian kundali chart");
  const hostId = typeof chartHost === "string" ? chartHost : chartHost && chartHost.id;
  if (
    hostId === "kundali-chart" &&
    document.body &&
    document.body.classList.contains("kundali-page")
  ) {
    svg.setAttribute("preserveAspectRatio", "none");
  }

  const frame = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  frame.setAttribute("x", "0");
  frame.setAttribute("y", "0");
  frame.setAttribute("width", "100");
  frame.setAttribute("height", "100");
  frame.setAttribute("class", "kundali-chart-frame");
  svg.appendChild(frame);

  // Outer diagonals + inner diamond (midpoints of each side), not lines to center.
  const lines = [
    [0, 0, 100, 100],
    [100, 0, 0, 100],
    [50, 0, 100, 50],
    [100, 50, 50, 100],
    [50, 100, 0, 50],
    [0, 50, 50, 0]
  ];
  const linesGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  linesGroup.setAttribute("class", "kundali-chart-lines");
  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", String(x1));
    line.setAttribute("y1", String(y1));
    line.setAttribute("x2", String(x2));
    line.setAttribute("y2", String(y2));
    line.setAttribute("class", "kundali-chart-line");
    linesGroup.appendChild(line);
  }
  svg.appendChild(linesGroup);

  const labelsGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
  labelsGroup.setAttribute("class", "kundali-chart-labels");

  for (const cell of chartData.cells) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "kundali-chart-house");
    if (cell.is_lagna_house) g.classList.add("kundali-chart-house--lagna");
    appendFittedHouseLabels(g, cell, planetOpts);
    labelsGroup.appendChild(g);
  }

  svg.appendChild(labelsGroup);
  if (options.houseHits) {
    appendBirthLagnaHouseHits(svg, chartData.cells);
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-label", "Birth lagna chart");
    host.classList.add("kundali-chart-host--house-picks");
  } else {
    host.classList.remove("kundali-chart-host--house-picks");
  }
  host.appendChild(svg);
}

function kundaliElementId(idPrefix, base) {
  return idPrefix ? `${idPrefix}-${base}` : base;
}

/** DOM selectors for the standard kundali view (summary + chart + planets). */
function buildKundaliViewTargets(options = {}) {
  const idPrefix = String(options.idPrefix || "").trim();
  const dash = idPrefix ? `${idPrefix}-` : "";
  return {
    summaryTable: `#${dash}summary-table tbody`,
    chartHost: kundaliElementId(idPrefix, "kundali-chart"),
    chartHeading: kundaliElementId(idPrefix, "kundali-chart-heading"),
    planetsTable: `#${dash}planets-table tbody`,
    housePlanetsTiles: kundaliElementId(idPrefix, "house-planets-tiles"),
    planetStatusTiles: kundaliElementId(idPrefix, "planet-status-tiles"),
    skipShellUpdates: Boolean(options.skipShellUpdates)
  };
}

function createKundaliSummaryTableElement(idPrefix) {
  const table = document.createElement("table");
  table.id = kundaliElementId(idPrefix, "summary-table");
  table.className = "navatara-data-table kundali-table";
  table.appendChild(document.createElement("tbody"));
  return table;
}

function createKundaliPlanetsTableElement(idPrefix) {
  const table = document.createElement("table");
  table.id = kundaliElementId(idPrefix, "planets-table");
  table.className = "navatara-data-table kundali-table";
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const col of KUNDALI_PLANETS_TABLE_COLUMNS) {
    headerRow.appendChild(createPlanetsTableHeaderCell(col.header, col.qaKey));
  }
  thead.appendChild(headerRow);
  table.append(thead, document.createElement("tbody"));
  return table;
}

/**
 * Standard kundali panel: Summary (table + chart) and Planets table — same as kundali.html.
 * Use on auspicious and other pages that drill down into a birth chart.
 */
function createStandardKundaliPanelElement(options = {}) {
  const idPrefix = String(options.idPrefix || "slot").trim() || "slot";
  const panel = document.createElement("div");
  if (options.wrapperId) panel.id = options.wrapperId;
  if (options.wrapperClass) panel.className = options.wrapperClass;
  if (options.hidden) panel.hidden = true;

  if (options.headingText) {
    const title = document.createElement("h2");
    title.className = "result-heading";
    if (options.headingId) title.id = options.headingId;
    title.textContent = options.headingText;
    panel.appendChild(title);
  }

  const summaryRow = document.createElement("div");
  summaryRow.className = "summary-chart-row";

  const summaryWrap = document.createElement("div");
  summaryWrap.className = "summary-chart-row__summary table-wrap";
  summaryWrap.appendChild(Object.assign(document.createElement("h3"), {
    className: "result-heading kundali-chart-heading",
    textContent: "Summary"
  }));
  const summaryBodyWrap = document.createElement("div");
  summaryBodyWrap.className = "summary-chart-row__summary-body";
  summaryBodyWrap.appendChild(createKundaliSummaryTableElement(idPrefix));
  summaryWrap.appendChild(summaryBodyWrap);

  const chartWrap = document.createElement("div");
  chartWrap.className = "summary-chart-row__chart";
  chartWrap.appendChild(Object.assign(document.createElement("h3"), {
    id: kundaliElementId(idPrefix, "kundali-chart-heading"),
    className: "result-heading kundali-chart-heading",
    textContent: "Birth Chart"
  }));
  const chartHost = document.createElement("div");
  chartHost.id = kundaliElementId(idPrefix, "kundali-chart");
  chartHost.className = "kundali-chart-host";
  chartWrap.appendChild(chartHost);

  summaryRow.append(summaryWrap, chartWrap);
  panel.appendChild(summaryRow);

  const planetsSection = document.createElement("section");
  planetsSection.className = "planets-status-section";
  planetsSection.setAttribute("aria-label", KUNDALI_HOUSE_STATUS_HEADING);

  const houseBlock = document.createElement("div");
  houseBlock.className = "planets-status-block planets-status-block--house";
  houseBlock.appendChild(Object.assign(document.createElement("h2"), {
    className: "result-heading",
    textContent: KUNDALI_HOUSE_STATUS_HEADING
  }));
  const houseTiles = document.createElement("div");
  houseTiles.id = kundaliElementId(idPrefix, "house-planets-tiles");
  houseTiles.className = "house-planets-tiles";
  houseTiles.setAttribute("role", "group");
  houseTiles.setAttribute("aria-label", "Birth time planets by house");
  houseTiles.hidden = true;
  houseBlock.appendChild(houseTiles);
  planetsSection.appendChild(houseBlock);

  const planetsWrap = document.createElement("div");
  planetsWrap.className = "table-wrap planets-table-wrap";
  planetsWrap.hidden = true;
  planetsWrap.appendChild(createKundaliPlanetsTableElement(idPrefix));
  planetsSection.appendChild(planetsWrap);

  panel.appendChild(planetsSection);
  return panel;
}

/** Time, date, and place from the kundali payload (``HH:MM  D Mon YYYY  city``). */
function formatChartBirthDetails(payload) {
  const iso = String(payload?.datetime_local_iso || "").trim();
  let timePart = "";
  let dobPart = "";
  if (iso) {
    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (m) {
      const hindi = window.SaptarishiI18n &&
        window.SaptarishiI18n.getLang &&
        window.SaptarishiI18n.getLang() === "hi";
      const months = hindi
        ? [
          "जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून",
          "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"
        ]
        : [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
      const monthName = months[Number(m[2]) - 1] || m[2];
      dobPart = `${Number(m[3])} ${monthName} ${m[1]}`;
      timePart = `${m[4]}:${m[5]}`;
    }
  }
  const place =
    payload?.place_resolved?.name ||
    payload?.kundali_summary?.resolved_place ||
    payload?.place_query ||
    "";
  const cityPart = String(place).split(",")[0].trim();
  return [timePart, dobPart, cityPart].filter(Boolean).join("  ");
}

/** Format ``Birth Chart : TIME  DOB  city`` from kundali API payload. */
function formatBirthChartHeading(payload) {
  const details = formatChartBirthDetails(payload);
  const label = chartText("Birth Chart");
  return details ? `${label} : ${details}` : label;
}

function formatMainChartMenuLabel(title, payload) {
  const details = formatChartBirthDetails(payload);
  const label = chartText(title);
  return details ? `${label} : ${details}` : label;
}

function updateBirthChartHeading(payload, chartHeadingId) {
  const el = document.getElementById(chartHeadingId || "kundali-chart-heading");
  if (!el || el.tagName === "SELECT") return;
  el.textContent = formatBirthChartHeading(payload);
}

/** Options for the chart beside the summary. D1 stays first (birth chart with aspects). */
const MAIN_CHART_BIRTH_LABEL = "D1 — Lagna (Birth Chart)";
const MAIN_CHART_MENU = [
  { key: "D10", label: "D10 — Dasamsa (Career Chart)" },
  { key: "D9", label: "D9 — Navamsa (Marriage Chart)" },
  { key: "D60", label: "D60 — Shashtiamsa (Past-life Chart)" },
  { key: "D30", label: "D30 — Trimsamsa (Misfortunes Chart)" }
];

let mainChartPickerPayload = null;

/** "Planet Transit" in the chart menu: today's transit, or the one for the age picked in Your Dasha. */
const MAIN_CHART_TRANSIT_KEY = "transit";
let mainChartTransit = null;
let mainChartTransitAge = null;
let mainChartTransitLoadedAge = null;
let mainChartTransitTimer = 0;
let mainChartTransitReq = 0;

function transitChartSource(transit) {
  if (!transit || typeof transit !== "object") return null;
  const source = Array.isArray(transit.cells) && transit.cells.length
    ? transit
    : (transit.kundali_chart && typeof transit.kundali_chart === "object"
      ? transit.kundali_chart
      : transit);
  const hasCells = Array.isArray(source.cells) && source.cells.length;
  const hasPlanets = Array.isArray(source.planets) && source.planets.length;
  return hasCells || hasPlanets ? source : null;
}

function transitMenuLabel(transit) {
  return localizeTransitHeading(
    String(transit?.heading || transit?.title || "Planet Transit").trim() || "Planet Transit"
  );
}

/** Called when an age is picked in Your Dasha on the Kundali page. */
function setMainChartTransitAge(ageYears) {
  mainChartTransitAge = Number.isFinite(ageYears) ? ageYears : null;
  const select = document.getElementById("kundali-chart-select");
  if (select && select.value === MAIN_CHART_TRANSIT_KEY) loadMainChartTransit();
}

function loadMainChartTransit() {
  const payload = mainChartPickerPayload;
  if (!payload || mainChartTransitAge === mainChartTransitLoadedAge) return;
  const ageYears = mainChartTransitAge;
  const host = document.getElementById("kundali-chart");
  window.clearTimeout(mainChartTransitTimer);
  mainChartTransitTimer = window.setTimeout(async () => {
    const req = ++mainChartTransitReq;
    if (host) host.classList.add("is-loading");
    try {
      const transit = await fetchPlanetTransitFromApi(payload, ageYears);
      if (req !== mainChartTransitReq || payload !== mainChartPickerPayload) return;
      if (!transitChartSource(transit)) return;
      mainChartTransit = transit;
      mainChartTransitLoadedAge = ageYears;
      const select = document.getElementById("kundali-chart-select");
      const option = select?.querySelector(`option[value="${MAIN_CHART_TRANSIT_KEY}"]`);
      if (option) option.textContent = transitMenuLabel(transit);
      if (select && select.value === MAIN_CHART_TRANSIT_KEY) {
        renderMainKundaliChart(MAIN_CHART_TRANSIT_KEY);
      }
    } catch {
      /* keep the transit already shown */
    } finally {
      if (host && req === mainChartTransitReq) host.classList.remove("is-loading");
    }
  }, 280);
}

function ensureMainChartPickerBound() {
  const select = document.getElementById("kundali-chart-select");
  if (!select || select.dataset.bound === "1") return;
  select.dataset.bound = "1";
  select.addEventListener("change", () => {
    renderMainKundaliChart(select.value);
    if (select.value === MAIN_CHART_TRANSIT_KEY) loadMainChartTransit();
  });
}

function syncMainKundaliChartPicker(payload) {
  const select = document.getElementById("kundali-chart-select");
  if (!select) return;
  mainChartPickerPayload = payload || null;
  ensureMainChartPickerBound();

  const charts = Array.isArray(payload?.divisional_charts) ? payload.divisional_charts : [];
  const byKey = new Map(
    charts
      .filter((chart) => chart && chart.key)
      .map((chart) => [String(chart.key).toUpperCase(), chart])
  );

  select.replaceChildren();
  const birth = document.createElement("option");
  birth.value = "birth";
  birth.textContent = formatMainChartMenuLabel(MAIN_CHART_BIRTH_LABEL, payload);
  select.appendChild(birth);
  for (const item of MAIN_CHART_MENU) {
    if (!byKey.has(item.key)) continue;
    const opt = document.createElement("option");
    opt.value = item.key;
    opt.textContent = formatMainChartMenuLabel(item.label, payload);
    select.appendChild(opt);
  }
  window.clearTimeout(mainChartTransitTimer);
  mainChartTransitReq += 1;
  mainChartTransit = payload?.planet_transit || null;
  mainChartTransitAge = null;
  mainChartTransitLoadedAge = null;
  if (transitChartSource(mainChartTransit)) {
    const opt = document.createElement("option");
    opt.value = MAIN_CHART_TRANSIT_KEY;
    opt.textContent = transitMenuLabel(mainChartTransit);
    select.appendChild(opt);
  }
  select.value = "birth";
  select.title = birth.textContent;
}

function chartSourceForMainSelection(payload, key) {
  if (!payload) return null;
  const normalized = String(key || "birth").trim().toUpperCase();
  if (normalized === MAIN_CHART_TRANSIT_KEY.toUpperCase()) {
    const source = transitChartSource(mainChartTransit);
    return source ? { source, title: transitMenuLabel(mainChartTransit) } : null;
  }
  if (!normalized || normalized === "BIRTH") {
    return {
      source: payload.kundali_chart || payload,
      title: formatMainChartMenuLabel(MAIN_CHART_BIRTH_LABEL, payload)
    };
  }
  const chart = (payload.divisional_charts || []).find(
    (item) => String(item?.key || "").toUpperCase() === normalized
  );
  if (!chart || !Array.isArray(chart.planets)) return null;
  const strengthMax =
    typeof chart.strength_max === "number"
      ? chart.strength_max
      : typeof payload.strength_max === "number"
        ? payload.strength_max
        : strengthMaxFromPayload(payload);
  const menuLabel = MAIN_CHART_MENU.find((item) => item.key === normalized)?.label;
  const label = formatMainChartMenuLabel(menuLabel || chart.title || normalized, payload);
  return {
    source: {
      planets: chart.planets,
      strength_max: strengthMax
    },
    title: label
  };
}

function renderMainKundaliChart(key) {
  const host = document.getElementById("kundali-chart");
  const select = document.getElementById("kundali-chart-select");
  if (!host || !mainChartPickerPayload) return;
  const picked = chartSourceForMainSelection(mainChartPickerPayload, key);
  if (!picked) return;
  renderKundaliChart(buildNorthIndianChartFromPayload(picked.source), host, {
    houseHits: false
  });
  hideBirthChartHouseDetail(host);
  if (select) select.title = picked.title;
}

/** Fill summary table from API ``summary_table`` rows (built in kundali.py). */
function renderSummaryTableFromApiRows(summaryBody, summaryRows) {
  if (!summaryBody) return;
  summaryBody.innerHTML = "";
  for (const row of summaryRows || []) {
    summaryBody.appendChild(createSummaryLabelValueRow(row.label, row.value, row));
  }
}

/** Fill summary, chart, planets (and optional nakshatra when requested) from /api/kundali JSON. */
function renderKundaliResponseIntoPage(kundaliPayload, targets = {}) {
  lastKundaliPayload = kundaliPayload || null;
  const viewTargets = targets.summaryTable ? targets : buildKundaliViewTargets(targets);
  const summaryBody = document.querySelector(viewTargets.summaryTable || "#summary-table tbody");
  const planetsBody = document.querySelector(viewTargets.planetsTable || "#planets-table tbody");
  const chartHostId = viewTargets.chartHost || "kundali-chart";
  const chartHostEl = document.getElementById(chartHostId);

  renderSummaryTableFromApiRows(summaryBody, kundaliPayload.summary_table);
  updateBirthChartHeading(kundaliPayload, viewTargets.chartHeading || "kundali-chart-heading");
  if (chartHostEl) {
    if (chartHostId === "kundali-chart" && document.getElementById("kundali-chart-select")) {
      syncMainKundaliChartPicker(kundaliPayload);
      renderMainKundaliChart("birth");
    } else {
      const chartSource = kundaliPayload.kundali_chart || kundaliPayload;
      renderKundaliChart(buildNorthIndianChartFromPayload(chartSource), chartHostId, {
        houseHits: true
      });
      bindKundaliChartZoom(
        chartHostEl,
        chartSource,
        formatBirthChartHeading(kundaliPayload) || "Birth chart"
      );
      bindBirthLagnaHouseDetails(chartHostEl, kundaliPayload);
    }
  }
  const planetsRows = kundaliPayload.planets_table || [];
  renderPlanetsTableWithColors(planetsBody, planetsRows);
  const houseTilesEl = viewTargets.housePlanetsTiles
    ? document.getElementById(viewTargets.housePlanetsTiles)
    : document.getElementById("house-planets-tiles");
  const planetTilesEl = viewTargets.planetStatusTiles
    ? document.getElementById(viewTargets.planetStatusTiles)
    : document.getElementById("planet-status-tiles");
  const lifeAreas = houseTilesEl?.dataset.lifeAreas ? window.SaptarishiLifeAreas : null;
  if (lifeAreas) lifeAreas.render(kundaliPayload);
  else renderHousePlanetsTiles(houseTilesEl, planetsRows, {
    descriptions: kundaliPayload.house_grid_descriptions,
    houseOrder: kundaliPayload.house_tile_order,
    divisionalCharts: kundaliPayload.divisional_charts,
    strengthMax:
      typeof kundaliPayload.strength_max === "number" ? kundaliPayload.strength_max : undefined
  });
  renderPlanetStatusTiles(planetTilesEl, planetsRows, {
    descriptions: kundaliPayload.planet_grid_descriptions
  });
  applyKundaliPlanetsView(houseTilesEl || planetTilesEl || planetsBody);

  if (viewTargets.nakshatraTable) {
    const nakshatraBody = document.querySelector(viewTargets.nakshatraTable);
    if (nakshatraBody) {
      renderNakshatraTableWithColors(nakshatraBody, kundaliPayload.nakshatras || []);
    }
  }

  if (!viewTargets.skipShellUpdates) {
    if (document.getElementById("kundali-single-results")) {
      renderCurrentDashaFromPayload(kundaliPayload, { onSelectAge: setMainChartTransitAge });
    }
    renderKundaliYogasFromPayload(kundaliPayload);
    renderKundaliDoshasFromPayload(kundaliPayload);
    if (lifeAreas) lifeAreas.syncTabs(kundaliPayload);
    if (resultsEl) resultsEl.hidden = false;
    showStatusMessage("");
  }
}

const VIMSHOTTARI_TOTAL_YEARS = 120;

function parseBirthDateFromKundaliPayload(payload) {
  const iso = String(payload?.datetime_local_iso || "").trim();
  if (iso) {
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  const datePart = String(payload?.date || "").trim();
  const timePart = String(payload?.time || "00:00:00").trim() || "00:00:00";
  if (!datePart) return null;
  const parsed = new Date(`${datePart}T${timePart}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function ageYearsBetween(birthDate, asOfDate = new Date()) {
  if (!birthDate || Number.isNaN(birthDate.getTime())) return null;
  const ms = asOfDate.getTime() - birthDate.getTime();
  if (!Number.isFinite(ms) || ms < 0) return 0;
  return ms / (365.2425 * 24 * 60 * 60 * 1000);
}

function dateFromBirthAgeYears(birthDate, ageYears) {
  if (!birthDate || !Number.isFinite(ageYears)) return null;
  return new Date(birthDate.getTime() + ageYears * 365.2425 * 24 * 60 * 60 * 1000);
}

const DASHA_MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DASHA_LEVEL_HI = {
  mahadasha: "महादशा",
  antardasha: "अंतरदशा",
  pratyantardasha: "प्रत्यंतरदशा",
  sookshmadasha: "सूक्ष्मदशा",
  prana: "प्राण",
  "prana dasha": "प्राण दशा"
};

function dashaMonthLabel(indexOrName) {
  let index = -1;
  if (typeof indexOrName === "number") index = indexOrName;
  else {
    const key = String(indexOrName || "").slice(0, 3).toLowerCase();
    index = DASHA_MONTH_EN.findIndex((month) => month.toLowerCase() === key);
  }
  if (index < 0 || index > 11) return String(indexOrName ?? "");
  if (summaryLangHi()) {
    const hi = uiText(`month.dasha.${index}`);
    if (hi && hi !== `month.dasha.${index}`) return hi;
  }
  return DASHA_MONTH_EN[index];
}

function dashaLevelText(label) {
  const raw = String(label || "");
  if (!summaryLangHi()) return raw;
  return DASHA_LEVEL_HI[normalizeText(raw)] || chartText(raw);
}

function localizeEnglishMonths(text) {
  return String(text || "").replace(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g,
    (month) => dashaMonthLabel(month)
  );
}

function localizeTransitHeading(text) {
  const raw = String(text || "").trim();
  if (!summaryLangHi()) return raw;
  return localizeEnglishMonths(raw.replace(/^Planet Transit\b/i, "ग्रह गोचर"));
}

function futureTimingPlanetHi(name) {
  if (!summaryLangHi()) return "";
  return panelPlanetHi(name);
}

function futureTimingScoreHi(label) {
  const raw = String(label || "");
  if (!summaryLangHi()) return raw;
  const bands = {
    "very strong": "अति प्रबल",
    strong: "प्रबल",
    fair: "मध्यम",
    weak: "दुर्बल"
  };
  return bands[normalizeText(raw)] || raw;
}

function futureTimingRangeHi(text) {
  const raw = String(text || "");
  if (!summaryLangHi()) return raw;
  return localizeEnglishMonths(raw);
}

function futureTimingLineHi(text) {
  const raw = String(text || "").trim();
  if (!summaryLangHi() || !raw) return raw;
  const line = raw.replace(/\.$/, "");
  const planet = (name) => panelPlanetHi(name);
  let match = line.match(/^(.+?) rules house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} भाव ${match[2]} का स्वामी है।`;
  match = line.match(/^(.+?) sits in house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} भाव ${match[2]} में बैठा है।`;
  match = line.match(/^(.+?) is a karaka$/i);
  if (match && planet(match[1])) return `${planet(match[1])} कारक है।`;
  match = line.match(/^(.+?) aspects house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} भाव ${match[2]} पर दृष्टि रखता है।`;
  match = line.match(/^(.+?) occupies dusthana house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} दुष्टान भाव ${match[2]} में बैठा है।`;
  match = line.match(/^(.+?) rules dusthana house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} दुष्टान भाव ${match[2]} का स्वामी है।`;
  match = line.match(/^(.+?) on karaka sign$/i);
  if (match && planet(match[1])) return `${planet(match[1])} कारक राशि पर है।`;
  match = line.match(/^Transit (.+?) on a karaka sign$/i);
  if (match && planet(match[1])) return `गोचर में ${planet(match[1])} कारक राशि पर है।`;
  match = line.match(/^Transit (.+?) in house (\d+)$/i);
  if (match && planet(match[1])) return `गोचर में ${planet(match[1])} भाव ${match[2]} में है।`;
  match = line.match(/^(.+?) in house (\d+)$/i);
  if (match && planet(match[1])) return `${planet(match[1])} भाव ${match[2]} में है।`;
  return raw;
}

function formatDashaCalendarDate(date) {
  if (!date || Number.isNaN(date.getTime())) return "—";
  return `${date.getDate()} ${dashaMonthLabel(date.getMonth())} ${date.getFullYear()}`;
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function dashaMonthShort(date) {
  return dashaMonthLabel(date.getMonth());
}

function formatDashaYearRange(fromDate, toDate) {
  if (!fromDate || !toDate || Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return "";
  }
  return `${fromDate.getFullYear()} – ${toDate.getFullYear()}`;
}

function formatDashaMonthYearRange(fromDate, toDate) {
  if (!fromDate || !toDate || Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return "";
  }
  return `${dashaMonthShort(fromDate)} ${fromDate.getFullYear()} – ${dashaMonthShort(toDate)} ${toDate.getFullYear()}`;
}

function formatDashaDayMonthYearRange(fromDate, toDate) {
  if (!fromDate || !toDate || Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return "";
  }
  const from = `${pad2(fromDate.getDate())} ${dashaMonthShort(fromDate)}`;
  const to = `${pad2(toDate.getDate())} ${dashaMonthShort(toDate)}`;
  if (fromDate.getFullYear() === toDate.getFullYear()) {
    return `${from} – ${to} ${toDate.getFullYear()}`;
  }
  return `${from} ${fromDate.getFullYear()} – ${to} ${toDate.getFullYear()}`;
}

function formatDashaClock(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function formatDashaDayTimeRange(fromDate, toDate) {
  if (!fromDate || !toDate || Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return "";
  }
  const fromClock = formatDashaClock(fromDate);
  const toClock = formatDashaClock(toDate);
  const sameDay =
    fromDate.getFullYear() === toDate.getFullYear() &&
    fromDate.getMonth() === toDate.getMonth() &&
    fromDate.getDate() === toDate.getDate();
  if (sameDay) {
    return `${pad2(fromDate.getDate())} ${dashaMonthShort(fromDate)} ${fromDate.getFullYear()}, ${fromClock} – ${toClock}`;
  }
  const fromDay = `${pad2(fromDate.getDate())} ${dashaMonthShort(fromDate)}`;
  const toDay = `${pad2(toDate.getDate())} ${dashaMonthShort(toDate)}`;
  if (fromDate.getFullYear() === toDate.getFullYear()) {
    return `${fromDay} ${fromClock} – ${toDay} ${toClock} ${toDate.getFullYear()}`;
  }
  return `${fromDay} ${fromDate.getFullYear()} ${fromClock} – ${toDay} ${toDate.getFullYear()} ${toClock}`;
}

function formatDashaSookshmaRange(fromDate, toDate) {
  if (!fromDate || !toDate || Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
    return "";
  }
  const spanMs = toDate.getTime() - fromDate.getTime();
  if (spanMs <= 3 * 24 * 60 * 60 * 1000) {
    return formatDashaDayTimeRange(fromDate, toDate);
  }
  return formatDashaDayMonthYearRange(fromDate, toDate);
}

function dashaSpanProgress(ageYears, fromYears, toYears) {
  if (!Number.isFinite(ageYears) || !Number.isFinite(fromYears) || !Number.isFinite(toYears)) {
    return 0;
  }
  const span = toYears - fromYears;
  if (!(span > 0)) return 0;
  return Math.min(1, Math.max(0, (ageYears - fromYears) / span));
}

function formatDashaEta(snapshot) {
  const nextChangeDate = snapshot?.nextChangeDate;
  const asOfDate = snapshot?.asOfDate;
  if (nextChangeDate && asOfDate && !Number.isNaN(nextChangeDate.getTime())) {
    const ms = nextChangeDate.getTime() - asOfDate.getTime();
    if (ms <= 0) return "now";
    const minutes = Math.round(ms / 60000);
    if (minutes < 90) {
      return minutes <= 1 ? "in 1 minute" : `in ${minutes} minutes`;
    }
    const hours = Math.round(ms / 3600000);
    if (hours < 36) {
      return hours === 1 ? "in 1 hour" : `in ${hours} hours`;
    }
    const days = Math.ceil(ms / (24 * 60 * 60 * 1000));
    return days === 1 ? "in 1 day" : `in ${days} days`;
  }
  const days = snapshot?.daysUntilNext;
  if (!Number.isFinite(days)) return "";
  if (days <= 0) return "today";
  if (days === 1) return "in 1 day";
  return `in ${days} days`;
}

function dashaChangeLevel(current, next) {
  if (!current || !next) return null;
  if (current.mahadashaKey !== next.mahadashaKey) {
    return {
      level: "Mahadasha",
      key: next.mahadashaKey,
      name: next.mahadashaName,
      range: next.mahadashaRange
    };
  }
  if (current.antardashaKey !== next.antardashaKey) {
    return {
      level: "Antardasha",
      key: next.antardashaKey,
      name: next.antardashaName,
      range: next.antardashaRange
    };
  }
  if (current.pratyantardashaKey !== next.pratyantardashaKey) {
    return {
      level: "Pratyantardasha",
      key: next.pratyantardashaKey,
      name: next.pratyantardashaName,
      range: next.pratyantardashaRange
    };
  }
  if (current.sookshmadashaKey !== next.sookshmadashaKey) {
    return {
      level: "Sookshmadasha",
      key: next.sookshmadashaKey,
      name: next.sookshmadashaName,
      range: next.sookshmadashaRange
    };
  }
  return {
    level: "Prana dasha",
    key: next.pranadashaKey,
    name: next.pranadashaName,
    range: next.pranadashaRange
  };
}

function formatDashaPlanetWithRange(planetName, rangeText) {
  const name = String(planetName || "").trim() || "—";
  const range = String(rangeText || "").trim();
  return range ? `${name} (${range})` : name;
}

function vimshottariSequence() {
  const order = C.VIMSHOTTARI_PLANET_ORDER || [];
  return order.map((name) => normalizeText(name)).filter(Boolean);
}

function planetMahadashaYearsMap(planets) {
  const out = {};
  for (const planet of planets || []) {
    if (!planet || typeof planet !== "object") continue;
    const key = normalizeText(planet.name);
    if (!key || key === "ascendant") continue;
    const years = Number(planet.mahadasha_years);
    if (Number.isFinite(years) && years > 0) out[key] = years;
  }
  return out;
}

function findMahadashaPeriodAtAge(planets, ageYears) {
  let current = null;
  for (const planet of planets || []) {
    if (!planet || typeof planet !== "object") continue;
    const key = normalizeText(planet.name);
    if (!key || key === "ascendant") continue;
    const age = planet.age && typeof planet.age === "object" ? planet.age : null;
    if (!age) continue;
    const fromYears = Number(age.from_years);
    const toYears = Number(age.to_years);
    if (!Number.isFinite(fromYears) || !Number.isFinite(toYears)) continue;
    if (ageYears < fromYears || ageYears >= toYears) continue;
    current = {
      planet: key,
      fromYears,
      toYears,
      mahadashaYears: Number(planet.mahadasha_years) || toYears - fromYears
    };
    break;
  }
  return current;
}

function listMahadashaPeriods(planets) {
  const periods = [];
  for (const planet of planets || []) {
    if (!planet || typeof planet !== "object") continue;
    const key = normalizeText(planet.name);
    if (!key || key === "ascendant") continue;
    const age = planet.age && typeof planet.age === "object" ? planet.age : null;
    if (!age) continue;
    const fromYears = Number(age.from_years);
    const toYears = Number(age.to_years);
    if (!Number.isFinite(fromYears) || !Number.isFinite(toYears)) continue;
    periods.push({
      planet: key,
      fromYears,
      toYears,
      mahadashaYears: Number(planet.mahadasha_years) || toYears - fromYears
    });
  }
  periods.sort((a, b) => a.fromYears - b.fromYears);
  return periods;
}

function findNextMahadashaPeriod(planets, currentMahadasha) {
  if (!currentMahadasha) return null;
  const periods = listMahadashaPeriods(planets);
  const currentIdx = periods.findIndex(
    (period) =>
      period.planet === currentMahadasha.planet &&
      Math.abs(period.fromYears - currentMahadasha.fromYears) < 1e-6
  );
  if (currentIdx < 0 || currentIdx + 1 >= periods.length) return null;
  return periods[currentIdx + 1];
}

function buildSubPeriodAtOffset(options) {
  const {
    startLord,
    parentDurationYears,
    ageOffsetYears,
    durations,
    sequence
  } = options;
  if (!startLord || !sequence.length || !(parentDurationYears > 0)) return null;
  const startIdx = sequence.indexOf(startLord);
  if (startIdx < 0) return null;

  let cursor = 0;
  for (let i = 0; i < sequence.length; i += 1) {
    const lord = sequence[(startIdx + i) % sequence.length];
    const lordYears = Number(durations[lord] || 0);
    if (!(lordYears > 0)) continue;
    const duration = (lordYears / VIMSHOTTARI_TOTAL_YEARS) * parentDurationYears;
    const next = cursor + duration;
    if (ageOffsetYears >= cursor && ageOffsetYears < next) {
      return {
        planet: lord,
        fromOffset: cursor,
        toOffset: next,
        durationYears: duration
      };
    }
    cursor = next;
  }
  return null;
}

function listSubPeriods(options) {
  const { startLord, parentFromYears, parentDurationYears, durations, sequence } = options;
  if (!startLord || !sequence.length || !(parentDurationYears > 0) || !Number.isFinite(parentFromYears)) {
    return [];
  }
  const startIdx = sequence.indexOf(startLord);
  if (startIdx < 0) return [];
  const periods = [];
  let cursor = 0;
  for (let i = 0; i < sequence.length; i += 1) {
    const lord = sequence[(startIdx + i) % sequence.length];
    const lordYears = Number(durations[lord] || 0);
    if (!(lordYears > 0)) continue;
    const duration = (lordYears / VIMSHOTTARI_TOTAL_YEARS) * parentDurationYears;
    periods.push({
      planet: lord,
      fromOffset: cursor,
      toOffset: cursor + duration,
      fromYears: parentFromYears + cursor,
      toYears: parentFromYears + cursor + duration,
      durationYears: duration
    });
    cursor += duration;
  }
  return periods;
}

function withDashaAbsoluteYears(period, parentFromYears) {
  if (!period || !Number.isFinite(parentFromYears)) return null;
  return {
    ...period,
    fromYears: parentFromYears + period.fromOffset,
    toYears: parentFromYears + period.toOffset
  };
}

function nestVimshottariDashaLevels(mahadasha, ageYears, planets) {
  if (!mahadasha) {
    return { antar: null, pratyantar: null, sookshma: null, prana: null };
  }
  const sequence = vimshottariSequence();
  const durations = planetMahadashaYearsMap(planets);
  const mdDuration = mahadasha.toYears - mahadasha.fromYears;
  const mdOffset = Math.max(0, ageYears - mahadasha.fromYears);

  const antar = withDashaAbsoluteYears(
    buildSubPeriodAtOffset({
      startLord: mahadasha.planet,
      parentDurationYears: mdDuration,
      ageOffsetYears: mdOffset,
      durations,
      sequence
    }),
    mahadasha.fromYears
  );
  const pratyantar = antar
    ? withDashaAbsoluteYears(
        buildSubPeriodAtOffset({
          startLord: antar.planet,
          parentDurationYears: antar.durationYears,
          ageOffsetYears: Math.max(0, ageYears - antar.fromYears),
          durations,
          sequence
        }),
        antar.fromYears
      )
    : null;
  const sookshma = pratyantar
    ? withDashaAbsoluteYears(
        buildSubPeriodAtOffset({
          startLord: pratyantar.planet,
          parentDurationYears: pratyantar.durationYears,
          ageOffsetYears: Math.max(0, ageYears - pratyantar.fromYears),
          durations,
          sequence
        }),
        pratyantar.fromYears
      )
    : null;
  const prana = sookshma
    ? withDashaAbsoluteYears(
        buildSubPeriodAtOffset({
          startLord: sookshma.planet,
          parentDurationYears: sookshma.durationYears,
          ageOffsetYears: Math.max(0, ageYears - sookshma.fromYears),
          durations,
          sequence
        }),
        sookshma.fromYears
      )
    : null;
  return { antar, pratyantar, sookshma, prana };
}

/**
 * Next dasha moment: advance the finest level first (prana → sookshma →
 * pratyantar → antar → maha).
 */
function findNextDashaMoment(mahadasha, ageYears, planets) {
  if (!mahadasha) return null;
  const nested = nestVimshottariDashaLevels(mahadasha, ageYears, planets);
  const eps = 1e-8;
  const { antar, pratyantar, sookshma, prana } = nested;

  if (prana && sookshma && prana.toYears < sookshma.toYears - eps) {
    return { ageYears: prana.toYears + eps, mahadasha };
  }
  if (sookshma && pratyantar && sookshma.toYears < pratyantar.toYears - eps) {
    return { ageYears: sookshma.toYears + eps, mahadasha };
  }
  if (pratyantar && antar && pratyantar.toYears < antar.toYears - eps) {
    return { ageYears: pratyantar.toYears + eps, mahadasha };
  }
  if (antar && antar.toYears < mahadasha.toYears - eps) {
    return { ageYears: antar.toYears + eps, mahadasha };
  }

  const nextMahadasha = findNextMahadashaPeriod(planets, mahadasha);
  if (!nextMahadasha) return null;
  return { ageYears: nextMahadasha.fromYears, mahadasha: nextMahadasha };
}

function dashaSnapshotLevelFields(birthDate, ageYears, period, nameKey, rangeKey, yearsKey, progressKey, formatRange) {
  const fromDate = period ? dateFromBirthAgeYears(birthDate, period.fromYears) : null;
  const toDate = period ? dateFromBirthAgeYears(birthDate, period.toYears) : null;
  return {
    [nameKey]: period ? toTitleCaseWords(period.planet) : "—",
    [rangeKey]: period && formatRange ? formatRange(fromDate, toDate) : "",
    [yearsKey]: period?.durationYears || 0,
    [progressKey]: dashaSpanProgress(ageYears, period?.fromYears, period?.toYears)
  };
}

function buildDashaLevelSnapshot(birthDate, mahadasha, ageYears, planets) {
  if (!birthDate || !mahadasha) return null;
  const nested = nestVimshottariDashaLevels(mahadasha, ageYears, planets);
  const mdDuration = mahadasha.toYears - mahadasha.fromYears;
  const mdFromDate = dateFromBirthAgeYears(birthDate, mahadasha.fromYears);
  const mdToDate = dateFromBirthAgeYears(birthDate, mahadasha.toYears);

  return {
    mahadashaName: toTitleCaseWords(mahadasha.planet),
    mahadashaRange: formatDashaYearRange(mdFromDate, mdToDate),
    mahadashaKey: mahadasha.planet,
    mahadashaYears: mdDuration,
    mahadashaProgress: dashaSpanProgress(ageYears, mahadasha.fromYears, mahadasha.toYears),
    antardashaKey: nested.antar?.planet || "",
    pratyantardashaKey: nested.pratyantar?.planet || "",
    sookshmadashaKey: nested.sookshma?.planet || "",
    pranadashaKey: nested.prana?.planet || "",
    ...dashaSnapshotLevelFields(
      birthDate,
      ageYears,
      nested.antar,
      "antardashaName",
      "antardashaRange",
      "antardashaYears",
      "antardashaProgress",
      formatDashaMonthYearRange
    ),
    ...dashaSnapshotLevelFields(
      birthDate,
      ageYears,
      nested.pratyantar,
      "pratyantardashaName",
      "pratyantardashaRange",
      "pratyantardashaYears",
      "pratyantardashaProgress",
      formatDashaDayMonthYearRange
    ),
    ...dashaSnapshotLevelFields(
      birthDate,
      ageYears,
      nested.sookshma,
      "sookshmadashaName",
      "sookshmadashaRange",
      "sookshmadashaYears",
      "sookshmadashaProgress",
      formatDashaSookshmaRange
    ),
    ...dashaSnapshotLevelFields(
      birthDate,
      ageYears,
      nested.prana,
      "pranadashaName",
      "pranadashaRange",
      "pranadashaYears",
      "pranadashaProgress",
      formatDashaDayTimeRange
    )
  };
}

function computeCurrentDashaSnapshot(payload, asOfDate = new Date()) {
  const apiSnap = payload?.current_dasha;
  if (apiSnap?.current) {
    const asOf =
      apiSnap.as_of_iso != null ? new Date(apiSnap.as_of_iso) : asOfDate;
    const nextChange =
      apiSnap.next_change_iso != null ? new Date(apiSnap.next_change_iso) : null;
    return {
      current: apiSnap.current,
      next: apiSnap.next || null,
      asOfDate: asOf && !Number.isNaN(asOf.getTime()) ? asOf : asOfDate,
      nextChangeDate:
        nextChange && !Number.isNaN(nextChange.getTime()) ? nextChange : null,
      daysUntilNext:
        typeof apiSnap.days_until_next === "number" ? apiSnap.days_until_next : null
    };
  }

  const birthDate = parseBirthDateFromKundaliPayload(payload);
  if (!birthDate) return null;
  const ageYears = ageYearsBetween(birthDate, asOfDate);
  if (ageYears == null) return null;

  const planets = Array.isArray(payload?.planets) ? payload.planets : [];
  const mahadasha = findMahadashaPeriodAtAge(planets, ageYears);
  if (!mahadasha) return null;

  const current = buildDashaLevelSnapshot(birthDate, mahadasha, ageYears, planets);
  if (!current) return null;

  const nextMoment = findNextDashaMoment(mahadasha, ageYears, planets);
  const next = nextMoment
    ? buildDashaLevelSnapshot(
        birthDate,
        nextMoment.mahadasha,
        nextMoment.ageYears,
        planets
      )
    : null;

  const nextChangeDate = nextMoment
    ? dateFromBirthAgeYears(birthDate, nextMoment.ageYears)
    : null;
  const dayMs = 24 * 60 * 60 * 1000;
  const daysUntilNext =
    nextChangeDate && !Number.isNaN(nextChangeDate.getTime())
      ? Math.ceil((nextChangeDate.getTime() - asOfDate.getTime()) / dayMs)
      : null;

  return { current, next, asOfDate, nextChangeDate, daysUntilNext };
}

const DASHA_AGE_LINE_MAX = 120;
const DASHA_DAY_MS = 24 * 60 * 60 * 1000;

/** The five levels, outermost first, as the rings and rows show them. */
const DASHA_LEVELS = [
  { label: "Mahadasha", role: "dasha.role.0", ring: "#f5d98f" },
  { label: "Antardasha", role: "dasha.role.1", ring: "#e0a85a" },
  { label: "Pratyantardasha", role: "dasha.role.2", ring: "#d98a4a" },
  { label: "Sookshmadasha", role: "dasha.role.3", ring: "#7fc98a" },
  { label: "Prana", role: "dasha.role.4", ring: "#b9dcb9" }
];

/** What each planet's dasha is about: the first significations in the planet database. */
const DASHA_PLANET_THEME = {
  sun: ["soul, father, vitality and authority", "आत्मा, पिता, ऊर्जा और अधिकार"],
  moon: ["mind, mother, emotions and home", "मन, माता, भावनाएँ और घर"],
  mars: ["courage, energy, siblings and land", "साहस, ऊर्जा, भाई-बहन और भूमि"],
  mercury: ["intelligence, speech, communication and business", "बुद्धि, वाणी, संवाद और व्यापार"],
  jupiter: ["wisdom, children, wealth and dharma", "ज्ञान, संतान, धन और धर्म"],
  venus: ["love, marriage, beauty and pleasure", "प्रेम, विवाह, सौंदर्य और सुख"],
  saturn: ["karma, discipline, longevity and career", "कर्म, अनुशासन, आयु और करियर"],
  rahu: ["desire, ambition, foreign lands and technology", "इच्छा, महत्वाकांक्षा, विदेश और तकनीक"],
  ketu: ["detachment, spirituality, research and intuition", "वैराग्य, आध्यात्म, शोध और अंतर्ज्ञान"]
};

const DASHA_PLANET_SHORT = {
  sun: ["Su", "सू"],
  moon: ["Mo", "चं"],
  mars: ["Ma", "मं"],
  mercury: ["Me", "बु"],
  jupiter: ["Ju", "गु"],
  venus: ["Ve", "शु"],
  saturn: ["Sa", "श"],
  rahu: ["Ra", "रा"],
  ketu: ["Ke", "के"]
};

function dashaTreeLevels() {
  return [
    { label: "Mahadasha", formatRange: formatDashaYearRange },
    { label: "Antardasha", formatRange: formatDashaMonthYearRange },
    { label: "Pratyantardasha", formatRange: formatDashaDayMonthYearRange },
    { label: "Sookshmadasha", formatRange: formatDashaSookshmaRange },
    { label: "Prana", formatRange: formatDashaDayTimeRange }
  ];
}

function dashaPathAtAge(ageYears, planets) {
  const lookupAge = Math.min(Math.max(ageYears, 0), DASHA_AGE_LINE_MAX - 1e-6);
  const maha = findMahadashaPeriodAtAge(planets, lookupAge);
  if (!maha) return [];
  const nested = nestVimshottariDashaLevels(maha, lookupAge, planets);
  return [
    { levelIndex: 0, period: maha },
    { levelIndex: 1, period: nested.antar },
    { levelIndex: 2, period: nested.pratyantar },
    { levelIndex: 3, period: nested.sookshma },
    { levelIndex: 4, period: nested.prana }
  ].filter((row) => row.period);
}

function clampDashaAge(ageYears) {
  return Math.min(DASHA_AGE_LINE_MAX, Math.max(0, Number(ageYears) || 0));
}

function planetTableRowByName(rows, planetName) {
  const want = normalizeText(planetName);
  if (!want) return null;
  return (Array.isArray(rows) ? rows : []).find((row) => normalizeText(row?.planet) === want) || null;
}

function houseLordNameFromRow(row) {
  const lord = row?.house_lord;
  if (lord && typeof lord === "object") return String(lord.name || "").trim();
  return String(lord || "").trim();
}

/** Houses whose rashi lord is this planet; Rahu/Ketu fall back to the house they sit in. */
function housesGovernedByPlanet(planetsTable, planetName) {
  const want = normalizeText(planetName);
  if (!want) return [];
  const byHouse = groupPlanetsTableRowsByHouse(planetsTable);
  const governed = [];
  for (let houseNum = 1; houseNum <= 12; houseNum += 1) {
    const sample = (byHouse[houseNum] || [])[0];
    if (sample && normalizeText(houseLordNameFromRow(sample)) === want) {
      governed.push(houseNum);
    }
  }
  if (governed.length) return governed;
  const occupy = planetTableRowByName(planetsTable, planetName);
  const houseNum = Number(houseFromTableRow(occupy || {}).number);
  return houseNum >= 1 && houseNum <= 12 ? [houseNum] : [];
}

function dashaPlanetName(planetKey) {
  const key = normalizeText(planetKey);
  return (summaryLangHi() && panelPlanetHi(key)) || toTitleCaseWords(key) || "—";
}

function dashaPlanetShort(planetKey) {
  const short = DASHA_PLANET_SHORT[normalizeText(planetKey)];
  if (!short) return dashaPlanetName(planetKey).slice(0, 2);
  return summaryLangHi() ? short[1] : short[0];
}

function dashaPlanetTheme(planetKey) {
  const theme = DASHA_PLANET_THEME[normalizeText(planetKey)];
  if (!theme) return "";
  return summaryLangHi() ? theme[1] : theme[0];
}

function dashaLocale() {
  return summaryLangHi() ? "hi-IN" : "en-IN";
}

function dashaMonthLong(date) {
  try {
    return new Intl.DateTimeFormat(dashaLocale(), { month: "long" }).format(date);
  } catch {
    return dashaMonthLabel(date.getMonth());
  }
}

function dashaWeekdayShort(date) {
  try {
    return new Intl.DateTimeFormat(dashaLocale(), { weekday: "short" }).format(date);
  } catch {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
  }
}

function sameCalendarDay(a, b) {
  return (
    a && b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isoDateOnly(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** "3 years left", "26 days left", "9 hours left" from now (or the picked date) to the end. */
function formatDashaTimeLeft(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "";
  const pick = (one, many, n) => uiTextFmt(n === 1 ? one : many, { n });
  const days = ms / DASHA_DAY_MS;
  if (days >= 730) return pick("dasha.left.year", "dasha.left.years", Math.floor(days / 365.25));
  if (days >= 60) return pick("dasha.left.month", "dasha.left.months", Math.floor(days / 30.44));
  if (days >= 2) return pick("dasha.left.day", "dasha.left.days", Math.floor(days));
  const hours = ms / 3600000;
  if (hours >= 1) return pick("dasha.left.hour", "dasha.left.hours", Math.floor(hours));
  return pick("dasha.left.minute", "dasha.left.minutes", Math.max(1, Math.round(ms / 60000)));
}

/** When the next period of this level starts, as precisely as that level needs. */
function formatDashaNextStart(levelIndex, date) {
  if (!date || Number.isNaN(date.getTime())) return "";
  const month = dashaMonthShort(date);
  if (levelIndex === 0) return String(date.getFullYear());
  if (levelIndex === 1) return `${month} ${date.getFullYear()}`;
  if (levelIndex === 2) return `${date.getDate()} ${month} ${date.getFullYear()}`;
  if (levelIndex === 3) return `${date.getDate()} ${month}`;
  return `${date.getDate()} ${month}, ${formatDashaClock(date)}`;
}

/** "Rules houses 4, 9 · sits in house 7" for a dasha lord, from this chart. */
function dashaLordHousesLine(payload, planetKey) {
  const table = payload?.planets_table || [];
  const ruled = housesGovernedByPlanet(table, planetKey);
  const sitRow = planetTableRowByName(table, planetKey);
  const sits = Number(houseFromTableRow(sitRow || {}).number);
  const parts = [];
  const key = normalizeText(planetKey);
  if (ruled.length && key !== "rahu" && key !== "ketu") {
    parts.push(uiTextFmt(ruled.length === 1 ? "dasha.rulesHouse" : "dasha.rulesHouses", { houses: ruled.join(", ") }));
  }
  if (sits >= 1 && sits <= 12) parts.push(uiTextFmt("dasha.sitsHouse", { house: sits }));
  const line = parts.join(" · ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

function dashaSvgEl(tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, String(value)));
  return el;
}

const DASHA_NO_COLOR = "#8b6914";

/** The planet's colour in the kundali chart: green strong, red weak. */
function dashaPlanetColor(planets, name) {
  const want = normalizeText(name);
  const raw = String(planets.find((p) => normalizeText(p?.name) === want)?.planet_status_color || "").trim();
  return /^#[0-9a-f]{6}$/i.test(raw) ? raw : DASHA_NO_COLOR;
}

/** ``share`` (0–1) of ``hex``, the rest of ``base``. */
function mixDashaColor(hex, share, base = "#ffffff") {
  const part = (color, at) => parseInt(color.slice(at, at + 2), 16);
  return `#${[1, 3, 5]
    .map((at) => Math.round(part(hex, at) * share + part(base, at) * (1 - share)).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** One dasha card in its planet's colour: the mahadasha card is filled, the ones inside it are light. */
function applyDashaBoxColors(box, color, filled) {
  const vars = filled
    ? {
        bg: color, fg: "#ffffff", name: "#ffffff", edge: color, muted: mixDashaColor(color, 0.12), accent: "#ffffff",
        "note-bg": mixDashaColor(color, 0.82, "#000000"), "note-fg": "#ffffff", dot: "#ffffff"
      }
    : {
        bg: mixDashaColor(color, 0.05), fg: "#2b1d0e", name: color, edge: mixDashaColor(color, 0.5), muted: "#5b4a30", accent: color,
        "note-bg": mixDashaColor(color, 0.12), "note-fg": "#2b1d0e", dot: color
      };
  Object.entries(vars).forEach(([key, value]) => box.style.setProperty(`--bx-${key}`, value));
}

/** Each dasha as a circle inside the one above it, all resting on the same bottom edge. */
function createDashaNestSvg(levels, chainText, planets) {
  const svg = dashaSvgEl("svg", { viewBox: "0 0 160 160", class: "dasha-nest__svg", role: "img" });
  svg.setAttribute("aria-label", uiTextFmt("dasha.nestAria", { chain: chainText }));
  levels.forEach((level, index) => {
    const color = dashaPlanetColor(planets, level.planet);
    const fill = index === 0 ? color : mixDashaColor(color, 0.1);
    const edge = index === 0 ? color : mixDashaColor(color, 0.6);
    const ink = index === 0 ? "#ffffff" : color;
    const r = 70 - 13 * index;
    const cy = 84 + 13 * index;
    svg.appendChild(dashaSvgEl("circle", { cx: 80, cy, r, fill, stroke: edge, "stroke-width": 2 }));
    if (index < 4) {
      const label = dashaSvgEl("text", {
        x: 80,
        y: 31 + 26 * index,
        "text-anchor": "middle",
        "font-size": index === 0 ? 11 : 10,
        "font-weight": 700,
        fill: ink,
        class: "dasha-nest__mark"
      });
      label.textContent = dashaPlanetShort(level.planet);
      svg.appendChild(label);
    }
  });
  const inner = levels.length - 1;
  if (inner >= 0) {
    const cy = 84 + 13 * inner;
    const dot = dashaPlanetColor(planets, levels[inner].planet);
    svg.appendChild(dashaSvgEl("circle", { cx: 80, cy, r: 10, fill: "none", stroke: dot, "stroke-opacity": 0.35, "stroke-width": 2 }));
    svg.appendChild(dashaSvgEl("circle", { cx: 80, cy, r: 6, fill: dot }));
  }
  return svg;
}

/** The sub-periods inside one dasha as a thin bar: passed, the one running, still to come. */
function createDashaSubBar(level, ageYears, ctx) {
  const subs = listSubPeriods({
    startLord: level.planet,
    parentFromYears: level.fromYears,
    parentDurationYears: level.toYears - level.fromYears,
    durations: planetMahadashaYearsMap(ctx.planets),
    sequence: vimshottariSequence()
  });
  if (!subs.length) return null;
  const span = level.toYears - level.fromYears;
  const bar = dashaEl("div", "dasha-box__bar");
  bar.setAttribute("role", "img");
  let nowName = "";
  subs.forEach((sub) => {
    const width = ((sub.toYears - sub.fromYears) / span) * 100;
    const state = ageYears >= sub.toYears ? "past" : ageYears >= sub.fromYears ? "now" : "future";
    if (state === "now") nowName = dashaPlanetName(sub.planet);
    const seg = dashaEl("span", "dasha-box__seg", width >= 7 ? dashaPlanetShort(sub.planet) : "");
    seg.dataset.state = state;
    const color = dashaPlanetColor(ctx.planets, sub.planet);
    seg.style.background = state === "now" ? color : mixDashaColor(color, state === "past" ? 0.32 : 0.12);
    seg.style.color = state === "now" ? "#ffffff" : mixDashaColor(color, 0.85, "#000000");
    seg.style.width = `${width.toFixed(2)}%`;
    seg.title = dashaPlanetName(sub.planet);
    bar.appendChild(seg);
  });
  bar.setAttribute(
    "aria-label",
    `${subs.map((sub) => dashaPlanetName(sub.planet)).join(", ")}${nowName ? ` · ${uiTextFmt("dasha.barNow", { planet: nowName })}` : ""}`
  );
  return { bar, count: subs.length };
}

function dashaEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

/** Every level at the picked moment: planet, dates, progress, time left and the next planet. */
function dashaLevelsAt(ageYears, atDate, ctx) {
  const path = dashaPathAtAge(ageYears, ctx.planets);
  const formats = dashaTreeLevels();
  return path.map(({ levelIndex, period }) => {
    const fromDate = dateFromBirthAgeYears(ctx.birthDate, period.fromYears);
    const toDate = dateFromBirthAgeYears(ctx.birthDate, period.toYears);
    const nextPath = dashaPathAtAge(period.toYears + 1e-7, ctx.planets);
    const next = period.toYears < DASHA_AGE_LINE_MAX
      ? nextPath.find((row) => row.levelIndex === levelIndex)?.period || null
      : null;
    return {
      levelIndex,
      planet: period.planet,
      fromYears: period.fromYears,
      toYears: period.toYears,
      range: formats[levelIndex].formatRange(fromDate, toDate),
      progress: dashaSpanProgress(ageYears, period.fromYears, period.toYears),
      leftMs: toDate ? toDate.getTime() - atDate.getTime() : NaN,
      next: next ? { planet: next.planet, start: toDate } : null
    };
  });
}

/** Colours for one date or one part of the life bar, from its mahadasha planet. */
function setDashaPlanetColor(el, planets, name) {
  const color = dashaPlanetColor(planets, name);
  el.style.setProperty("--dasha-color", color);
  el.style.setProperty("--dasha-soft", `${color}1a`);
  el.style.setProperty("--dasha-past", `${color}47`);
}

function createDashaDatePicker(ctx, onPick) {
  const card = dashaEl("div", "dasha-pick");

  const top = dashaEl("div", "dasha-pick__top");
  const prev = dashaEl("button", "dasha-pick__step");
  prev.type = "button";
  prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  bindUiText(prev, "dasha.prevMonth", "aria");
  const next = dashaEl("button", "dasha-pick__step");
  next.type = "button";
  next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  bindUiText(next, "dasha.nextMonth", "aria");
  const title = dashaEl("div", "dasha-pick__title");
  const monthEl = dashaEl("div", "dasha-pick__month");
  const ageEl = dashaEl("div", "dasha-pick__age");
  title.append(monthEl, ageEl);
  top.append(prev, title, next);

  const week = dashaEl("div", "dasha-pick__week");
  week.setAttribute("role", "group");

  const foot = dashaEl("div", "dasha-pick__foot");
  const calendarBtn = dashaEl("button", "dasha-pick__calendar");
  calendarBtn.type = "button";
  bindUiText(calendarBtn, "dasha.pickDate");
  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.className = "dasha-pick__input";
  dateInput.hidden = true;
  bindUiText(dateInput, "dasha.pickDateLabel", "aria");
  const nowEl = dashaEl("button", "dasha-pick__now");
  nowEl.type = "button";
  foot.append(calendarBtn, nowEl);

  card.append(top, week, foot, dateInput);

  const minDate = ctx.birthDate;
  const maxDate = dateFromBirthAgeYears(ctx.birthDate, DASHA_AGE_LINE_MAX - 1e-6);
  if (minDate && !Number.isNaN(minDate.getTime())) dateInput.min = isoDateOnly(minDate);
  if (maxDate && !Number.isNaN(maxDate.getTime())) dateInput.max = isoDateOnly(maxDate);

  /** Same clock time on another day, kept inside birth … 120 years. */
  function onDay(year, month, day) {
    const base = ctx.selectedDate;
    const last = new Date(year, month + 1, 0).getDate();
    const date = new Date(year, month, Math.min(day, last), base.getHours(), base.getMinutes(), base.getSeconds());
    if (minDate && date < minDate) return new Date(minDate.getTime());
    if (maxDate && date > maxDate) return new Date(maxDate.getTime());
    return date;
  }

  function outOfRange(date) {
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return (minDate && endOfDay < minDate) || (maxDate && startOfDay > maxDate);
  }

  function render() {
    const selected = ctx.selectedDate;
    monthEl.textContent = `${dashaMonthLong(selected)} ${selected.getFullYear()}`;
    const age = Math.floor(clampDashaAge(ageYearsBetween(ctx.birthDate, selected) || 0) + 1e-9);
    ageEl.textContent = uiTextFmt("dasha.ageYears", { n: age });
    week.setAttribute("aria-label", monthEl.textContent);
    week.replaceChildren();
    const start = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate() - selected.getDay());
    for (let i = 0; i < 7; i += 1) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const btn = dashaEl("button", "dasha-pick__day");
      btn.type = "button";
      btn.append(dashaEl("span", "dasha-pick__wd", dashaWeekdayShort(day)), dashaEl("span", "dasha-pick__dn", String(day.getDate())));
      const on = sameCalendarDay(day, selected);
      btn.classList.toggle("is-on", on);
      btn.classList.toggle("is-today", sameCalendarDay(day, ctx.liveDate));
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", `${day.getDate()} ${dashaMonthLong(day)} ${day.getFullYear()}`);
      btn.disabled = Boolean(outOfRange(day));
      const dayAge = clampDashaAge(ageYearsBetween(ctx.birthDate, onDay(day.getFullYear(), day.getMonth(), day.getDate())) || 0);
      const mahadasha = listMahadashaPeriods(ctx.planets).find((p) => dayAge >= p.fromYears && dayAge < p.toYears);
      setDashaPlanetColor(btn, ctx.planets, mahadasha?.planet);
      btn.addEventListener("click", () => onPick(onDay(day.getFullYear(), day.getMonth(), day.getDate())));
      week.appendChild(btn);
    }
    const isNow = Math.abs(selected.getTime() - ctx.liveDate.getTime()) < 60000;
    nowEl.classList.toggle("is-live", isNow);
    nowEl.disabled = isNow;
    bindUiText(nowEl, isNow ? "dasha.nowLive" : "dasha.backToNow");
    dateInput.value = isoDateOnly(selected);
    prev.disabled = Boolean(minDate && new Date(selected.getFullYear(), selected.getMonth(), 0) < minDate);
    next.disabled = Boolean(maxDate && new Date(selected.getFullYear(), selected.getMonth() + 1, 1) > maxDate);
  }

  prev.addEventListener("click", () => {
    const s = ctx.selectedDate;
    onPick(onDay(s.getFullYear(), s.getMonth() - 1, s.getDate()));
  });
  next.addEventListener("click", () => {
    const s = ctx.selectedDate;
    onPick(onDay(s.getFullYear(), s.getMonth() + 1, s.getDate()));
  });
  nowEl.addEventListener("click", () => onPick(new Date(ctx.liveDate.getTime())));
  calendarBtn.addEventListener("click", () => {
    dateInput.hidden = false;
    try {
      if (typeof dateInput.showPicker === "function") {
        dateInput.showPicker();
        return;
      }
    } catch {
      /* showPicker needs a user gesture in some browsers; the field stays open */
    }
    dateInput.focus();
  });
  dateInput.addEventListener("change", () => {
    const match = String(dateInput.value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return;
    dateInput.hidden = true;
    onPick(onDay(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  });

  return { el: card, render };
}

/** The mahadashas of a whole life as one ribbon, with a marker at the picked age. */
function createDashaLifeRibbon(ctx, onPick) {
  const wrap = dashaEl("div", "dasha-ribbon");
  const head = dashaEl("div", "dasha-ribbon__head");
  const title = dashaEl("h3", "dasha-ribbon__title");
  bindUiText(title, "dasha.lifeTitle");
  const spanEl = dashaEl("span", "dasha-ribbon__span");
  head.append(title, spanEl);

  const periods = listMahadashaPeriods(ctx.planets)
    .map((period) => ({
      ...period,
      from: Math.max(0, period.fromYears),
      to: Math.min(DASHA_AGE_LINE_MAX, period.toYears)
    }))
    .filter((period) => period.to > period.from);
  const endAge = periods.length ? periods[periods.length - 1].to : DASHA_AGE_LINE_MAX;
  const pct = (age) => `${(Math.min(endAge, Math.max(0, age)) / endAge) * 100}%`;
  bindUiFmt(spanEl, "dasha.lifeSpan", { n: Math.round(endAge) });

  const stage = dashaEl("div", "dasha-ribbon__stage");
  const marker = dashaEl("div", "dasha-ribbon__you");
  const bar = dashaEl("div", "dasha-ribbon__bar");
  const needle = dashaEl("div", "dasha-ribbon__needle");
  needle.setAttribute("aria-hidden", "true");
  const segs = periods.map((period) => {
    const seg = dashaEl("button", "dasha-ribbon__seg");
    seg.type = "button";
    const width = ((period.to - period.from) / endAge) * 100;
    seg.style.width = `${width}%`;
    const name = dashaPlanetName(period.planet);
    seg.textContent = width >= 12 ? name : dashaPlanetShort(period.planet);
    const fromYear = dateFromBirthAgeYears(ctx.birthDate, period.from)?.getFullYear();
    const toYear = dateFromBirthAgeYears(ctx.birthDate, period.to)?.getFullYear();
    const label = `${name} ${dashaLevelText("Mahadasha")} ${fromYear || ""} – ${toYear || ""}`.trim();
    seg.title = label;
    seg.setAttribute("aria-label", label);
    seg.addEventListener("click", (event) => {
      // Tap inside the current one: that point; another one: its start.
      const rect = bar.getBoundingClientRect();
      const age = rect.width > 0 ? ((event.clientX - rect.left) / rect.width) * endAge : period.from;
      const inside = event.detail > 0 && age >= period.from && age < period.to;
      onPick(dateFromBirthAgeYears(ctx.birthDate, inside ? age : period.from + 1e-4));
    });
    setDashaPlanetColor(seg, ctx.planets, period.planet);
    bar.appendChild(seg);
    return { seg, period };
  });
  stage.append(marker, bar, needle);

  const ticks = dashaEl("div", "dasha-ribbon__ticks");
  wrap.append(head, stage, ticks);

  function render() {
    const age = clampDashaAge(ageYearsBetween(ctx.birthDate, ctx.selectedDate) || 0);
    marker.style.left = pct(age);
    needle.style.left = pct(age);
    marker.textContent = uiTextFmt("dasha.youHere", { age: Math.floor(age + 1e-9) });
    let current = null;
    segs.forEach(({ seg, period }) => {
      const state = age >= period.to ? "past" : age >= period.from ? "now" : "future";
      seg.dataset.state = state;
      seg.setAttribute("aria-pressed", state === "now" ? "true" : "false");
      if (state === "now") current = period;
    });
    setDashaPlanetColor(stage, ctx.planets, current?.planet);
    // Birth year, this mahadasha's start and end, the last year; close ones are left out.
    const marks = [0];
    if (current) marks.push(current.from, current.to);
    marks.push(endAge);
    const shown = [];
    ticks.replaceChildren();
    marks.forEach((tickAge) => {
      const at = (tickAge / endAge) * 100;
      if (shown.some((other) => Math.abs(other - at) < 11)) return;
      const year = dateFromBirthAgeYears(ctx.birthDate, tickAge)?.getFullYear();
      if (!year) return;
      shown.push(at);
      const tick = dashaEl("span", "dasha-ribbon__tick", String(year));
      tick.style.left = `${at}%`;
      if (at <= 0) tick.classList.add("is-first");
      if (at >= 100) tick.classList.add("is-last");
      ticks.appendChild(tick);
    });
  }

  return { el: wrap, render };
}

/** One level's card: what it is, how long is left, its sub-periods, then the next level inside it. */
function createDashaLevelBox(levels, index, payload, ctx, age, isToday) {
  const level = levels[index];
  const box = dashaEl("div", `dasha-box dasha-box--${level.levelIndex}`);
  applyDashaBoxColors(box, dashaPlanetColor(ctx.planets, level.planet), index === 0);

  const head = dashaEl("div", "dasha-box__head");
  const role = dashaEl("span", "dasha-box__role");
  const dot = dashaEl("span", "dasha-box__dot");
  dot.setAttribute("aria-hidden", "true");
  role.append(dot, document.createTextNode(`${dashaLevelText(DASHA_LEVELS[level.levelIndex].label)} · ${uiText(DASHA_LEVELS[level.levelIndex].role)}`));
  head.append(role, dashaEl("span", "dasha-box__left", formatDashaTimeLeft(level.leftMs)));

  const nameRow = dashaEl("div", "dasha-box__name-row");
  nameRow.append(
    dashaEl("span", "dasha-box__planet", dashaPlanetName(level.planet)),
    dashaEl("span", "dasha-box__range", level.range)
  );

  const note = dashaEl("div", "dasha-box__note");
  const theme = dashaPlanetTheme(level.planet);
  if (theme) note.appendChild(dashaEl("p", "dasha-box__theme", uiTextFmt("dasha.theme", { theme })));
  const houses = dashaLordHousesLine(payload, level.planet);
  if (houses) note.appendChild(dashaEl("p", "dasha-box__houses", houses));
  if (level.next) {
    note.appendChild(
      dashaEl(
        "div",
        "dasha-box__next",
        uiTextFmt("dasha.next", {
          planet: dashaPlanetName(level.next.planet),
          date: formatDashaNextStart(level.levelIndex, level.next.start)
        })
      )
    );
  }
  box.append(head, nameRow);
  if (note.childNodes.length) box.appendChild(note);

  const inner = levels[index + 1];
  if (inner) {
    const sub = createDashaSubBar(level, age, ctx);
    if (sub) {
      box.append(
        dashaEl("div", "dasha-box__sub-title", uiTextFmt(`dasha.sub.${level.levelIndex}`, { n: sub.count, planet: dashaPlanetName(level.planet) })),
        sub.bar
      );
    }
    const into = dashaEl("div", "dasha-box__into");
    into.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v9h13m-4-4l4 4-4 4"/></svg>';
    into.appendChild(
      document.createTextNode(
        uiTextFmt(isToday ? "dasha.insideNow" : "dasha.insideOn", {
          planet: dashaPlanetName(inner.planet),
          level: dashaLevelText(DASHA_LEVELS[inner.levelIndex].label)
        })
      )
    );
    box.append(into, createDashaLevelBox(levels, index + 1, payload, ctx, age, isToday));
  }
  return box;
}

/** Parchment card: circles one inside another, the planets as a nested list, a gist, then the nested level cards. */
function renderDashaTodayCard(card, payload, ctx) {
  card.replaceChildren();
  const atDate = ctx.selectedDate;
  const age = clampDashaAge(ageYearsBetween(ctx.birthDate, atDate) || 0);
  const levels = dashaLevelsAt(age, atDate, ctx);
  if (!levels.length) {
    const empty = dashaEl("p", "dasha-card__empty");
    bindUiText(empty, "dasha.empty");
    card.appendChild(empty);
    return;
  }
  const isToday = sameCalendarDay(atDate, ctx.liveDate);
  const dateText = formatDashaCalendarDate(atDate);
  const fullChain = levels.map((level) => dashaPlanetName(level.planet)).join(" › ");

  const top = dashaEl("div", "dasha-nest");
  const art = dashaEl("div", "dasha-nest__art");
  art.appendChild(createDashaNestSvg(levels, fullChain, ctx.planets));
  const list = dashaEl("div", "dasha-nest__list");
  list.appendChild(dashaEl("div", "dasha-nest__when", uiTextFmt(isToday ? "dasha.today" : "dasha.onDate", { date: dateText })));
  levels.forEach((level, index) => {
    const row = dashaEl("div", `dasha-nest__row dasha-nest__row--${level.levelIndex}`);
    if (index > 0) {
      const arrow = dashaEl("span", "dasha-nest__arrow", "↳");
      arrow.setAttribute("aria-hidden", "true");
      row.appendChild(arrow);
    }
    const nameEl = dashaEl("span", "dasha-nest__planet", dashaPlanetName(level.planet));
    nameEl.style.color = dashaPlanetColor(ctx.planets, level.planet);
    row.append(
      nameEl,
      dashaEl("span", "dasha-nest__level", uiText(`dasha.short.${level.levelIndex}`))
    );
    list.appendChild(row);
  });
  top.append(art, list);
  card.append(top, dashaEl("div", "dasha-nest__note", uiText("dasha.nestNote")));

  const maha = levels[0];
  const antar = levels[1];
  const gist = dashaEl("div", "dasha-card__gist");
  gist.append(dashaEl("div", "dasha-card__gist-label", uiText(isToday ? "dasha.gistToday" : "dasha.gistOn")));
  const gistText = antar
    ? uiTextFmt("dasha.gist", {
        maha: dashaPlanetName(maha.planet),
        mahaTheme: dashaPlanetTheme(maha.planet),
        antar: dashaPlanetName(antar.planet),
        antarTheme: dashaPlanetTheme(antar.planet)
      })
    : uiTextFmt("dasha.gistMaha", { maha: dashaPlanetName(maha.planet), mahaTheme: dashaPlanetTheme(maha.planet) });
  gist.appendChild(dashaEl("p", "dasha-card__gist-text", gistText));
  card.appendChild(gist);

  card.appendChild(createDashaLevelBox(levels, 0, payload, ctx, age, isToday));

  if (window.SaptarishiAskAi && typeof window.SaptarishiAskAi.open === "function") {
    // Ask Granth needs an area first: the box opens on its 12-house picker.
    const ask = dashaEl("button", "dasha-card__ask", uiText("dasha.askAi"));
    ask.type = "button";
    ask.addEventListener("click", () => window.SaptarishiAskAi.open());
    card.appendChild(ask);
  }
}

function createDashaExplorer(payload, snapshot, onSelectAge) {
  const birthDate = parseBirthDateFromKundaliPayload(payload);
  const planets = Array.isArray(payload?.planets) ? payload.planets : [];
  const liveDate =
    snapshot?.asOfDate && !Number.isNaN(snapshot.asOfDate.getTime()) ? new Date(snapshot.asOfDate.getTime()) : new Date();
  const ctx = { birthDate, planets, liveDate, selectedDate: new Date(liveDate.getTime()) };

  const root = dashaEl("div", "dasha-life");
  const card = dashaEl("div", "dasha-card");
  let picker = null;
  let ribbon = null;

  function show() {
    picker.render();
    ribbon.render();
    renderDashaTodayCard(card, payload, ctx);
  }

  function pick(date) {
    if (!date || Number.isNaN(date.getTime())) return;
    ctx.selectedDate = date;
    show();
    if (typeof onSelectAge === "function") {
      onSelectAge(clampDashaAge(ageYearsBetween(birthDate, date) || 0));
    }
  }

  picker = createDashaDatePicker(ctx, pick);
  ribbon = createDashaLifeRibbon(ctx, pick);
  root.append(picker.el, ribbon.el, card);
  show();
  return root;
}

const KUNDALI_QA_POPOVER_ID = "kundali-qa-popover";

const kundaliQaPopoverState = {
  el: null,
  openKey: "",
  trigger: null,
  bound: false
};

/** Chart-specific Q&A dumped on yoga/dosha items (common + the type this chart has). */
function parseDumpedQaEntry(qa) {
  if (!qa || typeof qa !== "object") return null;
  const question = String(qa.question || "").trim();
  let answerParts = qa.answer;
  if (typeof answerParts === "string") {
    answerParts = answerParts
      .split(/\n\n+/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(answerParts)) answerParts = [];
  answerParts = answerParts.map((part) => String(part || "").trim()).filter(Boolean);
  if (!question || !answerParts.length) return null;
  return { question, answerParts };
}

function qaEntryFromKundaliPayload(qaKey) {
  const key = String(qaKey || "").trim();
  if (!key || !lastKundaliPayload) return null;
  const summaryQa = lastKundaliPayload.kundali_summary?.qa;
  if (summaryQa && typeof summaryQa === "object") {
    const fromSummary = parseDumpedQaEntry(summaryQa[key]);
    if (fromSummary) return fromSummary;
  }
  const blocks = [lastKundaliPayload.kundali_dosh, lastKundaliPayload.kundali_yog];
  for (const block of blocks) {
    const items = Array.isArray(block?.dosh)
      ? block.dosh
      : Array.isArray(block?.yogas)
        ? block.yogas
        : [];
    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      const qa = item.qa;
      if (!qa || typeof qa !== "object") continue;
      const itemKeys = [];
      const dumpedKey = String(item.qa_key || "").trim();
      if (dumpedKey) itemKeys.push(dumpedKey);
      const itemKey = String(item.key || "").trim();
      if (itemKey) {
        itemKeys.push(`dosh_${itemKey}`);
        itemKeys.push(`yoga_${itemKey}`);
      }
      if (!itemKeys.includes(key)) continue;
      return parseDumpedQaEntry(qa);
    }
  }
  return null;
}

/** Read ``data.json`` → ``Q&A.<key>`` (question + answer paragraphs). */
function qaEntryFromDatabase(db, qaKey) {
  const fromChart = qaEntryFromKundaliPayload(qaKey);
  if (fromChart) return fromChart;
  const key = String(qaKey || "").trim();
  if (!key) return null;
  const qaRoot = db?.["Q&A"];
  if (!qaRoot || typeof qaRoot !== "object") return null;
  const entry = qaRoot[key];
  if (!entry || typeof entry !== "object") return null;
  const question = String(entry.question || "").trim();
  let answerParts = entry.answer;
  if (typeof answerParts === "string") {
    answerParts = answerParts
      .split(/\n\n+/)
      .map((part) => part.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(answerParts)) answerParts = [];
  answerParts = answerParts.map((part) => String(part || "").trim()).filter(Boolean);
  if (!question || !answerParts.length) return null;
  return { question, answerParts };
}

function qaParagraphText(text) {
  const raw = String(text ?? "");
  if (!summaryLangHi()) return raw;
  const I18N = window.SaptarishiI18n;
  if (I18N && typeof I18N.qaText === "function") {
    const hit = I18N.qaText(raw);
    if (hit && hit !== raw) return hit;
  }
  const rule = raw.match(/^Classical rule:\s*(.+)$/i);
  if (rule && I18N && typeof I18N.remedyText === "function") {
    const bodySrc = rule[1].trim();
    const body = I18N.remedyText(bodySrc);
    if (body && body !== bodySrc) return `शास्त्रीय नियम: ${body}`;
  }
  if (I18N && typeof I18N.remedyText === "function") {
    const body = I18N.remedyText(raw);
    if (body && body !== raw) return body;
  }
  return raw;
}

function qaQuestionText(question) {
  const raw = String(question ?? "");
  if (!summaryLangHi()) return raw;
  const I18N = window.SaptarishiI18n;
  if (I18N && typeof I18N.qaText === "function") {
    const hit = I18N.qaText(raw);
    if (hit && hit !== raw) return hit;
  }
  const match = raw.match(/^What is (.+)\?$/);
  if (match && I18N && typeof I18N.doshName === "function") {
    const name = I18N.doshName(match[1]);
    if (name && name !== match[1]) return `${name} क्या है?`;
  }
  return raw;
}

function formatKundaliQaAnswerParagraph(text) {
  const p = document.createElement("p");
  const shown = qaParagraphText(text);
  const re = /\b(green|red)\b|(हरा|लाल)/gi;
  if (!re.test(shown)) {
    p.textContent = shown;
    return p;
  }
  re.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let last = 0;
  let match;
  while ((match = re.exec(shown)) !== null) {
    if (match.index > last) {
      frag.appendChild(document.createTextNode(shown.slice(last, match.index)));
    }
    const word = match[1] || match[2];
    const span = document.createElement("span");
    const kind = String(word).toLowerCase();
    span.className =
      kind === "green" || kind === "हरा" ? "kundali-qa-popover__good" : "kundali-qa-popover__care";
    span.textContent = word;
    frag.appendChild(span);
    last = match.index + match[0].length;
  }
  if (last < shown.length) frag.appendChild(document.createTextNode(shown.slice(last)));
  p.appendChild(frag);
  return p;
}

function ensureKundaliQaPopoverElement() {
  if (kundaliQaPopoverState.el) return kundaliQaPopoverState.el;
  const pop = document.createElement("div");
  pop.id = KUNDALI_QA_POPOVER_ID;
  pop.className = "kundali-qa-popover";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-modal", "false");
  const head = document.createElement("div");
  head.className = "kundali-qa-popover__head";
  const questionEl = document.createElement("p");
  questionEl.className = "kundali-qa-popover__question";
  questionEl.id = `${KUNDALI_QA_POPOVER_ID}-question`;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "kundali-qa-popover__close";
  closeBtn.setAttribute("aria-label", chartText("Close"));
  closeBtn.title = chartText("Close");
  closeBtn.innerHTML = '<span aria-hidden="true">&times;</span>';
  closeBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const trigger = kundaliQaPopoverState.trigger;
    closeKundaliQaPopover();
    trigger?.focus();
  });
  head.append(questionEl, closeBtn);
  const answerEl = document.createElement("div");
  answerEl.className = "kundali-qa-popover__answer";
  answerEl.id = `${KUNDALI_QA_POPOVER_ID}-answer`;
  pop.append(head, answerEl);
  document.body.appendChild(pop);
  kundaliQaPopoverState.el = pop;
  return pop;
}

function positionKundaliQaPopover(trigger) {
  const pop = kundaliQaPopoverState.el;
  if (!pop || !trigger || typeof trigger.getBoundingClientRect !== "function") return;
  pop.hidden = false;
  pop.style.visibility = "hidden";
  pop.style.left = "0";
  pop.style.top = "0";
  const triggerRect = trigger.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  const margin = 8;
  let left = triggerRect.left;
  let top = triggerRect.bottom + margin;
  if (left + popRect.width > window.innerWidth - margin) {
    left = Math.max(margin, window.innerWidth - popRect.width - margin);
  }
  if (top + popRect.height > window.innerHeight - margin) {
    const above = triggerRect.top - popRect.height - margin;
    top = above >= margin ? above : Math.max(margin, window.innerHeight - popRect.height - margin);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
  pop.style.visibility = "";
}

function closeKundaliQaPopover() {
  const pop = kundaliQaPopoverState.el;
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  kundaliQaPopoverState.openKey = "";
  if (kundaliQaPopoverState.trigger) {
    kundaliQaPopoverState.trigger.setAttribute("aria-expanded", "false");
    kundaliQaPopoverState.trigger = null;
  }
}

function renderKundaliQaPopover(db, qaKey) {
  const pop = ensureKundaliQaPopoverElement();
  const questionEl = pop.querySelector(".kundali-qa-popover__question");
  const answerEl = pop.querySelector(".kundali-qa-popover__answer");
  if (!questionEl || !answerEl) return false;

  const entry = qaEntryFromDatabase(db, qaKey);
  if (!entry) {
    closeKundaliQaPopover();
    return false;
  }

  questionEl.hidden = false;
  questionEl.textContent = qaQuestionText(entry.question);
  answerEl.replaceChildren();
  entry.answerParts.forEach((text, index) => {
    answerEl.appendChild(formatKundaliQaAnswerParagraph(text, index, entry.answerParts.length));
  });
  pop.setAttribute("aria-labelledby", questionEl.id);
  return true;
}

function openKundaliQaPopover(qaKey, trigger) {
  const key = String(qaKey || "").trim();
  if (!key) return;

  if (kundaliQaPopoverState.openKey === key && kundaliQaPopoverState.trigger === trigger) {
    closeKundaliQaPopover();
    return;
  }

  ensurePlanetDatabase()
    .then((db) => {
      if (!renderKundaliQaPopover(db, key)) return;
      kundaliQaPopoverState.openKey = key;
      if (kundaliQaPopoverState.trigger && kundaliQaPopoverState.trigger !== trigger) {
        kundaliQaPopoverState.trigger.setAttribute("aria-expanded", "false");
      }
      kundaliQaPopoverState.trigger = trigger || null;
      if (trigger) {
        trigger.setAttribute("aria-expanded", "true");
        const entry = qaEntryFromDatabase(db, key);
        if (entry?.question) {
          const question = qaQuestionText(entry.question);
          trigger.setAttribute("aria-label", question);
          trigger.title = question;
        }
      }
      positionKundaliQaPopover(trigger);
    })
    .catch(() => {});
}

function createKundaliQaInfoButton(qaKey) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "kundali-info-btn";
  btn.dataset.qaKey = String(qaKey || "").trim();
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", KUNDALI_QA_POPOVER_ID);
  btn.title = chartText("More info");
  btn.setAttribute("aria-label", chartText("More info"));
  btn.innerHTML = '<span class="kundali-info-btn__glyph" aria-hidden="true">i</span>';
  btn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openKundaliQaPopover(btn.dataset.qaKey, btn);
  });
  return btn;
}

function createPlanetsTableHeaderCell(label, qaKey) {
  const th = document.createElement("th");
  const resolvedKey = qaKey || KUNDALI_PLANETS_HEADER_QA_KEYS[label] || "";
    if (!resolvedKey) {
    th.textContent = chartText(label);
    return th;
  }
  const wrap = document.createElement("span");
  wrap.className = "kundali-table-header-with-info";
  wrap.appendChild(document.createTextNode(chartText(label)));
  wrap.appendChild(createKundaliQaInfoButton(resolvedKey));
  th.appendChild(wrap);
  return th;
}

function enhancePlanetsTableStaticHeaders() {
  const table = document.getElementById("planets-table");
  if (!table) return;
  table.querySelectorAll("thead th").forEach((th) => {
    if (th.querySelector(".kundali-info-btn")) return;
    const label = String(th.textContent || "").trim();
    const qaKey = KUNDALI_PLANETS_HEADER_QA_KEYS[label];
    if (!qaKey) return;
    const fresh = createPlanetsTableHeaderCell(label, qaKey);
    th.replaceWith(fresh);
  });
}

function bindKundaliQaGlobalInteractions() {
  if (kundaliQaPopoverState.bound) return;
  kundaliQaPopoverState.bound = true;

  document.addEventListener("click", (event) => {
    // (i) buttons written as plain HTML (e.g. the app's "You" tab) have no handler of their own.
    const infoBtn = event.target?.closest?.(".kundali-info-btn[data-qa-key]");
    if (infoBtn) {
      event.preventDefault();
      openKundaliQaPopover(infoBtn.dataset.qaKey, infoBtn);
      return;
    }
    const pop = kundaliQaPopoverState.el;
    if (!pop || pop.hidden) return;
    const trigger = kundaliQaPopoverState.trigger;
    if (pop.contains(event.target) || (trigger && trigger.contains(event.target))) return;
    closeKundaliQaPopover();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const pop = kundaliQaPopoverState.el;
    if (!pop || pop.hidden) return;
    closeKundaliQaPopover();
    kundaliQaPopoverState.trigger?.focus();
  });

  window.addEventListener(
    "resize",
    () => {
      const pop = kundaliQaPopoverState.el;
      if (!pop || pop.hidden || !kundaliQaPopoverState.trigger) return;
      positionKundaliQaPopover(kundaliQaPopoverState.trigger);
    },
    { passive: true }
  );

  // Keep the box beside its (i) while the page scrolls; close it once the (i) leaves the screen.
  document.addEventListener(
    "scroll",
    (event) => {
      const pop = kundaliQaPopoverState.el;
      const trigger = kundaliQaPopoverState.trigger;
      if (!pop || pop.hidden || !trigger) return;
      if (event.target instanceof Node && pop.contains(event.target)) return;
      const rect = trigger.getBoundingClientRect();
      if (!trigger.isConnected || rect.bottom < 0 || rect.top > window.innerHeight) {
        closeKundaliQaPopover();
        return;
      }
      positionKundaliQaPopover(trigger);
    },
    { passive: true, capture: true }
  );
}

/** For the Android app's Back button: close the (i) box first. */
window.SaptarishiKundaliQa = {
  isOpen: () => Boolean(kundaliQaPopoverState.el && !kundaliQaPopoverState.el.hidden),
  close: closeKundaliQaPopover
};

function initKundaliQaFromDatabase(db) {
  bindKundaliQaGlobalInteractions();
  enhancePlanetsTableStaticHeaders();

  const dashaBtn = document.getElementById("planet-active-dasha-info-btn");
  if (dashaBtn && qaEntryFromDatabase(db, "your_dasha")) {
    dashaBtn.hidden = false;
    const entry = qaEntryFromDatabase(db, "your_dasha");
    dashaBtn.setAttribute("aria-label", entry.question);
    dashaBtn.title = entry.question;
    if (!dashaBtn.dataset.qaKey) dashaBtn.dataset.qaKey = "your_dasha";
    if (!dashaBtn.dataset.qaBound) {
      dashaBtn.dataset.qaBound = "1";
      dashaBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openKundaliQaPopover(dashaBtn.dataset.qaKey || "your_dasha", dashaBtn);
      });
    }
  } else if (dashaBtn) {
    dashaBtn.hidden = true;
  }
}

async function ensureKundaliQaUi() {
  bindKundaliQaGlobalInteractions();
  const db = await ensurePlanetDatabase();
  initKundaliQaFromDatabase(db);
  return db;
}

function planetTransitQueryFromPayload(payload) {
  const place = payload?.place_resolved && typeof payload.place_resolved === "object"
    ? payload.place_resolved
    : {};
  const summary = payload?.kundali_summary && typeof payload.kundali_summary === "object"
    ? payload.kundali_summary
    : {};
  const birthIso = String(payload?.datetime_local_iso || summary.datetime_local_iso || "").trim();
  const placeQuery = String(
    payload?.place_query
    || summary.place_query
    || payload?.birth?.place
    || place.name
    || ""
  ).trim();
  const lat = place.latitude;
  const lon = place.longitude;
  const timezone = String(place.timezone || summary.timezone || "").trim();
  if (!birthIso || !placeQuery || !timezone) return null;
  if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }
  return {
    birth: birthIso,
    place: placeQuery,
    place_name: String(place.name || "").trim(),
    admin1: String(place.admin1 || "").trim(),
    country: String(place.country || "").trim(),
    lat: String(lat),
    lon: String(lon),
    timezone,
    house_system: String(payload?.house_system || C.DEFAULT_HOUSE_SYSTEM || "W").trim()
  };
}

async function fetchPlanetTransitFromApi(payload, ageYears) {
  const query = planetTransitQueryFromPayload(payload);
  if (!query) throw new Error("Missing birth place for planet transit.");
  const params = new URLSearchParams(query);
  if (Number.isFinite(ageYears)) params.set("age_years", String(ageYears));
  const path = `${C.API_PLANET_TRANSIT_PATH}?${params}`;
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.apiFetch) {
    return SaptarishiAuth.apiFetch(path);
  }
  const response = await fetch(`${getFlaskApiOrigin()}${path}`);
  const body = await parseApiJsonResponse(response);
  if (!response.ok) {
    throw new Error(body.error || `HTTP ${response.status}`);
  }
  return body;
}

function bindPlanetTransitToDashaAge(payload, transitMount) {
  let timer = 0;
  let reqId = 0;
  return (ageYears) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(async () => {
      const req = ++reqId;
      transitMount.classList.add("is-loading");
      try {
        const transit = await fetchPlanetTransitFromApi(payload, ageYears);
        if (req !== reqId) return;
        transitMount.replaceChildren();
        renderPlanetTransitFromPayload({ planet_transit: transit }, transitMount);
      } catch {
        if (req !== reqId) return;
      } finally {
        if (req === reqId) transitMount.classList.remove("is-loading");
      }
    }, 280);
  };
}

function renderPlanetTransitFromPayload(payload, host) {
  if (!host) return;
  const transit = payload?.planet_transit;
  const chartSource = transitChartSource(transit);
  if (!chartSource) return;

  const wrap = document.createElement("div");
  wrap.className = "planet-transit-chart summary-chart-row__chart";
  const heading = document.createElement("h3");
  heading.className = "result-heading kundali-chart-heading";
  heading.textContent = transitMenuLabel(transit);
  const chartHost = document.createElement("div");
  chartHost.className = "kundali-chart-host planet-transit-chart__host";
  wrap.append(heading, chartHost);
  host.appendChild(wrap);
  renderKundaliChart(buildNorthIndianChartFromPayload(chartSource), chartHost);
  bindKundaliChartZoom(chartHost, chartSource, heading.textContent);
}

function renderCurrentDashaFromPayload(payload, hosts = {}) {
  const section = hosts.section || document.getElementById("planet-active-dasha-section");
  const summaryHost = hosts.summaryHost || document.getElementById("current-dasha-summary");
  if (!summaryHost) return;

  summaryHost.replaceChildren();
  summaryHost.className = "current-dasha-summary";

  const snapshot = computeCurrentDashaSnapshot(payload);
  const hasDasha = Boolean(snapshot?.current);
  // With hosts.onSelectAge the page shows the transit itself (Kundali page: in the chart menu).
  const pageOwnsTransit = typeof hosts.onSelectAge === "function";
  const hasTransit = !pageOwnsTransit && Boolean(transitChartSource(payload?.planet_transit));
  if (!hasDasha && !hasTransit) {
    if (section) section.hidden = true;
    return;
  }

  if (section) section.hidden = false;
  ensureKundaliQaUi().catch(() => {});

  const transitMount = document.createElement("div");
  transitMount.className = "planet-transit-mount";
  const onSelectAge = pageOwnsTransit
    ? hosts.onSelectAge
    : (hasTransit ? bindPlanetTransitToDashaAge(payload, transitMount) : null);

  if (hasDasha) {
    const layout = document.createElement("div");
    layout.className = "dasha-stage";
    layout.appendChild(createDashaExplorer(payload, snapshot, onSelectAge));
    summaryHost.appendChild(layout);
  }
  if (hasTransit) {
    summaryHost.appendChild(transitMount);
    renderPlanetTransitFromPayload(payload, transitMount);
  }
}

/** Progressive zoom sizes for the chart lightbox (CSS rem). */
const KUNDALI_CHART_ZOOM_SIZES = [22, 32, 44];

let kundaliChartZoomState = {
  overlay: null,
  step: 0,
  payload: null,
  title: "",
  nav: null,
  vargaIndex: null,
  onKeyDown: null
};

function ensureKundaliChartZoomOverlay() {
  if (kundaliChartZoomState.overlay) return kundaliChartZoomState.overlay;

  const overlay = document.createElement("div");
  overlay.id = "kundali-chart-zoom-overlay";
  overlay.className = "kundali-chart-zoom-overlay";
  overlay.hidden = true;
  overlay.innerHTML =
    '<div class="kundali-chart-zoom" role="dialog" aria-modal="true" aria-labelledby="kundali-chart-zoom-title">' +
    '<button type="button" class="kundali-chart-zoom__close" aria-label="Close enlarged chart">×</button>' +
    '<h3 id="kundali-chart-zoom-title" class="kundali-chart-zoom__title"></h3>' +
    '<p class="kundali-chart-zoom__hint">Click the chart to enlarge · Esc to close</p>' +
    '<div class="kundali-chart-zoom__layout">' +
    '<div class="kundali-chart-zoom__vargas" hidden>' +
    '<div class="kundali-chart-zoom__varga" data-varga-slot="D10">' +
    '<span class="kundali-chart-zoom__varga-label">D10</span>' +
    '<div class="kundali-chart-zoom__varga-host kundali-chart-host"></div>' +
    '<p class="kundali-chart-zoom__varga-range"></p>' +
    '<div class="kundali-chart-zoom__nav kundali-chart-zoom__nav--varga">' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-varga-nav="prev" data-varga-slot="D10" aria-label="Previous D10 chart">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg></button>' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-varga-nav="next" data-varga-slot="D10" aria-label="Next D10 chart">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5 15 12l-5.5 5.5"/></svg></button>' +
    "</div></div>" +
    '<div class="kundali-chart-zoom__varga" data-varga-slot="D9">' +
    '<span class="kundali-chart-zoom__varga-label">D9</span>' +
    '<div class="kundali-chart-zoom__varga-host kundali-chart-host"></div>' +
    '<p class="kundali-chart-zoom__varga-range"></p>' +
    '<div class="kundali-chart-zoom__nav kundali-chart-zoom__nav--varga">' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-varga-nav="prev" data-varga-slot="D9" aria-label="Previous D9 chart">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg></button>' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-varga-nav="next" data-varga-slot="D9" aria-label="Next D9 chart">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5 15 12l-5.5 5.5"/></svg></button>' +
    "</div></div></div>" +
    '<div class="kundali-chart-zoom__main">' +
    '<div class="kundali-chart-zoom__frame">' +
    '<div class="kundali-chart-zoom__host kundali-chart-host"></div>' +
    "</div>" +
    '<div class="kundali-chart-zoom__nav" hidden>' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-zoom-nav="prev" aria-label="Previous birth">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6.5 9 12l5.5 5.5"/></svg></button>' +
    '<button type="button" class="kundali-chart-zoom__nav-btn" data-zoom-nav="next" aria-label="Next birth">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6.5 15 12l-5.5 5.5"/></svg></button>' +
    "</div></div></div>";
  document.body.appendChild(overlay);

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeKundaliChartZoom();
  });
  overlay.querySelector(".kundali-chart-zoom__close")?.addEventListener("click", closeKundaliChartZoom);
  overlay.querySelector(".kundali-chart-zoom__host")?.addEventListener("click", (event) => {
    event.stopPropagation();
    bumpKundaliChartZoomSize();
  });
  overlay.querySelectorAll("[data-zoom-nav]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const delta = button.getAttribute("data-zoom-nav") === "next" ? 1 : -1;
      stepKundaliChartZoomNav(delta);
    });
  });
  overlay.querySelectorAll("[data-varga-nav]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const delta = button.getAttribute("data-varga-nav") === "next" ? 1 : -1;
      stepKundaliChartZoomVarga(button.getAttribute("data-varga-slot"), delta);
    });
  });

  kundaliChartZoomState.overlay = overlay;
  return overlay;
}

function applyKundaliChartZoomSize() {
  const overlay = kundaliChartZoomState.overlay;
  if (!overlay) return;
  const frame = overlay.querySelector(".kundali-chart-zoom__frame");
  const hint = overlay.querySelector(".kundali-chart-zoom__hint");
  if (!frame) return;
  const step = kundaliChartZoomState.step % KUNDALI_CHART_ZOOM_SIZES.length;
  const sizeRem = KUNDALI_CHART_ZOOM_SIZES[step];
  frame.style.setProperty("--kundali-chart-zoom-size", `${sizeRem}rem`);
  overlay.querySelector(".kundali-chart-zoom")?.style.setProperty(
    "--kundali-chart-zoom-size",
    `${sizeRem}rem`
  );
  frame.dataset.zoomStep = String(step);
  if (hint) {
    const next = step + 1 < KUNDALI_CHART_ZOOM_SIZES.length;
    hint.textContent = next
      ? "Click the chart to enlarge further · Esc to close"
      : "Largest size · click again to reset · Esc to close";
  }
}

function bumpKundaliChartZoomSize() {
  kundaliChartZoomState.step =
    (kundaliChartZoomState.step + 1) % KUNDALI_CHART_ZOOM_SIZES.length;
  applyKundaliChartZoomSize();
}

function closeKundaliChartZoom() {
  const overlay = kundaliChartZoomState.overlay;
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  document.body.classList.remove("kundali-chart-zoom-open");
  if (kundaliChartZoomState.onKeyDown) {
    document.removeEventListener("keydown", kundaliChartZoomState.onKeyDown);
    kundaliChartZoomState.onKeyDown = null;
  }
  const host = overlay.querySelector(".kundali-chart-zoom__host");
  if (host) host.innerHTML = "";
  overlay.querySelectorAll(".kundali-chart-zoom__varga-host").forEach((vargaHost) => {
    vargaHost.innerHTML = "";
  });
  overlay.querySelector(".kundali-chart-zoom")?.classList.remove("kundali-chart-zoom--vargas");
  kundaliChartZoomState.payload = null;
  kundaliChartZoomState.title = "";
  kundaliChartZoomState.nav = null;
  kundaliChartZoomState.vargaIndex = null;
  kundaliChartZoomState.step = 0;
}

function kundaliChartZoomItemReady(item) {
  const payload = item?.payload;
  if (!payload || typeof payload !== "object") return false;
  const planets = Array.isArray(payload.planets) && payload.planets.length;
  const cells = Array.isArray(payload.cells) && payload.cells.length;
  return Boolean(planets || cells);
}

function kundaliChartZoomNeighbor(delta) {
  const nav = kundaliChartZoomState.nav;
  const items = nav?.items;
  if (!Array.isArray(items) || !items.length) return -1;
  let index = Number(nav.index) || 0;
  index += delta;
  while (index >= 0 && index < items.length) {
    if (kundaliChartZoomItemReady(items[index])) return index;
    index += delta;
  }
  return -1;
}

function updateKundaliChartZoomNav() {
  const overlay = kundaliChartZoomState.overlay;
  const navEl = overlay?.querySelector(".kundali-chart-zoom__nav");
  if (!navEl) return;
  const items = kundaliChartZoomState.nav?.items;
  const count = Array.isArray(items) ? items.length : 0;
  navEl.hidden = count < 2;
  const prev = navEl.querySelector("[data-zoom-nav='prev']");
  const next = navEl.querySelector("[data-zoom-nav='next']");
  const I18N = window.SaptarishiI18n;
  const label = (key, fallback) => (I18N && I18N.t ? I18N.t(key) : fallback);
  if (prev) {
    prev.disabled = kundaliChartZoomNeighbor(-1) < 0;
    prev.setAttribute("aria-label", label("chart.prevBirth", "Previous birth"));
  }
  if (next) {
    next.disabled = kundaliChartZoomNeighbor(1) < 0;
    next.setAttribute("aria-label", label("chart.nextBirth", "Next birth"));
  }
}

function kundaliChartZoomDivisional(payload, key) {
  const charts = Array.isArray(payload?.divisional_charts) ? payload.divisional_charts : [];
  const chart = charts.find((item) => String(item?.key || "").toUpperCase() === key);
  if (!chart || !Array.isArray(chart.planets) || !chart.planets.length) return null;
  return chart;
}

function kundaliChartZoomVargaItems(key) {
  const windows = kundaliChartZoomState.payload?.varga_windows;
  const spans = windows && windows[key];
  if (Array.isArray(spans) && spans.length) {
    return spans.map((span) => ({
      chart: span,
      title: span.label || [span.time_from, span.time_to].filter(Boolean).join("–")
    }));
  }
  const chart = kundaliChartZoomDivisional(kundaliChartZoomState.payload, key);
  if (!chart) return [];
  return [{ chart, title: "" }];
}

function kundaliChartZoomVargaNeighbor(key, fromIndex, delta) {
  const items = kundaliChartZoomVargaItems(key);
  let index = fromIndex + delta;
  while (index >= 0 && index < items.length) {
    const chart = items[index]?.chart;
    if (chart && Array.isArray(chart.planets) && chart.planets.length) return index;
    index += delta;
  }
  return -1;
}

function renderKundaliChartZoomVargas() {
  const overlay = kundaliChartZoomState.overlay;
  const wrap = overlay?.querySelector(".kundali-chart-zoom__vargas");
  if (!wrap) return;
  const indexes = kundaliChartZoomState.vargaIndex || {};
  let visible = 0;
  wrap.querySelectorAll("[data-varga-slot]").forEach((block) => {
    const key = String(block.getAttribute("data-varga-slot") || "").toUpperCase();
    const host = block.querySelector(".kundali-chart-zoom__varga-host");
    const items = kundaliChartZoomVargaItems(key);
    let index = Number(indexes[key]);
    if (!Number.isFinite(index)) index = 0;
    const chartAt = (itemIndex) => {
      const candidate = items[itemIndex]?.chart;
      return candidate && Array.isArray(candidate.planets) && candidate.planets.length
        ? candidate
        : null;
    };
    if (!chartAt(index)) {
      const fallback = kundaliChartZoomVargaNeighbor(key, index, 1);
      const earlier = kundaliChartZoomVargaNeighbor(key, index, -1);
      index = fallback >= 0 ? fallback : earlier;
    }
    const item = index >= 0 ? items[index] : null;
    const chart = item?.chart;
    block.hidden = !chart;
    if (!chart || !host) {
      if (host) host.innerHTML = "";
      return;
    }
    visible += 1;
    if (kundaliChartZoomState.vargaIndex) kundaliChartZoomState.vargaIndex[key] = index;
    const label = block.querySelector(".kundali-chart-zoom__varga-label");
    if (label) label.title = chart.title || key;
    const range = block.querySelector(".kundali-chart-zoom__varga-range");
    if (range) range.textContent = item.title || "";
    const nav = block.querySelector(".kundali-chart-zoom__nav--varga");
    if (nav) {
      const prevIndex = kundaliChartZoomVargaNeighbor(key, index, -1);
      const nextIndex = kundaliChartZoomVargaNeighbor(key, index, 1);
      nav.hidden = prevIndex < 0 && nextIndex < 0;
      const prev = nav.querySelector("[data-varga-nav='prev']");
      const next = nav.querySelector("[data-varga-nav='next']");
      if (prev) {
        prev.disabled = prevIndex < 0;
        prev.setAttribute("aria-label", `Previous ${key}`);
      }
      if (next) {
        next.disabled = nextIndex < 0;
        next.setAttribute("aria-label", `Next ${key}`);
      }
    }
    const strengthMax =
      typeof chart.strength_max === "number"
        ? chart.strength_max
        : typeof kundaliChartZoomState.payload?.strength_max === "number"
          ? kundaliChartZoomState.payload.strength_max
          : undefined;
    renderKundaliChart(
      buildNorthIndianChartFromPayload({
        planets: chart.planets,
        strength_max: strengthMax
      }),
      host,
      { showHouseMarks: false, houseHits: false }
    );
  });
  wrap.hidden = visible === 0;
  overlay.querySelector(".kundali-chart-zoom")?.classList.toggle(
    "kundali-chart-zoom--vargas",
    visible > 0
  );
}

function stepKundaliChartZoomVarga(slot, delta) {
  const key = String(slot || "").toUpperCase();
  if (!key || !kundaliChartZoomState.vargaIndex) return;
  const current = Number(kundaliChartZoomState.vargaIndex[key]);
  const index = kundaliChartZoomVargaNeighbor(key, Number.isFinite(current) ? current : 0, delta);
  if (index < 0) return;
  kundaliChartZoomState.vargaIndex = { ...kundaliChartZoomState.vargaIndex, [key]: index };
  renderKundaliChartZoomVargas();
}

function stepKundaliChartZoomNav(delta) {
  const index = kundaliChartZoomNeighbor(delta);
  if (index < 0) return;
  const item = kundaliChartZoomState.nav.items[index];
  const overlay = kundaliChartZoomState.overlay;
  const host = overlay?.querySelector(".kundali-chart-zoom__host");
  const titleEl = overlay?.querySelector("#kundali-chart-zoom-title");
  if (!host || !item?.payload) return;
  kundaliChartZoomState.nav = { ...kundaliChartZoomState.nav, index };
  kundaliChartZoomState.payload = item.payload;
  kundaliChartZoomState.title = item.title || "Chart";
  if (titleEl) titleEl.textContent = kundaliChartZoomState.title;
  renderKundaliChart(buildNorthIndianChartFromPayload(item.payload), host);
  kundaliChartZoomState.vargaIndex = { D10: 0, D9: 0 };
  renderKundaliChartZoomVargas();
  updateKundaliChartZoomNav();
}

/** Open a readable lightbox for a chart; click chart again to step size up. */
function openKundaliChartZoom(chartPayload, title, nav) {
  const hasPlanets = Array.isArray(chartPayload?.planets) && chartPayload.planets.length;
  const hasCells = Array.isArray(chartPayload?.cells) && chartPayload.cells.length;
  if (!chartPayload || (!hasPlanets && !hasCells)) return;
  const overlay = ensureKundaliChartZoomOverlay();
  const host = overlay.querySelector(".kundali-chart-zoom__host");
  const titleEl = overlay.querySelector("#kundali-chart-zoom-title");
  if (!host) return;

  kundaliChartZoomState.payload = chartPayload;
  kundaliChartZoomState.title = title || "Chart";
  kundaliChartZoomState.nav =
    nav && Array.isArray(nav.items) && nav.items.length > 1 ? nav : null;
  kundaliChartZoomState.vargaIndex = { D10: 0, D9: 0 };
  kundaliChartZoomState.step = 0;
  if (titleEl) titleEl.textContent = kundaliChartZoomState.title;

  renderKundaliChart(buildNorthIndianChartFromPayload(chartPayload), host);
  renderKundaliChartZoomVargas();
  applyKundaliChartZoomSize();
  updateKundaliChartZoomNav();
  overlay.hidden = false;
  document.body.classList.add("kundali-chart-zoom-open");

  if (kundaliChartZoomState.onKeyDown) {
    document.removeEventListener("keydown", kundaliChartZoomState.onKeyDown);
  }
  kundaliChartZoomState.onKeyDown = (event) => {
    if (event.key === "Escape") {
      closeKundaliChartZoom();
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      stepKundaliChartZoomNav(event.key === "ArrowRight" ? 1 : -1);
    }
  };
  document.addEventListener("keydown", kundaliChartZoomState.onKeyDown);
  overlay.querySelector(".kundali-chart-zoom__close")?.focus();
}

/** Make a rendered chart host open the zoom lightbox on click. */
function bindKundaliChartZoom(host, chartPayload, title, nav) {
  if (!host || !chartPayload) return;
  const hasCells = Array.isArray(chartPayload.cells) && chartPayload.cells.length;
  const hasPlanets = Array.isArray(chartPayload.planets) && chartPayload.planets.length;
  if (!hasCells && !hasPlanets) return;
  host.classList.add("kundali-chart-host--zoomable");
  const housePicks = host.classList.contains("kundali-chart-host--house-picks");
  if (housePicks) {
    host.removeAttribute("role");
    host.removeAttribute("tabindex");
    host.removeAttribute("aria-label");
    host.title = "Click a house for details";
  } else {
    host.tabIndex = 0;
    host.setAttribute("role", "button");
    host.setAttribute("aria-label", `Enlarge ${title || "chart"}`);
    host.title = "Click to enlarge";
  }
  host._kundaliZoomPayload = chartPayload;
  host._kundaliZoomTitle = title || "Chart";
  host._kundaliZoomNav = nav && Array.isArray(nav.items) && nav.items.length > 1 ? nav : null;
  if (host.dataset.zoomBound === "1") return;
  host.dataset.zoomBound = "1";
  const open = (event) => {
    if (event.target?.closest?.(".kundali-chart-house-hit")) return;
    event.preventDefault();
    event.stopPropagation();
    openKundaliChartZoom(host._kundaliZoomPayload, host._kundaliZoomTitle, host._kundaliZoomNav);
  };
  host.addEventListener("click", open);
  host.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") open(event);
  });
}

/** Red strength tints on Planet/Houses Status tiles. */
function isAdversePlanetColorKind(kind) {
  const k = String(kind || "").trim().toLowerCase();
  return k === "low" || k === "enemy";
}

/** True when a house tile is red or house status strength is negative. */
function housePlanetsTileIsAdverse(houseRows, representativeRow, allRows) {
  const sample = representativeRow || (Array.isArray(houseRows) ? houseRows[0] : null);
  if (!sample) return false;
  const lookup = allRows || houseRows;
  if (isAdversePlanetColorKind(houseStatusStrengthColorKind(sample, lookup))) return true;
  const text = formatHouseTileStrengthPercent(houseRows, lookup);
  const n = Number.parseInt(String(text).replace(/%/g, ""), 10);
  return Number.isFinite(n) && n < 0;
}

/**
 * Render yogas or doshas from a kundali match block as rows like the houses list:
 * name, strength and bar; opened, what it is, its rule and place in this chart, and the remedy.
 */
function renderKundaliMatchRowsFromPayload(payload, options) {
  const {
    sectionId,
    headingId,
    summaryId,
    listId,
    blockKey,
    itemsKey,
    headingLabel,
    emptyDetail,
    ariaItemKind,
    buttonClassName,
    isBadItem,
    showYogaStrength,
    sortByStrength
  } = options;
  const section = document.getElementById(sectionId);
  const headingEl = document.getElementById(headingId);
  const summaryEl = document.getElementById(summaryId);
  const listEl = document.getElementById(listId);
  if (!section || !listEl) return;

  const block = payload?.[blockKey];
  let items = (Array.isArray(block?.[itemsKey]) ? block[itemsKey] : []).filter(
    (item) => item && item.present
  );
  const shouldSortByStrength =
    sortByStrength === true || (sortByStrength == null && showYogaStrength);
  if (shouldSortByStrength) {
    items = [...items].sort((a, b) => {
      const as = typeof a?.strength_percent === "number" ? a.strength_percent : -1;
      const bs = typeof b?.strength_percent === "number" ? b.strength_percent : -1;
      if (as !== bs) return bs - as;
      const an = String(a?.name || a?.key || "").toLowerCase();
      const bn = String(b?.name || b?.key || "").toLowerCase();
      return an.localeCompare(bn);
    });
  }
  listEl.replaceChildren();
  listEl.classList.remove("kundali-open-list", "tiles-all-expanded");

  if (!items.length) {
    section.hidden = true;
    if (headingEl) {
      headingEl.removeAttribute("data-i18n-suffix");
      if (options.headingKey) headingEl.setAttribute("data-i18n", options.headingKey);
      headingEl.textContent = headingLabel;
    }
    if (summaryEl) {
      summaryEl.textContent = "";
      summaryEl.hidden = true;
    }
    return;
  }

  section.hidden = false;
  if (headingEl) {
    if (options.headingKey) headingEl.setAttribute("data-i18n", options.headingKey);
    headingEl.setAttribute("data-i18n-suffix", `(${items.length})`);
    headingEl.textContent = `${headingLabel}(${items.length})`;
  }
  if (summaryEl) {
    summaryEl.textContent = "";
    summaryEl.hidden = true;
  }

  const panelText = (value) =>
    options.fullHindiPanel ? doshPanelText(String(value)) : chartText(String(value));
  const rows = [];

  // Tiles come in groups by strength: Strong (40%+), Moderate (20–39%), Weak, then any without one.
  const strengthGroup = (item) => {
    const pct = item?.strength_percent;
    if (!showYogaStrength || typeof pct !== "number" || !Number.isFinite(pct)) return "none";
    return pct >= 40 ? "strong" : pct >= 20 ? "medium" : "weak";
  };
  const GROUP_ORDER = ["strong", "medium", "weak", "none"];
  const GROUP_LABEL_KEYS = {
    strong: "life.toneStrong",
    medium: "life.toneMedium",
    weak: "life.toneWeak",
    none: "life.toneNone"
  };
  if (options.tiles) {
    items = GROUP_ORDER.flatMap((group) => items.filter((item) => strengthGroup(item) === group));
  }
  let lastGroup = null;

  for (const item of items) {
    if (options.tiles && strengthGroup(item) !== lastGroup) {
      lastGroup = strengthGroup(item);
      const count = items.filter((other) => strengthGroup(other) === lastGroup).length;
      const groupHead = document.createElement("div");
      groupHead.className = `life-match-group life-tone--${lastGroup}`;
      groupHead.textContent = `${uiText(GROUP_LABEL_KEYS[lastGroup])} (${count})`;
      listEl.appendChild(groupHead);
    }
    const itemIsBad =
      typeof isBadItem === "function"
        ? Boolean(isBadItem(item))
        : Boolean(buttonClassName && /dosh/i.test(buttonClassName));
    const percent =
      showYogaStrength && typeof item.strength_percent === "number" && Number.isFinite(item.strength_percent)
        ? item.strength_percent
        : null;
    const isTopList =
      itemsKey === "yogas" && String(item.is_under_top_list || "").trim().toLowerCase() === "yes";
    const nameText = String(item.name || item.key || ariaItemKind || headingLabel);
    const nameEl = document.createElement("span");
    const named = options.fullHindiPanel && window.SaptarishiI18n && window.SaptarishiI18n.doshName
      ? window.SaptarishiI18n.doshName(nameText)
      : nameText;
    const shownName = named !== nameText ? named : chartText(nameText);
    const wrap = document.createElement("div");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.matchKey = String(item.key || "");
    btn.setAttribute("aria-expanded", "false");
    let pctEl = null;

    if (options.tiles) {
      // A square tile: green for a good yoga, red for a bad one, with the name, a star for
      // the top 15 and the strength; the reading opens across the grid below it.
      wrap.className = "remedy-navatara-item life-match-tile";
      btn.className = "remedy-navatara-btn";
      if (itemIsBad) btn.classList.add("remedy-navatara-btn--dosh");
      nameEl.className = "kundali-yog-btn__name";
      nameEl.textContent = shownName;
      if (isTopList) {
        const nameRow = document.createElement("span");
        nameRow.className = "kundali-yog-btn__name-row";
        const starEl = document.createElement("span");
        starEl.className = "kundali-yog-btn__star";
        starEl.textContent = "★";
        starEl.setAttribute("aria-hidden", "true");
        nameRow.append(nameEl, starEl);
        btn.appendChild(nameRow);
        btn.title = summaryLangHi() ? `${shownName} — शीर्ष 15 योगों में` : `${shownName} — top 15 yoga`;
      } else {
        btn.appendChild(nameEl);
        btn.title = shownName;
      }
      if (percent != null) {
        pctEl = document.createElement("span");
        pctEl.className = "kundali-yog-btn__pct";
        pctEl.textContent = `${percent}%`;
        btn.appendChild(pctEl);
      }
    } else {
      // Same row as a house: name and strength, a bar, and the reading when opened.
      const tone = itemIsBad ? "weak" : percent == null ? "medium" : percent >= 40 ? "strong" : percent >= 20 ? "medium" : "weak";
      wrap.className = `life-row life-match-row life-tone--${tone}`;
      btn.className = "life-row__btn";
      const main = document.createElement("span");
      main.className = "life-row__main";
      const top = document.createElement("span");
      top.className = "life-row__top";
      nameEl.className = "life-row__name";
      nameEl.textContent = shownName;
      top.appendChild(nameEl);
      if (isTopList) {
        const starEl = document.createElement("span");
        starEl.className = "kundali-yog-btn__star";
        starEl.textContent = " ★";
        starEl.title = summaryLangHi() ? "शीर्ष 15 योगों में" : "Top 15 yoga";
        nameEl.appendChild(starEl);
      }
      if (percent != null) {
        pctEl = document.createElement("span");
        pctEl.className = "life-row__pct";
        pctEl.textContent = `${percent}%`;
        top.appendChild(pctEl);
      }
      main.appendChild(top);
      if (percent != null) {
        const bottom = document.createElement("span");
        bottom.className = "life-row__bottom";
        const track = document.createElement("span");
        track.className = "life-row__track";
        const bar = document.createElement("span");
        bar.className = "life-row__bar";
        bar.style.width = `${Math.max(0, Math.min(100, percent))}%`;
        track.appendChild(bar);
        bottom.appendChild(track);
        main.appendChild(bottom);
      }
      const chevron = document.createElement("span");
      chevron.className = "life-chevron";
      btn.append(main, chevron);
    }

    const panel = document.createElement("div");
    panel.className = options.tiles
      ? "remedy-navatara-panel life-match-panel kundali-yog-panel"
      : "life-row__panel life-match-panel kundali-yog-panel";
    panel.id = `life-match-${itemsKey}-${String(item.key || rows.length).replace(/[^a-z0-9_-]/gi, "")}`;
    panel.hidden = true;
    btn.setAttribute("aria-controls", panel.id);

    // What it is, the rule, where it sits in this chart, and how strong it is.
    if (item.desc || item.summary) {
      const desc = document.createElement("p");
      desc.className = "life-intro life-match-panel__desc";
      desc.textContent = panelText(item.desc || item.summary).replace(/^(Desc|विवरण)\s*:\s*/i, "");
      panel.appendChild(desc);
    }
    if (item.rule) {
      const rule = document.createElement("p");
      rule.className = "kundali-yog-panel__summary";
      rule.textContent = panelText(item.rule);
      panel.appendChild(rule);
    }
    if (item.chart) {
      const chart = document.createElement("p");
      chart.className = "kundali-yog-panel__meta";
      chart.textContent = panelText(item.chart);
      panel.appendChild(chart);
    }
    if (showYogaStrength && item.strength_text) {
      const strength = document.createElement("p");
      strength.className = "kundali-yog-panel__meta kundali-yog-panel__strength";
      // "Yoga strength: 10% · Weak · 14.1°" -> "Yoga strength: 10% · 14.1°" (no Weak / Strong word).
      const parts = panelText(item.strength_text).split(" · ");
      strength.textContent = parts.length === 3 ? `${parts[0]} · ${parts[2]}` : parts.join(" · ");
      panel.appendChild(strength);
    }
    if (item.detail) {
      const detail = document.createElement("p");
      detail.className = "kundali-yog-panel__detail";
      detail.textContent = panelText(item.detail);
      panel.appendChild(detail);
    }
    if (!panel.childNodes.length) {
      const empty = document.createElement("p");
      empty.className = "kundali-yog-panel__detail";
      if (options.emptyDetailKey) bindUiText(empty, options.emptyDetailKey);
      else empty.textContent = emptyDetail || `No extra detail for this ${ariaItemKind || "item"}.`;
      panel.appendChild(empty);
    }

    // The remedy itself, below the reading.
    const remedyBox = matchRemedyBlock(item.remedy);
    if (remedyBox) panel.appendChild(remedyBox);

    const row = { wrap, btn, panel };
    btn.addEventListener("click", () => {
      setMatchRowOpen(row, panel.hidden);
      syncMatchExpandAll(section, rows);
    });
    rows.push(row);
    wrap.append(btn, panel);
    listEl.appendChild(wrap);
  }

  mountMatchExpandAll(section, headingEl, rows);
}

function setMatchRowOpen(row, open) {
  row.panel.hidden = !open;
  row.btn.setAttribute("aria-expanded", open ? "true" : "false");
  row.wrap.classList.toggle("life-row--open", open);
  row.btn.classList.toggle("remedy-navatara-btn--active", open);
}

function syncMatchExpandAll(section, rows) {
  const button = section && section.querySelector(".life-match-expand");
  if (!button) return;
  const allOpen = rows.length > 0 && rows.every((row) => !row.panel.hidden);
  bindUiText(button, allOpen ? "tiles.collapseAll" : "tiles.expandAll");
  button.setAttribute("aria-pressed", allOpen ? "true" : "false");
}

/** "Expand all" beside the Yogas / Doshas heading, like the houses list. */
function mountMatchExpandAll(section, headingEl, rows) {
  if (!section) return;
  let button = section.querySelector(".life-match-expand");
  if (!button) {
    button = document.createElement("button");
    button.type = "button";
    button.className = "life-expand-all life-match-expand";
    const bar = document.createElement("div");
    bar.className = "life-match-head";
    if (headingEl && headingEl.parentNode === section) {
      section.insertBefore(bar, headingEl);
      bar.appendChild(headingEl);
    } else {
      section.insertBefore(bar, section.firstChild);
    }
    bar.appendChild(button);
  }
  button.onclick = () => {
    const open = !rows.every((row) => !row.panel.hidden);
    rows.forEach((row) => setMatchRowOpen(row, open));
    syncMatchExpandAll(section, rows);
  };
  syncMatchExpandAll(section, rows);
}

const MATCH_REMEDY_LABEL_KEYS = {
  whom_to_worship: "remedy.col.worship",
  day_to_fast: "remedy.col.fast",
  mantra_to_chant: "remedy.col.mantra",
  number_of_count_to_chant: "remedy.col.count",
  how_to_do_mantra_chant: "remedy.col.how",
  things_to_donate: "remedy.col.donate",
  whom_to_respect_most: "remedy.col.respect",
  feed_to_animal: "remedy.col.feed",
  what_to_wear_in_finger: "remedy.col.gem"
};

/** A dosha's remedy (worship, fast, mantra, count, how to chant…) as label and value lines. */
function matchRemedyBlock(remedy) {
  if (!remedy || typeof remedy !== "object") return null;
  const I18N = window.SaptarishiI18n;
  const columns = (SAPTARISHI_CONSTANTS.PLANET_REMEDY_COLUMNS || []).filter((col) => col.key !== "planet");
  const list = document.createElement("dl");
  list.className = "life-match-remedy__list";
  columns.forEach((col) => {
    const raw = remedy[col.key];
    if (raw == null || raw === "") return;
    let value;
    if (typeof raw === "number") value = raw.toLocaleString("en-IN");
    else {
      value = String(raw).trim();
      if (col.key !== "mantra_to_chant" && I18N && typeof I18N.remedyText === "function") {
        value = I18N.remedyText(value) || value;
      }
    }
    if (!value) return;
    const term = document.createElement("dt");
    term.className = "life-match-remedy__label";
    const labelKey = MATCH_REMEDY_LABEL_KEYS[col.key];
    if (labelKey) bindUiText(term, labelKey);
    else term.textContent = col.header;
    const desc = document.createElement("dd");
    desc.className = "life-match-remedy__value";
    desc.textContent = value.replace(/\*\*/g, "");
    list.append(term, desc);
  });
  if (!list.childNodes.length) return null;
  const box = document.createElement("div");
  box.className = "life-match-remedy";
  const heading = document.createElement("p");
  heading.className = "life-match-remedy__title";
  bindUiText(heading, "life.remedy");
  box.append(heading, list);
  return box;
}

/** Render yoga tiles from ``kundali_yog``. */
function renderKundaliYogasFromPayload(payload) {
  renderKundaliMatchRowsFromPayload(payload, {
    sectionId: "kundali-yog-section",
    headingId: "kundali-yog-heading",
    summaryId: "kundali-yog-summary",
    listId: "kundali-yog-list",
    blockKey: "kundali_yog",
    itemsKey: "yogas",
    headingKey: "kundali.yogas",
    headingLabel: uiText("kundali.yogas"),
    emptyDetailKey: "kundali.yogaEmpty",
    emptyDetail: uiText("kundali.yogaEmpty"),
    ariaItemKind: "Yoga",
    isBadItem: (item) => String(item?.nature || "good").toLowerCase() === "bad",
    showYogaStrength: true,
    fullHindiPanel: true,
    tiles: true
  });
}

/** Render dosha tiles from ``kundali_dosh`` (same design as yogas, in red, with their remedy). */
function renderKundaliDoshasFromPayload(payload) {
  renderKundaliMatchRowsFromPayload(payload, {
    sectionId: "kundali-dosh-section",
    headingId: "kundali-dosh-heading",
    summaryId: "kundali-dosh-summary",
    listId: "kundali-dosh-list",
    blockKey: "kundali_dosh",
    itemsKey: "dosh",
    headingKey: "kundali.doshas",
    headingLabel: uiText("kundali.doshas"),
    emptyDetailKey: "kundali.doshEmpty",
    emptyDetail: uiText("kundali.doshEmpty"),
    ariaItemKind: "Dosha",
    buttonClassName: "remedy-navatara-btn--dosh",
    showYogaStrength: true,
    sortByStrength: false,
    fullHindiPanel: true,
    tiles: true
  });
}

function shouldSaveBirthDetails() {
  if (kundaliMode === "open") return false;
  return !saveBirth || saveBirth.checked;
}

/**
 * The saved birth now in the form ({ name, date, owner_id }), from Open birth details or the last
 * saved load. Saving it again under a new name, on the same date, renames it instead of adding one.
 */
let loadedSavedBirth = null;

function rememberLoadedSavedBirth(view) {
  const name = String(view?.name || "").trim();
  const date = String(view?.date || "").trim();
  loadedSavedBirth = name && date ? { name, date, owner_id: String(view?.owner_id || "").trim() } : null;
  syncSaveBirthRenameNote();
}

/** The saved birth this submit renames, or null. */
function savedBirthRenameTarget() {
  if (!loadedSavedBirth || !shouldSaveBirthDetails()) return null;
  const name = String(birthName?.value || "").trim();
  if (!name || name.toLowerCase() === loadedSavedBirth.name.toLowerCase()) return null;
  if (String(birthDate?.value || "").trim() !== loadedSavedBirth.date) return null;
  return loadedSavedBirth;
}

function syncSaveBirthRenameNote() {
  const note = document.getElementById("save-birth-rename");
  if (!note) return;
  const target = kundaliMode === "new" ? savedBirthRenameTarget() : null;
  note.hidden = !target;
  if (target) {
    bindUiFmt(note, "form.saveRename", {
      name: String(birthName?.value || "").trim(),
      old: target.name
    });
  }
}

/** Build query string for GET /api/kundali from form fields. */
function buildKundaliApiQueryParams(date, time, place, name, saveBirthDetails, rename) {
  const params = {
    date,
    time,
    place,
    house_system: C.DEFAULT_HOUSE_SYSTEM,
    save: saveBirthDetails === false ? "0" : "1"
  };
  if (name) params.name = name;
  if (rename?.name && saveBirthDetails !== false) {
    params.rename_from = rename.name;
    if (rename.owner_id) params.rename_owner = rename.owner_id;
  }
  return new URLSearchParams(params);
}

/** Call Flask /api/kundali and return parsed JSON. */
async function fetchKundaliJsonFromApi(date, time, place, name, saveBirthDetails, rename) {
  const params = buildKundaliApiQueryParams(date, time, place, name, saveBirthDetails, rename);
  const path = `${C.API_KUNDALI_PATH}?${params}`;
  if (typeof SaptarishiAuth !== "undefined") {
    if (SaptarishiAuth.fetchKundali) {
      return SaptarishiAuth.fetchKundali(path, date, time, place, name);
    }
    const payload = await SaptarishiAuth.apiFetch(path);
    SaptarishiAuth.updateUserFromApiPayload(payload);
    return payload;
  }
  const response = await fetch(`${getFlaskApiOrigin()}${path}`);
  const payload = await parseApiJsonResponse(response);
  if (!response.ok) {
    throw new Error(payload.error || `HTTP ${response.status}`);
  }
  return payload;
}

/** Validate birth form; return error message or null if OK. */
function validateBirthForm(place) {
  if (kundaliMode === "open" && savedKundaliSelect && !savedKundaliSelect.value) {
    return "Select saved birth details.";
  }
  if (CU && CU.validateBirthDetailsInput) {
    return CU.validateBirthDetailsInput({
      requireName: kundaliMode === "new",
      emptyNameMessage: "Enter a name for this birth.",
      name: birthName && birthName.value,
      place,
      date: birthDate && birthDate.value,
      time: birthTime && birthTime.value,
      allowCustom: placePreset && placePreset.value === C.PLACE_CUSTOM_VALUE
    });
  }
  if (kundaliMode === "new" && birthName && !String(birthName.value || "").trim()) {
    return "Enter a name for this birth.";
  }
  if (!place) return "Select Place.";
  if (!birthDate.value || !birthTime.value) return "Select Day, Month, and Year.";
  return null;
}

/** Show/hide custom place input when preset is "Other". */
function syncCustomPlaceFieldVisibility() {
  if (CU && CU.syncCustomPlaceVisibility) {
    CU.syncCustomPlaceVisibility(placePreset, customWrap, placeCustom, C.PLACE_CUSTOM_VALUE);
    return;
  }
  const isCustom = placePreset.value === C.PLACE_CUSTOM_VALUE;
  if (customWrap) customWrap.hidden = !isCustom;
  if (!isCustom && placeCustom) placeCustom.value = "";
}

function noteActiveBirthFromForm() {
  if (!CU || !CU.setActiveBirth) return;
  const place = getBirthPlaceFromKundaliForm();
  const name = birthName ? String(birthName.value || "").trim() : "";
  const date = birthDate?.value || "";
  const time = birthTime?.value || "";
  if (!date || !time || !place) return;
  const match = currentSavedKundaliViews().find((view) => {
    const sameName =
      name && String(view?.name || "").trim().toLowerCase() === name.toLowerCase();
    const sameWhen = view?.date === date && view?.time === time;
    return (sameName && sameWhen) || (!name && sameWhen && view?.place === place);
  });
  CU.setActiveBirth({
    name: name || match?.name || "",
    date,
    time,
    place,
    owner_id: match?.owner_id || ""
  });
}

function skipActiveBirthOpen() {
  if (CU && CU.isNativeAppShell && CU.isNativeAppShell()) return true;
  const params = new URLSearchParams(window.location.search || "");
  return params.get("compare") === "1" || params.get("mode") === "new";
}

/**
 * Page open (e.g. "Full Kundali" in the menu): stay on the birth entry
 * page. The active birth is filled in, but the kundali is made only when
 * the user clicks Show or picks a saved birth.
 */
function openActiveKundaliBirth() {
  if (skipActiveBirthOpen() || !form || !CU || !CU.applyActiveBirthToForm) return;
  if (!CU.applyActiveBirthToForm(form)) return;
  if (CU.getActiveBirth) rememberLoadedSavedBirth(CU.getActiveBirth());
  setKundaliMode("new");
  if (saveBirth) saveBirth.checked = true;
}

/** After a load: a saved birth (or the one just renamed) is the one a later rename starts from. */
function noteLoadedSavedBirth(name, saved, rename) {
  if (!saved || !name) return;
  rememberLoadedSavedBirth({
    name,
    date: birthDate?.value || "",
    owner_id: rename ? rename.owner_id : ""
  });
}

/** Same URLs and same width rule as the letterhead in styles.css. */
const KUNDALI_SHEET_PHONE_QUERY = "screen and (max-width: 720px), screen and (max-device-width: 720px)";
const KUNDALI_SHEET_IMAGES = {
  wide: [
    "../images/kundali_content_bg.webp?v=1",
    "../images/kundali_border_left.png?v=378",
    "../images/kundali_border_right.png?v=378",
    "../images/kundali_border_bottom_fit.png?v=437"
  ],
  phone: [
    "../images/kundali_content_bg_phone.webp?v=1",
    "../images/kundali_border_left_fit.png?v=429",
    "../images/kundali_border_right_fit.png?v=429",
    "../images/kundali_border_bottom_fit.png?v=437"
  ]
};
const KUNDALI_SHEET_MAX_WAIT_MS = 4000;
/** Loaded images by URL. Holding them keeps them decoded for the CSS background. */
const kundaliSheetImages = new Map();

/** Load the letterhead, so it does not wipe in behind a chart already on screen. Never rejects. */
function loadKundaliSheet() {
  const urls = KUNDALI_SHEET_IMAGES[window.matchMedia(KUNDALI_SHEET_PHONE_QUERY).matches ? "phone" : "wide"];
  const loads = urls.map((url) => {
    let entry = kundaliSheetImages.get(url);
    if (!entry) {
      const img = new Image();
      img.src = url;
      entry = { img, ready: img.decode().catch(() => kundaliSheetImages.delete(url)) };
      kundaliSheetImages.set(url, entry);
    }
    return entry.ready;
  });
  const timeout = new Promise((resolve) => window.setTimeout(resolve, KUNDALI_SHEET_MAX_WAIT_MS));
  return Promise.race([Promise.all(loads), timeout]);
}

/** The kundali JSON, once the sheet it is drawn on is also ready. */
async function fetchKundaliWithSheet(...args) {
  const [payload] = await Promise.all([fetchKundaliJsonFromApi(...args), loadKundaliSheet()]);
  return payload;
}

/** Form submit: fetch kundali JSON and render all tables. */
async function handleBirthFormSubmit(event) {
  event.preventDefault();
  const replaying = form?.dataset.activeReplay === "1";
  if (form) delete form.dataset.activeReplay;
  const place = getBirthPlaceFromKundaliForm();
  const name = birthName ? String(birthName.value || "").trim() : "";
  const saveBirthDetails = replaying ? false : shouldSaveBirthDetails();
  const rename = replaying ? null : savedBirthRenameTarget();
  const validationError = validateBirthForm(place);
  if (validationError) {
    showStatusMessage(validationError, true);
    return;
  }

  if (replaying && CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(true);

  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.requireLoginForCharts) {
    const ok = await SaptarishiAuth.requireLoginForCharts();
    if (!ok) {
      if (replaying && CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(false);
      showStatusMessage(
        (C && C.LOGIN_REQUIRED_FOR_CHART_MESSAGE) ||
          "Register or sign in to generate a kundali.",
        true
      );
      return;
    }
  }

  noteActiveBirthFromForm();

  if (CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(true);
  showKundaliLoadingStatus();
  if (resultsEl) resultsEl.hidden = true;
  const lordSection = document.getElementById("lord-comparison-section");
  if (lordSection) lordSection.hidden = true;
  const singleResults = document.getElementById("kundali-single-results");
  if (singleResults) singleResults.hidden = false;

  try {
    // Fetch the planet database and the kundali together; rendering needs both.
    const [, kundaliPayload] = await Promise.all([
      ensurePlanetDatabase(),
      fetchKundaliWithSheet(birthDate.value, birthTime.value, place, name, saveBirthDetails, rename)
    ]);
    renderKundaliResponseIntoPage(kundaliPayload);
    noteActiveBirthFromForm();
    noteLoadedSavedBirth(name, saveBirthDetails, rename);
    refreshSavedKundaliDropdown();
  } catch (err) {
    const formatted = formatKundaliApiError(err);
    if (typeof SaptarishiAuth !== "undefined" && err.status === 401) {
      SaptarishiAuth.clearSession();
      if (SaptarishiAuth.requireLoginForCharts) {
        const signedIn = await SaptarishiAuth.requireLoginForCharts();
        if (signedIn) {
          if (CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(true);
          showKundaliLoadingStatus();
          try {
            const kundaliPayload = await fetchKundaliWithSheet(
              birthDate.value,
              birthTime.value,
              place,
              name,
              saveBirthDetails,
              rename
            );
            renderKundaliResponseIntoPage(kundaliPayload);
            noteActiveBirthFromForm();
            noteLoadedSavedBirth(name, saveBirthDetails, rename);
            refreshSavedKundaliDropdown();
            return;
          } catch (retryErr) {
            const retryFormatted = formatKundaliApiError(retryErr);
            showStatusMessage(retryFormatted.text, true, retryFormatted.limitReached);
            if (CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(false);
            return;
          }
        }
      }
    }
    showStatusMessage(formatted.text, true, formatted.limitReached);
    if (CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(false);
    if (formatted.limitReached && typeof SaptarishiAuth !== "undefined") {
      const ready = await SaptarishiAuth.handlePremiumRequired(err);
      if (ready && SaptarishiAuth.requireAuth && SaptarishiAuth.requireAuth()) {
        if (CU && CU.setBirthEntryHidden) CU.setBirthEntryHidden(true);
        showKundaliLoadingStatus();
        try {
          const kundaliPayload = await fetchKundaliWithSheet(
            birthDate.value,
            birthTime.value,
            place,
            name,
            saveBirthDetails,
            rename
          );
          renderKundaliResponseIntoPage(kundaliPayload);
          noteActiveBirthFromForm();
          noteLoadedSavedBirth(name, saveBirthDetails, rename);
          refreshSavedKundaliDropdown();
          return;
        } catch (retryErr) {
          const retryFormatted = formatKundaliApiError(retryErr);
          showStatusMessage(retryFormatted.text, true, retryFormatted.limitReached);
        }
      }
    }
  }
}

function birthViewOptionLabel(view) {
  if (!view) return "";
  if (view.name) return view.name;
  const when = [view.date, view.time].filter(Boolean).join(" ");
  return when || view.place || "Saved birth details";
}

function birthViewSelectKey(view) {
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.openBirthViewKey) {
    return SaptarishiAuth.openBirthViewKey(view);
  }
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.birthViewKey) {
    return SaptarishiAuth.birthViewKey(view);
  }
  if (!view || !view.name) return "";
  return String(view.name || "")
    .trim()
    .toLowerCase();
}

function formatSavedBirthListDate(raw) {
  const value = String(raw || "").trim();
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return value;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const index = Number(match[2]) - 1;
  const month = (summaryLangHi() ? uiText(`month.short.${index}`) : months[index]) || match[2];
  return `${Number(match[3])}-${month}-${match[1]}`;
}

function savedBirthListMeta(view) {
  if (!view) return "";
  const parts = [formatSavedBirthListDate(view.date), view.time, view.place].filter(Boolean);
  const owner = String(view.owner_name || view.owner_email || "").trim();
  const meta = parts.join(", ");
  return owner ? (meta ? `${meta} · ${owner}` : owner) : meta;
}

function savedBirthListInitials(name) {
  const source = String(name || "S").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function savedBirthSearchQuery() {
  return String(savedKundaliSearch?.value || "").trim().toLowerCase();
}

function filterSavedBirthViews(views, query) {
  const list = Array.isArray(views) ? views : [];
  const q = String(query || "").trim().toLowerCase();
  if (!q) return list;
  const tokens = q.split(/\s+/).filter(Boolean);
  return list.filter((view) => {
    const hay = [
      birthViewOptionLabel(view),
      view?.name,
      view?.date,
      formatSavedBirthListDate(view?.date),
      view?.time,
      view?.place,
      view?.owner_name,
      view?.owner_email
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => hay.includes(token));
  });
}

function currentSavedKundaliViews() {
  if (typeof SaptarishiAuth === "undefined") return [];
  if (SaptarishiAuth.getOpenBirthViews) return SaptarishiAuth.getOpenBirthViews();
  if (SaptarishiAuth.getBirthViews) return SaptarishiAuth.getBirthViews();
  return [];
}

function canDeleteSavedKundaliBirth(view) {
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.canDeleteOpenBirthView) {
    return SaptarishiAuth.canDeleteOpenBirthView(view);
  }
  return true;
}

async function deleteSavedKundaliBirth(name) {
  const label = String(name || "").trim();
  if (!label || typeof SaptarishiAuth === "undefined" || !SaptarishiAuth.deleteBirthView) return;
  if (!SaptarishiAuth.getToken || !SaptarishiAuth.getToken()) {
    if (SaptarishiAuth.ensureAuth) {
      await SaptarishiAuth.ensureAuth({
        tab: "login",
        required: true,
        message: uiText("form.deleteSignIn")
      });
    }
    return;
  }
  if (!window.confirm(uiTextFmt("form.deleteConfirm", { name: label }))) return;
  try {
    await SaptarishiAuth.deleteBirthView(label);
    await loadOpenKundaliBirthViews();
  } catch (err) {
    window.alert(err.message || uiText("form.deleteFailed"));
  }
}

function renderSavedKundaliList(views) {
  if (!savedKundaliList) return;
  const selected = String(savedKundaliSelect?.value || "").trim();
  const allViews = Array.isArray(views) ? views : [];
  const query = savedBirthSearchQuery();
  const filtered = filterSavedBirthViews(allViews, query);
  savedKundaliList.replaceChildren();
  if (!allViews.length) {
    const empty = document.createElement("p");
    empty.className = "birth-open-list__empty";
    bindUiText(empty, "form.noSaved");
    savedKundaliList.appendChild(empty);
    return;
  }
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "birth-open-list__empty";
    bindUiFmt(empty, "form.noMatch", { query: String(savedKundaliSearch?.value || "").trim() });
    savedKundaliList.appendChild(empty);
    return;
  }
  const entries = [];
  filtered.forEach((view, index) => {
    const key = birthViewSelectKey(view);
    if (!key) return;
    const row = document.createElement("div");
    row.className = "birth-open-list__row";
    row.setAttribute("role", "option");
    if (key === selected) row.classList.add("is-on");
    const showDelete = canDeleteSavedKundaliBirth(view);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "birth-open-list__item";
    const avatar = document.createElement("span");
    avatar.className = `birth-open-list__avatar birth-open-list__avatar--${index % 2}`;
    avatar.textContent = savedBirthListInitials(view.name);
    const text = document.createElement("span");
    text.className = "birth-open-list__text";
    const nameEl = document.createElement("strong");
    nameEl.textContent = birthViewOptionLabel(view);
    const meta = document.createElement("span");
    meta.textContent = savedBirthListMeta(view);
    text.append(nameEl, meta);
    btn.append(avatar, text);
    btn.addEventListener("click", () => pickSavedKundali(key));
    row.append(btn);
    let del = null;
    if (showDelete) {
      del = document.createElement("button");
      del.type = "button";
      del.className = "birth-open-list__delete";
      bindUiText(del, "form.delete");
      del.setAttribute("data-i18n-aria", "form.deleteNamed");
      del.setAttribute("data-i18n-vars", JSON.stringify({ name: birthViewOptionLabel(view) }));
      del.setAttribute("aria-label", uiTextFmt("form.deleteNamed", { name: birthViewOptionLabel(view) }));
      del.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        deleteSavedKundaliBirth(view.name);
      });
    }
    if (CU && CU.mountBirthRowActions) {
      const marked = CU.mountBirthRowActions(row, view, del);
      if (!del && !marked) row.classList.add("birth-open-list__row--readonly");
    } else if (del) {
      row.append(del);
    } else {
      row.classList.add("birth-open-list__row--readonly");
    }
    entries.push({ view, row });
  });
  if (CU && CU.appendBirthRows) CU.appendBirthRows(savedKundaliList, entries, savedKundaliSearch?.value);
  else entries.forEach((entry) => savedKundaliList.appendChild(entry.row));
}

function pickSavedKundali(key) {
  if (!savedKundaliSelect || !key) return;
  savedKundaliSelect.value = key;
  applySavedKundaliSelection();
  renderSavedKundaliList(currentSavedKundaliViews());
  if (form?.requestSubmit) form.requestSubmit();
  else form?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}

function refreshSavedKundaliDropdown() {
  if (!savedKundaliSelect || typeof SaptarishiAuth === "undefined") return;
  const views = currentSavedKundaliViews();
  const previous = savedKundaliSelect.value;
  savedKundaliSelect.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = uiText(views.length ? "form.selectSaved" : "form.noSaved");
  savedKundaliSelect.appendChild(placeholder);
  views.forEach((view) => {
    const key = birthViewSelectKey(view);
    if (!key) return;
    const opt = document.createElement("option");
    opt.value = key;
    const owner = String(view.owner_name || "").trim();
    const detail = [view.date, view.place, owner].filter(Boolean).join(" · ");
    opt.textContent = detail
      ? `${birthViewOptionLabel(view)} (${detail})`
      : birthViewOptionLabel(view);
    savedKundaliSelect.appendChild(opt);
  });
  if (previous && [...savedKundaliSelect.options].some((o) => o.value === previous)) {
    savedKundaliSelect.value = previous;
  } else if (CU && CU.isActiveBirth) {
    const activeView = views.find((view) => CU.isActiveBirth(view));
    const activeKey = activeView ? birthViewSelectKey(activeView) : "";
    if (activeKey && [...savedKundaliSelect.options].some((o) => o.value === activeKey)) {
      savedKundaliSelect.value = activeKey;
    }
  }
  renderSavedKundaliList(views);
}

function setOpenKundaliListLoading(loading) {
  if (openKundaliWrap) openKundaliWrap.classList.toggle("is-birth-loading", Boolean(loading));
  if (!openKundaliStatusEl) return;
  if (loading) {
    if (CU && CU.startStatusLoading) CU.startStatusLoading(openKundaliStatusEl);
    else if (window.SaptarishiLoading) window.SaptarishiLoading.start(openKundaliStatusEl);
    return;
  }
  if (CU && CU.setStatusMessage) {
    CU.setStatusMessage(openKundaliStatusEl, "");
    return;
  }
  if (window.SaptarishiLoading) window.SaptarishiLoading.stop(openKundaliStatusEl);
  openKundaliStatusEl.textContent = "";
  openKundaliStatusEl.hidden = true;
  openKundaliStatusEl.classList.remove("status--loading");
}

async function loadOpenKundaliBirthViews() {
  const seq = ++openKundaliLoadSeq;
  const showSpinner = kundaliMode === "open";
  if (showSpinner) setOpenKundaliListLoading(true);
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.ensureOpenBirthViews) {
    try {
      await SaptarishiAuth.ensureOpenBirthViews({ refresh: true });
    } catch {
      /* keep own saved births */
    }
  }
  if (seq !== openKundaliLoadSeq) return;
  if (savedKundaliSearch) {
    const adminList =
      typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.isAdmin && SaptarishiAuth.isAdmin();
    savedKundaliSearch.placeholder = adminList
      ? "Search by name, place, date, or account…"
      : uiText("form.searchPlaceholder");
  }
  refreshSavedKundaliDropdown();
  if (showSpinner && seq === openKundaliLoadSeq) setOpenKundaliListLoading(false);
}

function applySavedKundaliSelection() {
  if (!savedKundaliSelect || typeof SaptarishiAuth === "undefined") return;
  const views = currentSavedKundaliViews();
  const key = String(savedKundaliSelect.value || "").trim();
  if (!key) return;
  const view = views.find((entry) => birthViewSelectKey(entry) === key);
  if (!view) return;
  SaptarishiAuth.applyDefaultBirthToForm(
    {
      placePreset,
      placeCustom,
      customWrap,
      birthDate,
      birthTime,
      birthName,
      placeCustomValue: C.PLACE_CUSTOM_VALUE
    },
    view
  );
  rememberLoadedSavedBirth(view);
}

function setKundaliMode(mode) {
  kundaliMode = mode === "open" ? "open" : "new";
  const isOpen = kundaliMode === "open";
  if (tabOpenKundali) {
    tabOpenKundali.classList.toggle("kundali-tabs__item--active", isOpen);
    tabOpenKundali.setAttribute("aria-selected", isOpen ? "true" : "false");
  }
  if (tabNewKundali) {
    tabNewKundali.classList.toggle("kundali-tabs__item--active", !isOpen);
    tabNewKundali.setAttribute("aria-selected", !isOpen ? "true" : "false");
  }
  if (openKundaliWrap) openKundaliWrap.hidden = !isOpen;
  if (!isOpen) setOpenKundaliListLoading(false);
  if (newKundaliFields) newKundaliFields.hidden = isOpen;
  if (saveBirth && !isOpen) saveBirth.checked = true;
  syncSaveBirthRenameNote();
  if (isOpen) {
    loadOpenKundaliBirthViews();
    if (savedKundaliSearch && currentSavedKundaliViews().length >= 8) {
      window.setTimeout(() => savedKundaliSearch.focus(), 0);
    }
  }
}

async function refreshKundaliSavedViews() {
  await loadOpenKundaliBirthViews();
  if (kundaliMode === "open") applySavedKundaliSelection();
  if (window.SaptarishiKundaliCompare?.refreshSavedDropdowns) {
    window.SaptarishiKundaliCompare.refreshSavedDropdowns();
  }
}

function isAskAiPanelOpen() {
  return Boolean(document.querySelector(".ask-ai.ask-ai--open, .ask-ai:has(.ask-ai__panel:not([hidden]))"));
}

function setNativePullToRefreshEnabled(enabled) {
  const on = Boolean(enabled);
  try {
    if (window.SaptarishiAndroid && typeof window.SaptarishiAndroid.setPullToRefreshEnabled === "function") {
      window.SaptarishiAndroid.setPullToRefreshEnabled(on);
    }
  } catch {
    /* Android WebView bridge only */
  }
  try {
    if (window.SaptarishiIos && typeof window.SaptarishiIos.setPullToRefreshEnabled === "function") {
      window.SaptarishiIos.setPullToRefreshEnabled(on);
    }
  } catch {
    /* iOS bridge only */
  }
}

/** Keep nested summary scrolling from being stolen by the page or Android pull-to-refresh. */
function bindSummaryNestedScroll() {
  if (document.documentElement.dataset.summaryNestedScrollBound === "1") return;
  document.documentElement.dataset.summaryNestedScrollBound = "1";
  let touchingSummary = false;

  document.addEventListener("touchstart", (event) => {
    const node = event.target;
    const el = node instanceof Element ? node : node?.parentElement;
    if (!el?.closest?.(".summary-chart-row__summary-body")) return;
    touchingSummary = true;
    setNativePullToRefreshEnabled(false);
  }, { capture: true, passive: true });

  const endTouch = () => {
    if (!touchingSummary) return;
    touchingSummary = false;
    if (!isAskAiPanelOpen()) setNativePullToRefreshEnabled(true);
  };
  document.addEventListener("touchend", endTouch, { capture: true, passive: true });
  document.addEventListener("touchcancel", endTouch, { capture: true, passive: true });
}

bindSummaryNestedScroll();

function kundaliPdfTitle() {
  const named = String(birthName?.value || "").trim();
  if (named) return `${named} Kundali`;
  const summaryName = document.querySelector("#summary-table tbody tr");
  const text = String(summaryName?.textContent || "").replace(/\s+/g, " ").trim();
  return text ? `Kundali ${text.slice(0, 80)}` : "Kundali";
}

/** App WebViews ignore window.print(). Hand the page to the system print sheet. */
function requestNativeKundaliPrint(title) {
  try {
    if (window.SaptarishiAndroid && typeof window.SaptarishiAndroid.printPage === "function") {
      window.SaptarishiAndroid.printPage(title);
      return true;
    }
  } catch {
    /* Older Android build without a print bridge */
  }
  try {
    const handler = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.saptarishiPrint;
    const onIosApp = document.documentElement.classList.contains("saptarishi-native-ios");
    if (onIosApp && handler && typeof handler.postMessage === "function") {
      handler.postMessage(title);
      return true;
    }
  } catch {
    /* Older iOS build without a print bridge */
  }
  return false;
}

function downloadKundaliPdf() {
  if (window.SaptarishiLifeAreas) window.SaptarishiLifeAreas.preparePrint();
  const previousTitle = document.title;
  const title = kundaliPdfTitle();
  document.title = title;
  if (requestNativeKundaliPrint(title)) {
    window.setTimeout(() => {
      if (document.title === title) document.title = previousTitle;
    }, 1500);
    return;
  }
  const cleanup = () => {
    document.title = previousTitle;
    window.removeEventListener("afterprint", cleanup);
  };
  window.addEventListener("afterprint", cleanup);
  window.print();
}

if (document.getElementById("birth-form")) {
  if (placePreset) {
    placePreset.addEventListener("change", syncCustomPlaceFieldVisibility);
  }
  if (form) {
    form.addEventListener(
      "submit",
      CU && CU.singleFlightSubmit ? CU.singleFlightSubmit(handleBirthFormSubmit) : handleBirthFormSubmit
    );
    ensureKundaliQaUi().catch(() => {});
  }
  [birthName, birthDate, saveBirth].forEach((field) => {
    field?.addEventListener("input", syncSaveBirthRenameNote);
    field?.addEventListener("change", syncSaveBirthRenameNote);
  });
  if (tabOpenKundali) {
    tabOpenKundali.addEventListener("click", () => setKundaliMode("open"));
  }
  if (tabNewKundali) {
    tabNewKundali.addEventListener("click", () => setKundaliMode("new"));
  }
  if (savedKundaliSelect) {
    savedKundaliSelect.addEventListener("change", applySavedKundaliSelection);
  }
  if (savedKundaliSearch) {
    savedKundaliSearch.addEventListener("input", () => {
      renderSavedKundaliList(currentSavedKundaliViews());
    });
    savedKundaliSearch.addEventListener("keydown", (event) => {
      if (event.key === "Enter") event.preventDefault();
    });
  }
  const downloadPdfBtn = document.getElementById("kundali-download-pdf");
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", downloadKundaliPdf);
  }
  // kundali.js also runs on other pages; only the kundali page has the sheet.
  if (document.body.classList.contains("kundali-page")) {
    window.addEventListener("load", () => loadKundaliSheet(), { once: true });
  }
  setKundaliMode("new");
  refreshKundaliSavedViews();
  openActiveKundaliBirth();
  globalThis.addEventListener("saptarishi-auth-changed", () => {
    refreshKundaliSavedViews();
  });
  globalThis.addEventListener("saptarishi-active-birth-changed", () => {
    renderSavedKundaliList(currentSavedKundaliViews());
  });
}

/** Shared kundali view helpers (auspicious page row drill-down). */
window.SaptarishiKundaliView = {
  ensurePlanetDatabase,
  fetchJson: fetchKundaliJsonFromApi,
  renderIntoPage: renderKundaliResponseIntoPage,
  renderSummaryTable: renderSummaryTableFromApiRows,
  buildViewTargets: buildKundaliViewTargets,
  createStandardPanel: createStandardKundaliPanelElement,
  buildNorthIndianChartFromPayload,
  renderKundaliChart,
  computeCurrentDashaSnapshot,
  renderCurrentDashaFromPayload,
  renderPlanetTransitFromPayload,
  renderKundaliYogasFromPayload,
  renderKundaliDoshasFromPayload,
  renderHousePlanetsTiles,
  renderPlanetStatusTiles,
  applyKundaliPlanetsView,
  bindKundaliChartZoom,
  openKundaliChartZoom,
  closeKundaliChartZoom,
  MAIN_TARGETS: buildKundaliViewTargets(),
  SLOT_TARGETS: buildKundaliViewTargets({ idPrefix: "slot", skipShellUpdates: true }),
  renderNakshatraTableWithColors,
  formatNavataraName,
  normalizeText,
  isLordComparisonToneAllowed,
  isPlanetCellColorAllowedForColumn,
  formatBirthChartHeading
};

window.SaptarishiKundaliPage = {
  showStatus: showStatusMessage,
  showLoading: showKundaliLoadingStatus,
  formatError: formatKundaliApiError,
  getApiOrigin: getFlaskApiOrigin,
  getMainBirthInput() {
    return {
      name: birthName?.value?.trim() || "",
      date: birthDate?.value?.trim() || "",
      time: birthTime?.value?.trim() || "",
      place: getBirthPlaceFromKundaliForm(),
      save: shouldSaveBirthDetails()
    };
  },
  validateMainBirthForm() {
    return validateBirthForm(getBirthPlaceFromKundaliForm());
  },
  refreshSavedViews: refreshKundaliSavedViews
};


document.addEventListener("saptarishi-lang-change", () => {
  const openQaKey = kundaliQaPopoverState.openKey;
  const openQaTrigger = kundaliQaPopoverState.trigger;
  if (openQaKey && kundaliQaPopoverState.el && !kundaliQaPopoverState.el.hidden) {
    ensurePlanetDatabase()
      .then((db) => {
        if (kundaliQaPopoverState.openKey !== openQaKey) return;
        if (!renderKundaliQaPopover(db, openQaKey)) return;
        const entry = qaEntryFromDatabase(db, openQaKey);
        if (openQaTrigger && entry?.question) {
          const question = qaQuestionText(entry.question);
          openQaTrigger.setAttribute("aria-label", question);
          openQaTrigger.title = question;
        }
        if (openQaTrigger) positionKundaliQaPopover(openQaTrigger);
      })
      .catch(() => {});
  }
  if (!document.getElementById("kundali-chart")) return;
  if (!lastKundaliPayload || !resultsEl || resultsEl.hidden) return;
  renderKundaliResponseIntoPage(lastKundaliPayload);
});

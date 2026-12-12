// Copyright © 2018-2026 ranjanravi.com. All rights reserved.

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

function appendChartRashiNumber(parent, x, y, rashiNum, cell) {
  const signEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
  signEl.setAttribute("x", String(x));
  signEl.setAttribute("y", String(y));
  signEl.setAttribute("class", "kundali-chart-label kundali-chart-label-rashi");
  signEl.setAttribute("text-anchor", "middle");
  signEl.setAttribute("dominant-baseline", "middle");
  signEl.textContent = String(rashiNum);
  applyChartHouseLordColor(signEl, cell);
  parent.appendChild(signEl);
  return signEl;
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

const CHART_PLANET_EXPONENT_DY = "-2.87";
const CHART_PLANET_EXPONENT_RESET_DY = "2.87";

function appendChartPlanetExponent(textEl, entry, exponentDy) {
  const parts = chartPlanetExponentParts(entry);
  if (!parts.length) return;
  const up = exponentDy || CHART_PLANET_EXPONENT_DY;
  const down = exponentDy ? String(Math.abs(Number(exponentDy))) : CHART_PLANET_EXPONENT_RESET_DY;
  parts.forEach((part, i) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    if (part.colorFromPlanet) {
      applyPlanetChartColor(el, entry);
      el.classList.add("kundali-chart-planet-exponent", "kundali-chart-planet-degree");
    } else {
      el.setAttribute("class", part.className);
    }
    if (i === 0) el.setAttribute("dy", up);
    el.textContent = part.text;
    textEl.appendChild(el);
  });
  const reset = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
  reset.setAttribute("dy", down);
  reset.textContent = "\u200b";
  textEl.appendChild(reset);
}

function appendSittingPlanetTspans(textEl, entry, prefix, layout, options) {
  const label = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
  if (layout.x != null) label.setAttribute("x", String(layout.x));
  if (layout.dy != null) label.setAttribute("dy", layout.dy);
  label.textContent = prefix + entry.label;
  stylePlanetTspan(label, entry, options.strengthMax);
  textEl.appendChild(label);

  if (!options.showHouseMarks) return;
  appendChartPlanetExponent(textEl, entry, options.exponentDy);
}

/** Per-planet colored tspans; x/dy only on line/row starts (same layout as plain text rows). */
function appendColoredPlanetsToText(textEl, planets, anchorX, options = {}) {
  const showHouseMarks = Boolean(options.showHouseMarks);
  const {
    rowMode = false,
    firstDy = "0",
    rowDy = showHouseMarks ? "1.2em" : "1.05em",
    gap = showHouseMarks ? "  " : " ",
    leadGap = false,
    strengthMax,
    exponentDy
  } = options;
  const list = planets || [];
  if (!list.length) return;
  const planetOpts = { strengthMax, showHouseMarks, exponentDy };

  if (rowMode) {
    const perRow = Math.max(1, Number(options.perRow) || 2);
    const rows = [];
    for (let i = 0; i < list.length; i += perRow) rows.push(list.slice(i, i + perRow));
    rows.forEach((row, ri) => {
      row.forEach((entry, pi) => {
        const layout = {};
        if (pi === 0 && anchorX != null) {
          layout.x = anchorX;
          layout.dy = ri === 0 ? firstDy : rowDy;
        } else if (pi === 0) {
          layout.dy = ri === 0 ? firstDy : rowDy;
        }
        const prefix = pi > 0 || (leadGap && pi === 0) ? gap : "";
        appendSittingPlanetTspans(textEl, entry, prefix, layout, planetOpts);
      });
    });
    return;
  }

  list.forEach((entry, i) => {
    const layout = {};
    if (i === 0 && anchorX != null) {
      layout.x = anchorX;
      layout.dy = firstDy;
    }
    const prefix = i > 0 || (leadGap && i === 0) ? gap : "";
    appendSittingPlanetTspans(textEl, entry, prefix, layout, planetOpts);
  });
}

function createChartLineTextEl(x, y, anchor) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "text");
  el.setAttribute("x", String(x));
  el.setAttribute("y", String(y));
  el.setAttribute("class", "kundali-chart-label kundali-chart-label-planets");
  el.setAttribute("text-anchor", anchor);
  el.setAttribute("dominant-baseline", "middle");
  return el;
}

function createPlanetTextEl(x, y, anchor, dense) {
  const plEl = document.createElementNS("http://www.w3.org/2000/svg", "text");
  plEl.setAttribute("x", String(x));
  plEl.setAttribute("y", String(y));
  plEl.setAttribute(
    "class",
    `kundali-chart-label kundali-chart-label-planets${dense ? " kundali-chart-label-planets--dense" : ""}`
  );
  plEl.setAttribute("text-anchor", anchor);
  plEl.setAttribute("dominant-baseline", "middle");
  return plEl;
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

function appendPlanetDignityBeforeStatus(parent, section) {
  const text = String(section?.dignity_effect || "").trim();
  if (!text) return;
  const dignity = document.createElement("p");
  dignity.className = "house-planets-sheet__dignity";
  const kind = String(section.dignity_effect_label || "").trim().toLowerCase();
  if (kind === "exalted" || kind === "debilitated") {
    dignity.classList.add(`house-planets-sheet__dignity--${kind}`);
  }
  const full = chartText(text);
  const phrase = String(section?.dignity_effect_phrase || "").trim();
  const phraseHi = phrase ? chartText(phrase) : "";
  const at = phraseHi && phraseHi !== phrase ? full.indexOf(phraseHi) : -1;
  if (at >= 0) {
    if (at > 0) dignity.appendChild(document.createTextNode(full.slice(0, at)));
    const strong = document.createElement("strong");
    strong.textContent = phraseHi;
    dignity.appendChild(strong);
    const after = full.slice(at + phraseHi.length);
    if (after) dignity.appendChild(document.createTextNode(after));
  } else {
    dignity.textContent = full;
  }
  parent.appendChild(dignity);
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

    if (planetStatusTileIsAdverse(rowData)) {
      applyAdverseHouseTileContentLock(btn, panel);
    }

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
        appendPlanetDignityBeforeStatus(wrap, section);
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

function appendHouseDescriptionLabeledList(parent, label, items, kind) {
  if (!Array.isArray(items) || !items.length) return;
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
    if (isPlanetFormedMatchLine(item)) continue;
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
  const bits = [];
  if (book) bits.push(`${book}.`);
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
  const count = sources.length;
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
      [["conditions", "Condition:"], ["derivation", "Derived from"], ["limitation", "Limitation"]].forEach(
        ([key, label]) => {
          const note = sourceNote(label, ` ${pick(key)}`);
          if (note) block.appendChild(note);
        }
      );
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
    if (paragraph) block.appendChild(sourceNote("Paragraph from book:", ` ${paragraph}`));
    if (line && !same) block.appendChild(sourceNote("Summary of Paragraph:", ` ${line}`));
    else if (line && !paragraph) block.appendChild(sourceNote("Summary of Paragraph:", ` ${line}`));
    if (original && original !== paragraph) {
      const language = String(source.original_language || "").trim();
      const label = language ? `${chartText("Printed text")} (${language})` : chartText("Printed text");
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
    ? String(item.impact || "").trim()
    : "";
  if (!impact) return;
  const impactHi = summaryLangHi() ? String(item.impact_hi || "").trim() : "";
  const line = document.createElement("div");
  line.className = "house-planets-sheet__pc-impact";
  const label = document.createElement("span");
  label.className = "house-planets-sheet__pc-impact-label";
  label.textContent = chartText("Impact:");
  line.append(label, document.createTextNode(` ${impactHi || chartText(impact)}`));
  li.appendChild(line);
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
      applyAdverseHouseTileContentLock(btn, panel);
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

/** Approx half-size of the aspect eye (viewBox units) for placement clearance. */
function estimateAspectEyeHalfSize(aspectCount, crowded) {
  const { sx, sy } = aspectEyeShapeScale(aspectCount, crowded);
  return { halfW: 6.2 * sx, halfH: 5.9 * sy, sx, sy };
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
  const { sx, sy } = aspectEyeShapeScale(n, crowded);
  const fontPx = aspectEyeLabelFontPx(n);
  // One comma-separated row up to 4; wrap after that.
  const cols = n <= 4 ? n : Math.min(3, n);
  const rows = Math.ceil(n / cols);
  const cellH = Math.max(fontPx + 0.3, rows === 1 ? 1.65 : 1.5);
  const gapY = 0.16;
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

function appendHouseAspectEyes(houseGroup, cell, planetOpts) {
  const aspects = cell.aspecting_planets || [];
  if (!aspects.length) return;
  const sittingCount = (cell.planets || []).length;
  const origin = aspectClusterOriginForHouse(
    cell,
    sittingCount,
    aspects.length,
    planetOpts && planetOpts.manuscriptFit
  );
  appendAspectEyeWithPlanets(houseGroup, aspects, origin.x, origin.y, {
    ...planetOpts,
    crowded: Boolean(origin.crowded)
  });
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
  if (adverse) applyAdverseHouseTileContentLock(wrap, wrap);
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

/** Pull sitting labels off the printed lines into the open part of each house. */
function nudgeManuscriptHouseLabel(house, cx, cy) {
  const shift = {
    1: [0, 8],
    2: [-6, -1],
    3: [-2, 5],
    4: [9, -2],
    5: [-1, 2],
    6: [-5, -7],
    7: [0, -8],
    8: [5, -7],
    9: [1, 2],
    10: [-9, -2],
    11: [2, 5],
    12: [6, -1]
  }[house];
  if (!shift) return { x: cx, y: cy };
  return {
    x: Math.min(94, Math.max(6, cx + shift[0])),
    y: Math.min(94, Math.max(6, cy + shift[1]))
  };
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
    exponentDy: manuscriptFit ? "-1.61" : undefined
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

    let cx = cell.cx ?? 50;
    let cy = cell.cy ?? 50;
    const housePlanets = cell.planets || [];
    const rowCount = Math.ceil(housePlanets.length / 2);
    const rashiNum = rashiNumberFromCell(cell);
    const densePlanets = showHouseMarks ? housePlanets.length > 2 : rowCount > 2;

    // Draw aspect eye first (behind), then sitting planets on top.
    appendHouseAspectEyes(g, cell, planetOpts);
    if (manuscriptFit) {
      const nudged = nudgeManuscriptHouseLabel(cell.house, cx, cy);
      cx = nudged.x;
      cy = nudged.y;
    }

    /** Houses 1, 2, 12 (top row): sign number up, planets below. */
    if (cell.house === 1 || cell.house === 2 || cell.house === 12) {
      if (rashiNum != null) {
        const signUp = cell.house === 1 ? 4 : 5;
        appendChartRashiNumber(g, cx, cy - signUp, rashiNum, cell);
      }
      if (housePlanets.length) {
        const planetsDown = cell.house === 1 ? 2.5 : 2;
        const plEl = createPlanetTextEl(cx, cy + planetsDown, "middle", densePlanets);
        appendColoredPlanetsToText(plEl, housePlanets, cx, { rowMode: true, ...planetOpts });
        g.appendChild(plEl);
      }
    } else if (cell.house === 6 || cell.house === 8) {
      /** Houses 6 & 8: sign up, planets down; 6 left, 8 right.
          On the wide printed chart a two-digit sign (10, 11, 12) was
          sitting on the diagonal into house 7. Keep planets in the wide
          part of the triangle and shift the sign toward the outer side. */
      const planetX = manuscriptFit
        ? (cell.house === 6 ? 26 : 74)
        : (cell.house === 6 ? cx - 3 : cx + 3);
      const signX = manuscriptFit
        ? (cell.house === 6 ? 22 : 78)
        : planetX;
      const signY = manuscriptFit ? 87 : cy - 1;
      const planetY = manuscriptFit ? 93 : cy + 5;
      if (rashiNum != null) {
        appendChartRashiNumber(g, signX, signY, rashiNum, cell);
      }
      if (housePlanets.length) {
        const plEl = createPlanetTextEl(planetX, planetY, "middle", densePlanets);
        appendColoredPlanetsToText(plEl, housePlanets, planetX, { rowMode: true, ...planetOpts });
        g.appendChild(plEl);
      }
    } else if (cell.house === 3 || cell.house === 11) {
      /** Houses 3 & 11 (upper sides): sign high, planets below. */
      if (rashiNum != null) {
        appendChartRashiNumber(g, cx, cy - 8, rashiNum, cell);
      }
      if (housePlanets.length) {
        const plEl = createPlanetTextEl(cx, cy + 0.5, "middle", densePlanets);
        appendColoredPlanetsToText(plEl, housePlanets, cx, { rowMode: true, ...planetOpts });
        g.appendChild(plEl);
      }
    } else if (cell.house === 7) {
      /** House 7 (bottom center): planets above, sign number below. */
      if (housePlanets.length) {
        const plEl = createPlanetTextEl(cx, cy - 3.5, "middle", densePlanets);
        appendColoredPlanetsToText(plEl, housePlanets, cx, {
          rowMode: true,
          ...planetOpts,
          rowDy: showHouseMarks ? "-1.2em" : "-1.05em"
        });
        g.appendChild(plEl);
      }
      if (rashiNum != null) {
        appendChartRashiNumber(g, cx, cy + 3, rashiNum, cell);
      }
    } else if (cell.house === 4) {
      /** House 4 (middle left): a little above the diamond midline so labels stay inside the taper. */
      const labelX = cx + 1;
      if (showHouseMarks) {
        const planetY = housePlanets.length > 1 ? cy - 3.4 : cy - 1.2;
        const signY = planetY - 4.4;
        if (rashiNum != null) {
          appendChartRashiNumber(g, labelX, signY, rashiNum, cell);
        }
        if (housePlanets.length) {
          const plEl = createPlanetTextEl(labelX, planetY, "middle", densePlanets);
          appendColoredPlanetsToText(plEl, housePlanets, labelX, {
            rowMode: true,
            perRow: 1,
            ...planetOpts
          });
          g.appendChild(plEl);
        }
      } else {
        const lineEl = createChartLineTextEl(labelX, cy - 2, "start");
        let hasLine = false;
        if (rashiNum != null) {
          const signTspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
          signTspan.setAttribute("x", String(labelX));
          signTspan.setAttribute("dy", "0");
          signTspan.setAttribute("class", "kundali-chart-label kundali-chart-label-rashi");
          signTspan.textContent = String(rashiNum);
          applyChartHouseLordColor(signTspan, cell);
          lineEl.appendChild(signTspan);
          hasLine = true;
        }
        if (housePlanets.length) {
          appendColoredPlanetsToText(lineEl, housePlanets, rashiNum != null ? null : labelX, {
            firstDy: "0",
            gap: " ",
            leadGap: rashiNum != null,
            ...planetOpts
          });
          hasLine = true;
        }
        if (hasLine) g.appendChild(lineEl);
      }
    } else if (cell.house === 10) {
      /** House 10 (middle right): a little above the diamond midline; pull left so LTR degrees stay inside. */
      const labelX = showHouseMarks ? cx - 6 : cx + 3;
      if (showHouseMarks) {
        const planetY = housePlanets.length > 1 ? cy - 3.4 : cy - 1.2;
        const signY = planetY - 4.4;
        if (rashiNum != null) {
          appendChartRashiNumber(g, labelX, signY, rashiNum, cell);
        }
        if (housePlanets.length) {
          const plEl = createPlanetTextEl(labelX, planetY, "middle", densePlanets);
          appendColoredPlanetsToText(plEl, housePlanets, labelX, {
            rowMode: true,
            perRow: 1,
            ...planetOpts
          });
          g.appendChild(plEl);
        }
      } else {
        const lineEl = createChartLineTextEl(labelX, cy - 2, "end");
        let hasLine = false;
        if (housePlanets.length) {
          appendColoredPlanetsToText(lineEl, housePlanets, null, { firstDy: "0", gap: " ", ...planetOpts });
          hasLine = true;
        }
        if (rashiNum != null) {
          const signTspan = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
          if (!housePlanets.length) {
            signTspan.setAttribute("x", String(labelX));
            signTspan.setAttribute("dy", "0");
          }
          signTspan.setAttribute("class", "kundali-chart-label kundali-chart-label-rashi");
          signTspan.textContent = (housePlanets.length ? " " : "") + String(rashiNum);
          applyChartHouseLordColor(signTspan, cell);
          lineEl.appendChild(signTspan);
          hasLine = true;
        }
        if (hasLine) g.appendChild(lineEl);
      }
    } else {
      const signYOffset = rowCount > 1 ? -4 : -2.5;
      const planetsStartY = rowCount > 1 ? cy + 1.5 : cy + 3;

      if (rashiNum != null) {
        appendChartRashiNumber(g, cx, cy + signYOffset, rashiNum, cell);
      }

      if (housePlanets.length) {
        const plEl = createPlanetTextEl(cx, planetsStartY, "middle", densePlanets);
        appendColoredPlanetsToText(plEl, housePlanets, cx, { rowMode: true, ...planetOpts });
        g.appendChild(plEl);
      }
    }

    labelsGroup.appendChild(g);
  }

  /* Un-stretch glyphs in the wide printed chart. An SVG transform stays on
     each label's own anchor. A CSS scale does not on Android, and it
     slides the planets off their houses. */
  if (manuscriptFit) {
    labelsGroup.querySelectorAll("text").forEach((el) => {
      const x = Number(el.getAttribute("x"));
      const y = Number(el.getAttribute("y"));
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      el.setAttribute(
        "transform",
        `translate(${x} ${y}) scale(0.58 1.29) translate(${-x} ${-y})`
      );
    });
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

function ensureMainChartPickerBound() {
  const select = document.getElementById("kundali-chart-select");
  if (!select || select.dataset.bound === "1") return;
  select.dataset.bound = "1";
  select.addEventListener("change", () => {
    renderMainKundaliChart(select.value);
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
  select.value = "birth";
  select.title = birth.textContent;
}

function chartSourceForMainSelection(payload, key) {
  if (!payload) return null;
  const normalized = String(key || "birth").trim().toUpperCase();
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
  renderHousePlanetsTiles(houseTilesEl, planetsRows, {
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
    renderKundaliYogasFromPayload(kundaliPayload);
    renderKundaliDoshasFromPayload(kundaliPayload);
    renderCurrentDashaTilesFromPayload(kundaliPayload);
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

function dashaPlanetTableRow(payload, planetKey) {
  const key = normalizeText(planetKey);
  if (!key) return null;
  return (
    (payload?.planets_table || []).find((row) => normalizeText(row?.planet) === key) ||
    null
  );
}

/**
 * Same tint kind as Mahadasha on Age (``cell_styles.dasha_age``).
 * Untinted / black → cream (no green/red).
 */
function dashaPlanetColorKind(payload, planetKey) {
  const row = dashaPlanetTableRow(payload, planetKey);
  if (!row) return "";
  const kind = String(
    row.cell_styles?.dasha_age || row.cell_styles?.strength || ""
  )
    .trim()
    .toLowerCase();
  if (!kind || kind === "neutral" || kind === "black") return "";
  return kind;
}

function dashaTreeLevels() {
  return [
    { label: "Mahadasha", formatRange: formatDashaYearRange },
    { label: "Antardasha", formatRange: formatDashaMonthYearRange },
    { label: "Pratyantardasha", formatRange: formatDashaDayMonthYearRange },
    { label: "Sookshmadasha", formatRange: formatDashaSookshmaRange },
    { label: "Prana", formatRange: formatDashaDayTimeRange }
  ];
}

const DASHA_AGE_LINE_MAX = 120;
const DASHA_MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dashaChildPeriods(levelIndex, parentPeriod, ctx) {
  if (levelIndex <= 0) return listMahadashaPeriods(ctx.planets);
  if (!parentPeriod) return [];
  return listSubPeriods({
    startLord: parentPeriod.planet,
    parentFromYears: parentPeriod.fromYears,
    parentDurationYears: parentPeriod.toYears - parentPeriod.fromYears,
    durations: ctx.durations,
    sequence: ctx.sequence
  });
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

function dashaAgeLifePercent(ageYears) {
  return `${Math.min(100, Math.max(0, (clampDashaAge(ageYears) / DASHA_AGE_LINE_MAX) * 100))}%`;
}

function dashaYearMonthFromAge(ageYears) {
  const clamped = clampDashaAge(ageYears);
  let year = Math.floor(clamped + 1e-9);
  let month = Math.round((clamped - year) * 12);
  if (month >= 12) {
    year += 1;
    month = 0;
  }
  if (year > DASHA_AGE_LINE_MAX) {
    year = DASHA_AGE_LINE_MAX;
    month = 0;
  }
  return { year, month };
}

function dashaAgeFromYearMonth(year, month) {
  return clampDashaAge(year + month / 12);
}

function calendarYearFromBirthAge(birthDate, ageYears) {
  const date = dateFromBirthAgeYears(birthDate, ageYears);
  if (!date || Number.isNaN(date.getTime())) return null;
  return date.getFullYear();
}

function mahadashaContainingAge(mahadashas, ageYears) {
  const age = clampDashaAge(ageYears);
  return mahadashas.find((period) => age >= period.fromYears && age < period.toYears) || null;
}

function createDashaAgeLine(mahadashas, payload, liveAge, onPickAge) {
  let selectedAge = clampDashaAge(liveAge);
  const liveParts = dashaYearMonthFromAge(liveAge);
  const birthDate = parseBirthDateFromKundaliPayload(payload);

  const wrap = document.createElement("div");
  wrap.className = "dasha-age";

  const line = document.createElement("div");
  line.className = "dasha-age__line";
  const yearLabel = document.createElement("span");
  yearLabel.className = "dasha-age__row-label";
  bindUiText(yearLabel, "dasha.planet");
  const track = document.createElement("div");
  track.className = "dasha-age__track";
  track.setAttribute("role", "slider");
  const birthYear = calendarYearFromBirthAge(birthDate, 0);
  const endYear = calendarYearFromBirthAge(birthDate, DASHA_AGE_LINE_MAX);
  track.setAttribute(
    "aria-label",
    birthYear && endYear
      ? uiTextFmt("dasha.line", { from: birthYear, to: endYear })
      : uiText("dasha.lineAge")
  );
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", String(DASHA_AGE_LINE_MAX));
  track.tabIndex = 0;

  const fill = document.createElement("div");
  fill.className = "dasha-age__fill";
  const lastIndex = mahadashas.length - 1;
  mahadashas.forEach((period, index) => {
    const left = Math.max(0, (period.fromYears / DASHA_AGE_LINE_MAX) * 100);
    const rawWidth = ((period.toYears - period.fromYears) / DASHA_AGE_LINE_MAX) * 100;
    const width = index === lastIndex ? Math.max(0, 100 - left) : rawWidth;
    if (width <= 0) return;
    const kind = dashaPlanetColorKind(payload, period.planet);
    const seg = document.createElement("span");
    seg.className = kind ? `dasha-age__seg dasha-age__seg--${kind}` : "dasha-age__seg";
    if (index === lastIndex) seg.classList.add("dasha-age__seg--last");
    seg.style.left = `${left}%`;
    if (index === lastIndex) {
      seg.style.right = "0";
      seg.style.width = "auto";
    } else {
      seg.style.width = `${Math.min(100 - left, width)}%`;
    }
    seg.title = chartText(`${toTitleCaseWords(period.planet)} mahadasha`);
    applyPlanetStatusCellColorIntensity(seg);
    const label = document.createElement("em");
    label.textContent = chartText(toTitleCaseWords(period.planet));
    seg.appendChild(label);
    fill.appendChild(seg);
  });
  track.appendChild(fill);

  const needle = document.createElement("span");
  needle.className = "dasha-age__needle";
  needle.setAttribute("aria-hidden", "true");
  const you = document.createElement("span");
  you.className = "dasha-age__you";
  you.style.left = dashaAgeLifePercent(liveAge);
  bindUiText(you, "dasha.yourAge", "title");
  track.append(needle, you);
  line.append(yearLabel, track);
  wrap.appendChild(line);

  const calYearsRow = document.createElement("div");
  calYearsRow.className = "dasha-age__years-row";
  const calYearLabel = document.createElement("span");
  calYearLabel.className = "dasha-age__years-label";
  bindUiText(calYearLabel, "dasha.year");
  const calYears = document.createElement("div");
  calYears.className = "dasha-age__years";
  calYearsRow.append(calYearLabel, calYears);
  wrap.appendChild(calYearsRow);

  const calYearButtons = [];
  for (let year = 0; year <= DASHA_AGE_LINE_MAX; year += 1) {
    const period = mahadashaContainingAge(mahadashas, year + 0.05);
    const kind = period ? dashaPlanetColorKind(payload, period.planet) : "";
    const calYear = calendarYearFromBirthAge(birthDate, year);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = kind ? `dasha-year dasha-year--cal dasha-year--${kind}` : "dasha-year dasha-year--cal";
    btn.textContent = calYear == null ? String(year) : String(calYear);
    btn.dataset.year = String(year);
    btn.title = calYear == null ? `Age ${year}` : `${calYear} · age ${year}`;
    if (kind) applyPlanetStatusCellColorIntensity(btn);
    if (year === liveParts.year) btn.classList.add("is-live");
    btn.addEventListener("click", () => {
      const { month } = dashaYearMonthFromAge(selectedAge);
      pick(dashaAgeFromYearMonth(year, month));
    });
    calYears.appendChild(btn);
    calYearButtons.push(btn);
  }

  const yearsRow = document.createElement("div");
  yearsRow.className = "dasha-age__years-row";
  const ageLabel = document.createElement("span");
  ageLabel.className = "dasha-age__years-label";
  bindUiText(ageLabel, "dasha.age");
  const years = document.createElement("div");
  years.className = "dasha-age__years";
  yearsRow.append(ageLabel, years);
  wrap.appendChild(yearsRow);

  const yearButtons = [];
  for (let year = 0; year <= DASHA_AGE_LINE_MAX; year += 1) {
    const period = mahadashaContainingAge(mahadashas, year + 0.05);
    const kind = period ? dashaPlanetColorKind(payload, period.planet) : "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = kind ? `dasha-year dasha-year--${kind}` : "dasha-year";
    btn.textContent = String(year);
    btn.dataset.year = String(year);
    if (kind) applyPlanetStatusCellColorIntensity(btn);
    if (year === liveParts.year) btn.classList.add("is-live");
    btn.addEventListener("click", () => {
      const { month } = dashaYearMonthFromAge(selectedAge);
      pick(dashaAgeFromYearMonth(year, month));
    });
    years.appendChild(btn);
    yearButtons.push(btn);
  }

  const months = document.createElement("div");
  months.className = "dasha-age__months";
  const monthsLabel = document.createElement("span");
  monthsLabel.className = "dasha-age__row-label";
  bindUiText(monthsLabel, "dasha.months");
  months.appendChild(monthsLabel);
  const monthButtons = DASHA_MONTH_LABELS.map((_, monthIndex) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dasha-month";
    bindUiText(btn, `month.dasha.${monthIndex}`);
    btn.addEventListener("click", () => {
      const asOf = dateFromBirthAgeYears(birthDate, selectedAge);
      const calYear = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getFullYear() : new Date().getFullYear();
      const day = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getDate() : 1;
      const last = new Date(calYear, monthIndex + 1, 0).getDate();
      const atDate = new Date(calYear, monthIndex, Math.min(day, last));
      if (birthDate && !Number.isNaN(birthDate.getTime())) {
        atDate.setHours(
          birthDate.getHours(),
          birthDate.getMinutes(),
          birthDate.getSeconds(),
          birthDate.getMilliseconds()
        );
      }
      pick(clampDashaAge(ageYearsBetween(birthDate, atDate) || 0));
    });
    months.appendChild(btn);
    return btn;
  });
  const nowBtn = document.createElement("button");
  nowBtn.type = "button";
  nowBtn.className = "dasha-age__tool";
  bindUiText(nowBtn, "dasha.now");
  bindUiText(nowBtn, "dasha.jumpNow", "title");
  months.appendChild(nowBtn);
  wrap.appendChild(months);

  const days = document.createElement("div");
  days.className = "dasha-age__days";
  const dateLabel = document.createElement("span");
  dateLabel.className = "dasha-age__row-label";
  bindUiText(dateLabel, "dasha.date");
  days.appendChild(dateLabel);
  const dayButtons = [];
  for (let day = 1; day <= 31; day += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dasha-day";
    btn.textContent = String(day);
    btn.addEventListener("click", () => {
      const asOf = dateFromBirthAgeYears(birthDate, selectedAge);
      const calYear = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getFullYear() : new Date().getFullYear();
      const calMonth = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getMonth() : 0;
      const last = new Date(calYear, calMonth + 1, 0).getDate();
      if (day > last) return;
      const atDate = new Date(calYear, calMonth, day);
      if (birthDate && !Number.isNaN(birthDate.getTime())) {
        atDate.setHours(
          birthDate.getHours(),
          birthDate.getMinutes(),
          birthDate.getSeconds(),
          birthDate.getMilliseconds()
        );
      }
      pick(clampDashaAge(ageYearsBetween(birthDate, atDate) || 0));
    });
    days.appendChild(btn);
    dayButtons.push(btn);
  }
  wrap.appendChild(days);

  function syncUi() {
    const { year } = dashaYearMonthFromAge(selectedAge);
    needle.style.left = dashaAgeLifePercent(selectedAge);
    track.setAttribute("aria-valuenow", String(year));
    nowBtn.disabled = Math.abs(selectedAge - liveAge) < 1 / 24;
    yearButtons.forEach((btn, index) => {
      btn.classList.toggle("is-on", index === year);
    });
    calYearButtons.forEach((btn, index) => {
      btn.classList.toggle("is-on", index === year);
    });
    const asOf = dateFromBirthAgeYears(birthDate, selectedAge);
    const calMonth = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getMonth() : 0;
    const calDay = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getDate() : 1;
    const calYear = asOf && !Number.isNaN(asOf.getTime()) ? asOf.getFullYear() : new Date().getFullYear();
    const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
    monthButtons.forEach((btn, index) => {
      btn.classList.toggle("is-on", index === calMonth);
    });
    dayButtons.forEach((btn, index) => {
      const day = index + 1;
      btn.hidden = day > lastDay;
      btn.disabled = day > lastDay;
      btn.classList.toggle("is-on", day === calDay && day <= lastDay);
    });
    pendingYearCenter = true;
    centerSelectedYear();
  }

  let pendingYearCenter = true;
  function centerSelectedYear() {
    const { year } = dashaYearMonthFromAge(selectedAge);
    const activeYear = yearButtons[year];
    if (activeYear && years.clientWidth) {
      pendingYearCenter = false;
      const left = activeYear.offsetLeft - years.clientWidth / 2 + activeYear.offsetWidth / 2;
      years.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
    const activeCal = calYearButtons[year];
    if (activeCal && calYears.clientWidth) {
      const left = activeCal.offsetLeft - calYears.clientWidth / 2 + activeCal.offsetWidth / 2;
      calYears.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
  }

  if (typeof ResizeObserver === "function") {
    const recenter = () => {
      if (pendingYearCenter) centerSelectedYear();
    };
    new ResizeObserver(recenter).observe(years);
    new ResizeObserver(recenter).observe(calYears);
  }

  function pick(ageYears) {
    selectedAge = clampDashaAge(ageYears);
    syncUi();
    onPickAge(selectedAge);
  }

  function setNeedle(ageYears) {
    selectedAge = clampDashaAge(ageYears);
    syncUi();
  }

  track.addEventListener("click", (event) => {
    const rect = track.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const x = (event.clientX - rect.left) / rect.width;
    pick(clampDashaAge(x * DASHA_AGE_LINE_MAX));
  });
  track.addEventListener("keydown", (event) => {
    const { year, month } = dashaYearMonthFromAge(selectedAge);
    let nextYearValue = year;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") nextYearValue = year + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextYearValue = year - 1;
    else if (event.key === "Home") nextYearValue = 0;
    else if (event.key === "End") nextYearValue = DASHA_AGE_LINE_MAX;
    else return;
    event.preventDefault();
    pick(dashaAgeFromYearMonth(nextYearValue, month));
  });

  nowBtn.addEventListener("click", () => pick(liveAge));

  syncUi();
  return { wrap, pick, setNeedle };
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

function renderDashaLordHouseTiles(container, planetName, payload) {
  if (!container) return;
  container.replaceChildren();
  const planetsTable = payload?.planets_table || [];
  const houseNums = housesGovernedByPlanet(planetsTable, planetName);
  if (!houseNums.length) return;

  const byHouse = groupPlanetsTableRowsByHouse(planetsTable);

  houseNums.forEach((houseNum) => {
    const houseRows = byHouse[houseNum] || [];
    const sampleRow = houseRows[0];
    if (!sampleRow) return;
    const { number: num, for: forRaw } = houseFromTableRow(sampleRow);
    const forText = formatHouseForList(forRaw);
    const houseLabel = num != null && num !== "" ? String(num) : String(houseNum);

    const representativeRow = pickHouseTileRepresentativeRow(houseRows);
    const tileStrength = formatHouseTileStrengthPercent(houseRows, planetsTable);
    const tile = document.createElement("div");
    tile.className = "house-planets-tile-btn";
    tile.title = [houseLabel, forText, tileStrength].filter(Boolean).join(" · ");
    applyHousePlanetsTileStyle(tile, representativeRow, planetsTable);
    tile.classList.add("dasha-path__house-tile");
    tile.style.removeProperty("--planet-strength");

    const numEl = document.createElement("span");
    numEl.className = "house-planets-tile-btn__num";
    numEl.textContent = houseLabel;
    tile.appendChild(numEl);

    if (forText) {
      const forEl = document.createElement("span");
      forEl.className = "house-planets-tile-btn__for";
      forEl.textContent = forText;
      tile.appendChild(forEl);
    }

    if (tileStrength && tileStrength !== "—") {
      const pctEl = document.createElement("span");
      pctEl.className = "house-planets-tile-btn__pct";
      pctEl.textContent = tileStrength;
      tile.appendChild(pctEl);
    }

    container.appendChild(tile);
  });
}

function positionDashaHouseTiles(row, housesHost) {
  const stack = row?.closest?.(".dasha-life__stack");
  if (!stack || !housesHost || housesHost.hidden) return;
  if (housesHost.parentElement !== stack) stack.appendChild(housesHost);
  const outer = stack.querySelector(":scope > .dasha-path") || stack;
  const stackRect = stack.getBoundingClientRect();
  const outerRect = outer.getBoundingClientRect();
  const rowRect = row.getBoundingClientRect();
  if (!(outerRect.width > 0) || !(rowRect.width > 0)) return;
  housesHost.style.position = "absolute";
  housesHost.style.left = `${Math.round(outerRect.right - stackRect.left + 16)}px`;
  housesHost.style.top = `${Math.round(rowRect.top - stackRect.top)}px`;
  housesHost.style.marginLeft = "0";
  housesHost.style.transform = "none";
  housesHost.style.zIndex = "8";
}

function closeOtherDashaPathTiles(keepRow) {
  const root = keepRow?.closest?.(".dasha-life") || keepRow?.closest?.(".dasha-life__stack");
  if (!root) return;
  const keepKey = keepRow?.dataset?.dashaPath || "";
  root.querySelectorAll(".dasha-path").forEach((other) => {
    if (other === keepRow) return;
    other.classList.remove("is-expanded");
    const sibs = other.querySelector(":scope > .dasha-path__main > .dasha-path__sibs");
    const otherBtn = other.querySelector(":scope > .dasha-path__main > .dasha-path__btn");
    if (sibs) sibs.hidden = true;
    if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
  });
  root.querySelectorAll(".dasha-path__houses").forEach((houses) => {
    if (keepKey && houses.dataset.dashaHousesFor === keepKey) return;
    houses.hidden = true;
  });
}

function createDashaPathRow(levelIndex, period, payload, ctx) {
  const levels = dashaTreeLevels();
  const level = levels[levelIndex];
  const kind = dashaPlanetColorKind(payload, period.planet);
  const name = toTitleCaseWords(period.planet);
  const fromDate = dateFromBirthAgeYears(ctx.birthDate, period.fromYears);
  const toDate = dateFromBirthAgeYears(ctx.birthDate, period.toYears);
  const range = level.formatRange(fromDate, toDate);
  const hasChildren = levelIndex < levels.length - 1;

  const row = document.createElement("div");
  row.className = "dasha-path";
  row.dataset.dashaPath = `${levelIndex}-${period.planet}-${period.fromYears}`;
  if (kind) row.classList.add(`dasha-path--${kind}`);
  applyPlanetStatusCellColorIntensity(row);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dasha-path__btn";
  btn.setAttribute("aria-expanded", "false");

  const levelEl = document.createElement("span");
  levelEl.className = "dasha-path__level";
  levelEl.textContent = dashaLevelText(level.label);

  const planetEl = document.createElement("strong");
  planetEl.className = "dasha-path__planet";
  planetEl.textContent = futureTimingPlanetHi(period.planet) || name || "—";

  btn.append(levelEl, planetEl);
  if (range) {
    const rangeEl = document.createElement("span");
    rangeEl.className = "dasha-path__range";
    rangeEl.textContent = range;
    btn.appendChild(rangeEl);
  }

  const housesHost = document.createElement("div");
  housesHost.className = "dasha-path__houses";
  housesHost.dataset.dashaHousesFor = row.dataset.dashaPath;
  housesHost.hidden = true;

  const main = document.createElement("div");
  main.className = "dasha-path__main";
  main.appendChild(btn);

  let sibs = null;
  if (hasChildren) {
    sibs = document.createElement("div");
    sibs.className = "dasha-path__sibs";
    sibs.hidden = true;
    main.appendChild(sibs);
  }
  const nest = document.createElement("div");
  nest.className = "dasha-path__nest";
  main.appendChild(nest);
  row.append(housesHost, main);

  let housesFilled = false;
  let sibsFilled = false;

  btn.addEventListener("click", () => {
    const open = housesHost.hidden;
    if (open) closeOtherDashaPathTiles(row);
    housesHost.hidden = !open;
    if (sibs) sibs.hidden = !open;
    row.classList.toggle("is-expanded", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && !housesFilled) {
      renderDashaLordHouseTiles(housesHost, period.planet, payload);
      housesFilled = true;
    }
    if (open && hasChildren && sibs && !sibsFilled) {
      dashaChildPeriods(levelIndex + 1, period, ctx).forEach((child) => {
        const sibKind = dashaPlanetColorKind(payload, child.planet);
        const sib = document.createElement("button");
        sib.type = "button";
        sib.className = sibKind ? `dasha-sib dasha-sib--${sibKind}` : "dasha-sib";
        applyPlanetStatusCellColorIntensity(sib);
        const childLevel = levels[levelIndex + 1];
        const childFrom = dateFromBirthAgeYears(ctx.birthDate, child.fromYears);
        const childTo = dateFromBirthAgeYears(ctx.birthDate, child.toYears);
        const childRange = childLevel ? childLevel.formatRange(childFrom, childTo) : "";
        sib.textContent = childRange
          ? `${toTitleCaseWords(child.planet)} · ${childRange}`
          : toTitleCaseWords(child.planet);
        const active = dashaPeriodIsCurrent(child, ctx.selectedAge);
        if (active) sib.classList.add("is-on");
        sib.addEventListener("click", (event) => {
          event.stopPropagation();
          ctx.onPickAge(child.fromYears + 1e-4);
        });
        sibs.appendChild(sib);
      });
      sibsFilled = true;
    }
    if (open) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => positionDashaHouseTiles(row, housesHost));
      });
    }
  });
  return row;
}

function renderDashaAgeStack(host, ageYears, payload, ctx) {
  host.replaceChildren();
  ctx.selectedAge = ageYears;
  const path = dashaPathAtAge(ageYears, ctx.planets);
  if (!path.length) {
    const empty = document.createElement("p");
    empty.className = "dasha-age__empty";
    bindUiText(empty, "dasha.empty");
    host.appendChild(empty);
    return;
  }
  let nestHost = host;
  path.forEach((row) => {
    const el = createDashaPathRow(row.levelIndex, row.period, payload, ctx);
    nestHost.appendChild(el);
    const nest = el.querySelector(":scope > .dasha-path__main > .dasha-path__nest");
    if (nest) nestHost = nest;
  });
}

function createDashaExplorer(payload, snapshot, onSelectAge) {
  const birthDate = parseBirthDateFromKundaliPayload(payload);
  const planets = Array.isArray(payload?.planets) ? payload.planets : [];
  const liveAge = Math.min(
    DASHA_AGE_LINE_MAX,
    Math.max(0, ageYearsBetween(birthDate, snapshot.asOfDate) || 0)
  );
  const mahadashas = listMahadashaPeriods(planets);
  const ctx = {
    birthDate,
    planets,
    durations: planetMahadashaYearsMap(planets),
    sequence: vimshottariSequence(),
    selectedAge: liveAge,
    onPickAge: () => {}
  };

  const root = document.createElement("div");
  root.className = "dasha-life";

  const stack = document.createElement("div");
  stack.className = "dasha-life__stack";

  let primed = false;
  function showAt(ageYears) {
    renderDashaAgeStack(stack, ageYears, payload, ctx);
    if (!primed) {
      primed = true;
      return;
    }
    if (typeof onSelectAge === "function") onSelectAge(ageYears);
  }

  ctx.onPickAge = showAt;
  const line = createDashaAgeLine(mahadashas, payload, liveAge, showAt);
  ctx.onPickAge = (ageYears) => line.pick(ageYears);
  root.append(line.wrap, stack);
  line.pick(liveAge);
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
  const questionEl = document.createElement("p");
  questionEl.className = "kundali-qa-popover__question";
  questionEl.id = `${KUNDALI_QA_POPOVER_ID}-question`;
  const answerEl = document.createElement("div");
  answerEl.className = "kundali-qa-popover__answer";
  answerEl.id = `${KUNDALI_QA_POPOVER_ID}-answer`;
  pop.append(questionEl, answerEl);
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
    top = Math.max(margin, triggerRect.top - popRect.height - margin);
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
}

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
  if (!transit || typeof transit !== "object") return;
  const chartSource = Array.isArray(transit.cells) && transit.cells.length
    ? transit
    : (transit.kundali_chart && typeof transit.kundali_chart === "object"
      ? transit.kundali_chart
      : transit);
  const hasCells = Array.isArray(chartSource.cells) && chartSource.cells.length;
  const hasPlanets = Array.isArray(chartSource.planets) && chartSource.planets.length;
  if (!hasCells && !hasPlanets) return;

  const wrap = document.createElement("div");
  wrap.className = "planet-transit-chart summary-chart-row__chart";
  const heading = document.createElement("h3");
  heading.className = "result-heading kundali-chart-heading";
  heading.textContent = localizeTransitHeading(
    String(transit.heading || transit.title || "Planet Transit").trim() || "Planet Transit"
  );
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
  const hasTransit = Boolean(
    payload?.planet_transit
    && typeof payload.planet_transit === "object"
    && (Array.isArray(payload.planet_transit.cells)
      || Array.isArray(payload.planet_transit.planets)
      || payload.planet_transit.kundali_chart)
  );
  if (!hasDasha && !hasTransit) {
    if (section) section.hidden = true;
    return;
  }

  if (section) section.hidden = false;
  ensureKundaliQaUi().catch(() => {});

  const transitMount = document.createElement("div");
  transitMount.className = "planet-transit-mount";
  const onSelectAge = hasTransit ? bindPlanetTransitToDashaAge(payload, transitMount) : null;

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

/**
 * Render yoga/dosha tiles from a kundali match block
 * (same click-to-expand pattern as Remedy navatara).
 */
function canViewLockedPremiumContent() {
  if (typeof SaptarishiAuth === "undefined") return false;
  if (typeof SaptarishiAuth.hasAdvancePlan === "function" && SaptarishiAuth.hasAdvancePlan()) {
    return true;
  }
  if (typeof SaptarishiAuth.hasUnlimitedPremium === "function" && SaptarishiAuth.hasUnlimitedPremium()) {
    return true;
  }
  const name = birthName ? String(birthName.value || "").trim() : "";
  if (typeof SaptarishiAuth.canViewBirthRemedies === "function") {
    return Boolean(SaptarishiAuth.canViewBirthRemedies(name));
  }
  const usage = SaptarishiAuth.getUsage ? SaptarishiAuth.getUsage() : null;
  if (usage && usage.remedy_unlocked === true) return true;
  if (typeof SaptarishiAuth.isBirthPaid === "function" && name) {
    return Boolean(SaptarishiAuth.isBirthPaid(name, usage));
  }
  return false;
}

function openUnlockWalletFromBlur() {
  const charge =
    (typeof SAPTARISHI_CONSTANTS !== "undefined" &&
      (SAPTARISHI_CONSTANTS.BIRTH_CHARGE_INR || SAPTARISHI_CONSTANTS.QUERY_CHARGE_INR)) ||
    51;
  const message = `Add money to your wallet to unlock remedy (₹${charge} per birth).`;
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.openUnlockFromBlur) {
    SaptarishiAuth.openUnlockFromBlur({ message });
    return;
  }
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.getToken && !SaptarishiAuth.getToken()) {
    if (SaptarishiAuth.ensureAuth) {
      SaptarishiAuth.ensureAuth({
        tab: "login",
        required: true,
        message: "Sign in to continue."
      });
    }
    return;
  }
  if (typeof SaptarishiAuth !== "undefined" && SaptarishiAuth.openWalletFlow) {
    SaptarishiAuth.openWalletFlow({
      required: true,
      addMoney: true,
      message
    });
    return;
  }
  if (globalThis.SaptarishiWalletModal && SaptarishiWalletModal.open) {
    SaptarishiWalletModal.open();
  }
}

function blurLockedTextElement(el) {
  if (!el) return;
  const value = String(el.textContent || "").trim();
  if (!value || value === "—") return;
  el.textContent = "";
  const span = document.createElement("span");
  span.className = "remedy-text--blurred";
  span.textContent = value;
  span.setAttribute("title", "Add money to unlock");
  span.setAttribute("aria-label", "Blurred text. Add money to wallet to unlock.");
  span.setAttribute("role", "button");
  span.setAttribute("tabindex", "0");
  el.appendChild(span);
  el.classList.add("remedy-text-cell--locked");
  if (span.dataset.remedyUnlockBound === "1") return;
  span.dataset.remedyUnlockBound = "1";
  const open = (event) => {
    event.preventDefault();
    event.stopPropagation();
    openUnlockWalletFromBlur();
  };
  span.addEventListener("click", open);
  span.addEventListener("keydown", (event) => {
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

function applyAdverseHouseTileContentLock(btn, panel) {
  if (canViewLockedPremiumContent()) return;
  if (!btn && !panel) return;
  if (btn) {
    btn.classList.add("house-planets-tile-btn--content-locked");
    btn
      .querySelectorAll(".house-planets-tile-btn__for, .house-planets-tile-btn__pct")
      .forEach((el) => blurLockedTextElement(el));
  }
  if (!panel) return;
  panel.classList.add("house-planets-tile-panel--locked");
  panel
    .querySelectorAll(
      ".house-planets-sheet__for, .house-planets-sheet__planets, .house-planets-sheet__pct, .house-planets-sheet__split, .house-planets-sheet__desc, .house-planets-sheet__table tbody td"
    )
    .forEach((el) => blurLockedTextElement(el));
}

function blurMatchTileButtonLabel(btn) {
  if (!btn) return;
  const nameEl = btn.querySelector(".kundali-yog-btn__name");
  if (nameEl) {
    blurLockedTextElement(nameEl);
    return;
  }
  const label = String(btn.textContent || "").trim();
  if (!label) return;
  btn.textContent = "";
  const hold = document.createElement("span");
  hold.className = "remedy-navatara-btn__label";
  hold.textContent = label;
  btn.appendChild(hold);
  blurLockedTextElement(hold);
}

function renderKundaliMatchTilesFromPayload(payload, options) {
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
    blurPanelText,
    blurAdverseTiles,
    showRemedyHint,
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
  listEl.innerHTML = "";
  listEl.classList.remove("kundali-open-list", "tiles-all-expanded");
  const tileToggle = {
    buttonSelector: ".remedy-navatara-btn",
    activeClass: "remedy-navatara-btn--active"
  };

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

  const contentLocked = !canViewLockedPremiumContent();
  const lockAllPanels = Boolean(blurPanelText) && contentLocked;

  for (const item of items) {
    const itemIsBad =
      typeof isBadItem === "function"
        ? Boolean(isBadItem(item))
        : Boolean(buttonClassName && /dosh/i.test(buttonClassName));
    const wrap = document.createElement("div");
    wrap.className = "remedy-navatara-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "remedy-navatara-btn";
    if (itemIsBad || (buttonClassName && /dosh/i.test(buttonClassName))) {
      btn.classList.add("remedy-navatara-btn--dosh");
    }
    btn.dataset.matchKey = String(item.key || "");
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-expanded", "false");
    const nameText = String(item.name || item.key || ariaItemKind || headingLabel);
    const nameEl = document.createElement("span");
    nameEl.className = "kundali-yog-btn__name";
    const named = options.fullHindiPanel && window.SaptarishiI18n && window.SaptarishiI18n.doshName
      ? window.SaptarishiI18n.doshName(nameText)
      : nameText;
    nameEl.textContent = named !== nameText ? named : chartText(nameText);
    const isTopList =
      itemsKey === "yogas" &&
      String(item.is_under_top_list || "").trim().toLowerCase() === "yes";
    if (isTopList) {
      const nameRow = document.createElement("span");
      nameRow.className = "kundali-yog-btn__name-row";
      nameRow.appendChild(nameEl);
      const starEl = document.createElement("span");
      starEl.className = "kundali-yog-btn__star";
      starEl.textContent = "★";
      starEl.setAttribute("aria-hidden", "true");
      nameRow.appendChild(starEl);
      btn.appendChild(nameRow);
      btn.title = summaryLangHi()
        ? `${nameEl.textContent} — शीर्ष 15 योगों में`
        : `${nameText} — top 15 yoga`;
    } else {
      btn.appendChild(nameEl);
      btn.title = nameEl.textContent;
    }
    if (
      showYogaStrength &&
      typeof item.strength_percent === "number" &&
      Number.isFinite(item.strength_percent)
    ) {
      const pctEl = document.createElement("span");
      pctEl.className = "kundali-yog-btn__pct";
      pctEl.textContent = `${item.strength_percent}%`;
      btn.appendChild(pctEl);
    }

    const panel = document.createElement("div");
    panel.className = "remedy-navatara-panel kundali-yog-panel";
    panel.hidden = true;

    const descParts = [];
    if (Array.isArray(item.desc_parts) && item.desc_parts.length) {
      item.desc_parts.forEach((part) => {
        const text = String(part || "").trim();
        if (text) descParts.push(text);
      });
    } else if (item.desc || item.summary) {
      descParts.push(String(item.desc || item.summary));
    }
    const panelLine = options.fullHindiPanel ? doshPanelText : chartText;
    descParts.forEach((text) => {
      const desc = document.createElement("p");
      desc.className = "kundali-yog-panel__summary";
      desc.textContent = panelLine(text);
      panel.appendChild(desc);
    });

    if (item.rule) {
      const rule = document.createElement("p");
      rule.className = "kundali-yog-panel__summary";
      rule.textContent = options.fullHindiPanel ? doshPanelText(String(item.rule)) : String(item.rule);
      panel.appendChild(rule);
    }

    if (item.chart) {
      const chart = document.createElement("p");
      chart.className = "kundali-yog-panel__meta";
      chart.textContent = options.fullHindiPanel ? doshPanelText(String(item.chart)) : String(item.chart);
      panel.appendChild(chart);
    }

    if (showYogaStrength && item.strength_text) {
      const strength = document.createElement("p");
      strength.className = "kundali-yog-panel__meta kundali-yog-panel__strength";
      strength.textContent = options.fullHindiPanel
        ? doshPanelText(String(item.strength_text))
        : chartText(String(item.strength_text));
      panel.appendChild(strength);
    }

    if (item.detail) {
      const detail = document.createElement("p");
      detail.className = "kundali-yog-panel__detail";
      detail.textContent = options.fullHindiPanel
        ? doshPanelText(String(item.detail))
        : chartText(String(item.detail));
      panel.appendChild(detail);
    }

    if (!panel.childNodes.length) {
      const empty = document.createElement("p");
      empty.className = "kundali-yog-panel__detail";
      if (options.emptyDetailKey) bindUiText(empty, options.emptyDetailKey);
      else empty.textContent = emptyDetail || `No extra detail for this ${ariaItemKind || "item"}.`;
      panel.appendChild(empty);
    }

    const lockAdverse =
      Boolean(blurAdverseTiles) && contentLocked && itemIsBad;
    if (lockAllPanels || lockAdverse) {
      panel.classList.add("kundali-yog-panel--locked");
      panel.querySelectorAll("p").forEach((el) => blurLockedTextElement(el));
    }
    if (lockAdverse || (lockAllPanels && itemIsBad)) {
      blurMatchTileButtonLabel(btn);
    }

    if (showRemedyHint) {
      appendAdverseSheetRemedyHint(panel, {
        kind: "dosh",
        label: String(item.name || item.key || ariaItemKind || headingLabel).trim(),
        dosh: String(item.key || item.name || "").trim()
      });
    }

    wrap.append(btn, panel);
    listEl.appendChild(wrap);
  }

  bindExclusiveTilePanels(listEl, tileToggle);
  mountTilesExpandAll(headingEl, listEl, tileToggle);
}

/** Render yoga tiles from ``kundali_yog``. */
function renderKundaliYogasFromPayload(payload) {
  renderKundaliMatchTilesFromPayload(payload, {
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
    blurAdverseTiles: true,
    showYogaStrength: true,
    fullHindiPanel: true
  });
}

/** Running Vimshottari tiles from ``current_dasha.tiles`` (after Doshas). */
function renderCurrentDashaTilesFromPayload(payload) {
  const section = document.getElementById("kundali-dasha-section");
  const headingEl = document.getElementById("kundali-dasha-heading");
  const listEl = document.getElementById("kundali-dasha-list");
  const nextHeadingEl = document.getElementById("kundali-next-dasha-heading");
  const nextListEl = document.getElementById("kundali-next-dasha-list");
  if (!section || !listEl) return;

  const tiles = (Array.isArray(payload?.current_dasha?.tiles) ? payload.current_dasha.tiles : [])
    .filter((item) => item && String(item.name || item.planet_key || "").trim());
  listEl.innerHTML = "";
  listEl.classList.remove("kundali-open-list", "tiles-all-expanded");
  if (nextListEl) {
    nextListEl.innerHTML = "";
    nextListEl.classList.remove("kundali-open-list", "tiles-all-expanded");
  }

  if (!tiles.length) {
    section.hidden = true;
    if (headingEl) bindUiText(headingEl, "kundali.dasha");
    setSectionHeadingHidden(nextHeadingEl, true);
    if (nextListEl) nextListEl.hidden = true;
    return;
  }

  section.hidden = false;
  if (headingEl) bindUiText(headingEl, "kundali.dasha");
  const hasNext = tiles.some((item) => String(item.key || "").trim().toLowerCase() === "next");
  if (nextHeadingEl) {
    setSectionHeadingHidden(nextHeadingEl, !hasNext);
    if (hasNext) bindUiText(nextHeadingEl, "kundali.nextDasha");
  }
  if (nextListEl) nextListEl.hidden = !hasNext;

  for (const item of tiles) {
    const tone = String(item.tone || "").trim().toLowerCase();
    const wrap = document.createElement("div");
    wrap.className = "remedy-navatara-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "remedy-navatara-btn kundali-dasha-btn";
    if (tone === "bad") btn.classList.add("remedy-navatara-btn--dosh");
    else if (tone === "mixed") btn.classList.add("remedy-navatara-btn--mixed");
    btn.dataset.dashaKey = String(item.key || "");
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-expanded", "false");

    const nameEl = document.createElement("span");
    nameEl.className = "kundali-yog-btn__name";
    nameEl.textContent = chartText(String(item.name || item.planet_key || "Dasha"));
    btn.appendChild(nameEl);
    btn.title = nameEl.textContent;
    const levelText = String(item.level || "").trim();
    if (levelText) {
      const levelEl = document.createElement("span");
      levelEl.className = "kundali-dasha-btn__level";
      levelEl.textContent = dashaLevelText(levelText);
      btn.appendChild(levelEl);
    }

    if (typeof item.strength_percent === "number" && Number.isFinite(item.strength_percent)) {
      const pctEl = document.createElement("span");
      pctEl.className = "kundali-yog-btn__pct";
      pctEl.textContent = `${item.strength_percent}%`;
      btn.appendChild(pctEl);
    }

    const panel = document.createElement("div");
    panel.className = "remedy-navatara-panel kundali-yog-panel";
    panel.hidden = true;

    const rangeText = String(item.range || "").trim();
    if (rangeText) {
      const range = document.createElement("p");
      range.className = "kundali-yog-panel__meta";
      range.textContent = chartText(rangeText);
      panel.appendChild(range);
    }

    const descParts = [];
    if (Array.isArray(item.desc_parts)) {
      item.desc_parts.forEach((part) => {
        const text = String(part || "").trim();
        if (text) descParts.push(text);
      });
    }
    descParts.forEach((text, index) => {
      const desc = document.createElement("p");
      desc.className = "kundali-yog-panel__detail";
      if (tone === "mixed" && index === 0) {
        desc.classList.add("kundali-dasha-panel__lead");
      }
      desc.textContent = chartText(text);
      panel.appendChild(desc);
    });
    if (!descParts.length) {
      const empty = document.createElement("p");
      empty.className = "kundali-yog-panel__detail";
      bindUiText(empty, "dasha.noResult");
      panel.appendChild(empty);
    }

    wrap.append(btn, panel);
    const isNext = String(item.key || "").trim().toLowerCase() === "next";
    const host = isNext && nextListEl ? nextListEl : listEl;
    host.appendChild(wrap);
  }

  const tileToggle = {
    buttonSelector: ".remedy-navatara-btn",
    activeClass: "remedy-navatara-btn--active"
  };
  bindExclusiveTilePanels(listEl, tileToggle);
  mountTilesExpandAll(headingEl, listEl, tileToggle);
  if (nextListEl) {
    bindExclusiveTilePanels(nextListEl, tileToggle);
    mountTilesExpandAll(nextHeadingEl, nextListEl, tileToggle);
  }
}

/** Render dosha tiles from ``kundali_dosh`` (same design as yogas; names in red). */
function renderKundaliDoshasFromPayload(payload) {
  renderKundaliMatchTilesFromPayload(payload, {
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
    blurPanelText: true,
    blurAdverseTiles: true,
    showRemedyHint: true,
    showYogaStrength: true,
    sortByStrength: false,
    fullHindiPanel: true
  });
}

function shouldSaveBirthDetails() {
  if (kundaliMode === "open") return false;
  return !saveBirth || saveBirth.checked;
}

/** Build query string for GET /api/kundali from form fields. */
function buildKundaliApiQueryParams(date, time, place, name, saveBirthDetails) {
  const params = {
    date,
    time,
    place,
    house_system: C.DEFAULT_HOUSE_SYSTEM,
    save: saveBirthDetails === false ? "0" : "1"
  };
  if (name) params.name = name;
  return new URLSearchParams(params);
}

/** Call Flask /api/kundali and return parsed JSON. */
async function fetchKundaliJsonFromApi(date, time, place, name, saveBirthDetails) {
  const params = buildKundaliApiQueryParams(date, time, place, name, saveBirthDetails);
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

function openActiveKundaliBirth() {
  if (skipActiveBirthOpen() || !form || !CU || !CU.applyActiveBirthToForm) return;
  if (!CU.applyActiveBirthToForm(form)) return;
  setKundaliMode("new");
  if (saveBirth) saveBirth.checked = false;
  form.dataset.activeReplay = "1";
  if (form.requestSubmit) form.requestSubmit();
  else form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}

/** Form submit: fetch kundali JSON and render all tables. */
async function handleBirthFormSubmit(event) {
  event.preventDefault();
  const replaying = form?.dataset.activeReplay === "1";
  if (form) delete form.dataset.activeReplay;
  const place = getBirthPlaceFromKundaliForm();
  const name = birthName ? String(birthName.value || "").trim() : "";
  const saveBirthDetails = replaying ? false : shouldSaveBirthDetails();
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
    await ensurePlanetDatabase();
    const kundaliPayload = await fetchKundaliJsonFromApi(
      birthDate.value,
      birthTime.value,
      place,
      name,
      saveBirthDetails
    );
    renderKundaliResponseIntoPage(kundaliPayload);
    noteActiveBirthFromForm();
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
            const kundaliPayload = await fetchKundaliJsonFromApi(
              birthDate.value,
              birthTime.value,
              place,
              name,
              saveBirthDetails
            );
            renderKundaliResponseIntoPage(kundaliPayload);
            noteActiveBirthFromForm();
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
          const kundaliPayload = await fetchKundaliJsonFromApi(
            birthDate.value,
            birthTime.value,
            place,
            name,
            saveBirthDetails
          );
          renderKundaliResponseIntoPage(kundaliPayload);
          noteActiveBirthFromForm();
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
    savedKundaliList.appendChild(row);
  });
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
  renderCurrentDashaTilesFromPayload,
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

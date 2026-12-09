// 全站共用的界面文字。各 tab 自己的文字放在各自目录的 messages.js 中。
import { defineMessages } from "./translate";

export default defineMessages("common", {
  "zh-Hant": {
    siteTitle: "曆藏",
    siteSubtitle: "中國古曆編製器",
    computing: "計算中……",
    cancel: "取消",
    calcError: "計算出錯：{message}",
    required: "請輸入{field}。",
    mustBeNumber: "{field}須爲數字。",
    mustBeInteger: "{field}須爲整數。",
    outOfRange: "{field}須在 {min} 至 {max} 之間。",
    mustBePositive: "{field}須爲正數。",
    mustBePositiveOrFraction: "{field}須爲正數（整數、小數或分數）。",
    mustBeNonNegative: "{field}不能爲負數。",
    mustBeNonNegativeInteger: "{field}須爲非負整數。",
    mustBePositiveInteger: "{field}須爲正整數。",
    digitsOnly: "{field}只填小數點後的數字，如 0.25 填 25。",
    listRequired: "請輸入{field}。",
    emptyItem: "{field}中有空項，請檢查分隔符。",
    itemNotNumber: "{field}中的每一項都須爲數字。",
    tooFewItems: "{field}至少要有 {count} 個數。",
    chooseCalendar: "請選擇曆法。",
    loadFailed: "此頁面載入失敗，可能是網絡問題或網站剛剛更新。",
    reload: "重新載入",
    loading: "載入中……",
    tabs: "功能",
    tabNewm: "朔閏表",
    tabEphemeris: "曆書",
    tabModern: "現代曆表",
    tabAstronomy: "天文",
    tabCongruence: "同餘",
    tabEquation: "招差",
    tabTime: "時間",
    tabGuqin: "琴律",
    badgeDecimal: "高精度：以 Decimal.js 計算，保留 64 位有效數字",
    badgeFraction: "精確分數：以 fraction.js 按分數計算，無捨入誤差"
  },
  en: {
    siteTitle: "LiCang",
    siteSubtitle: "Chinese Ancient Calendar Generator",
    computing: "Computing…",
    cancel: "Cancel",
    calcError: "Calculation error: {message}",
    required: "{field} is required.",
    mustBeNumber: "{field} must be a number.",
    mustBeInteger: "{field} must be an integer.",
    outOfRange: "{field} must be between {min} and {max}.",
    mustBePositive: "{field} must be a positive number.",
    mustBePositiveOrFraction:
      "{field} must be a positive number (integer, decimal or fraction).",
    mustBeNonNegative: "{field} must not be negative.",
    mustBeNonNegativeInteger: "{field} must be a non-negative integer.",
    mustBePositiveInteger: "{field} must be a positive integer.",
    digitsOnly:
      "{field}: enter only the digits after the decimal point, e.g. 25 for 0.25.",
    listRequired: "Enter at least one number in {field}.",
    emptyItem: "There is an empty item in {field}; check the separators.",
    itemNotNumber: "Every item in {field} must be a number.",
    tooFewItems: {
      one: "{field} needs at least {count} number.",
      other: "{field} needs at least {count} numbers."
    },
    chooseCalendar: "Please choose a calendar.",
    loadFailed:
      "This page failed to load. Check your connection, or the site may have just been updated.",
    reload: "Reload",
    loading: "Loading…",
    tabs: "Sections",
    tabNewm: "New Moons & Leap Months",
    tabEphemeris: "Almanac",
    tabModern: "Modern Ephemeris",
    tabAstronomy: "Astronomy",
    tabCongruence: "Congruences",
    tabEquation: "Interpolation",
    tabTime: "Time",
    tabGuqin: "Qin Tuning",
    badgeDecimal:
      "High precision: computed with Decimal.js to 64 significant digits",
    badgeFraction:
      "Exact fractions: computed with fraction.js, no rounding error"
  }
});

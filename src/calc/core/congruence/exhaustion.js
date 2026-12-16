// @ts-check
// 暴力搜索日法、上元積年、轉終等常數。原 src/Cal/congruence/exhaustion.mjs。普通浮點數計算。
import { IndetermEqua } from "./indeterminate.js";

/** 搜索日法的範圍 [500, 40000) */
const DENOM_MIN = 500;
const DENOM_MAX = 40000;
/** 搜索上元積年的範圍 [1e5, 1e8) */
const YEARS_MIN = 100000;
const YEARS_MAX = 100000000;
/** 搜索轉終分子增量的次數 */
const CONST_STEPS = 20000;

/**
 * 在朔策介於 lower 與 upper 之間的日法中，找能被 End 整除的（以秦九韶調日法、彊弱率 49/17 求朔餘）。
 * @param {number | string} lowerRaw 朔策小數部分下限
 * @param {number | string} upperRaw 上限
 * @param {number | string} EndRaw 日法末位：1、10、100 或 1000
 * @returns {string} 「朔餘/日法, 」相連
 */
export const ExhauDenom = (lowerRaw, upperRaw, EndRaw) => {
  const End = parseInt(String(EndRaw), 10);
  if (End !== 1 && End !== 10 && End !== 100 && End !== 1000)
    throw new Error("請輸入 1, 10, 100, 1000");
  const lower = +lowerRaw;
  const upper = +upperRaw;
  if (lower > upper) throw new Error("lower > upper !");
  let Denom = "";
  for (let i = DENOM_MIN; i < DENOM_MAX; i++) {
    const LunarFrac = IndetermEqua(49, 17, i).LunarFrac1;
    const Lunar = LunarFrac / i;
    if (Lunar > lower && Lunar < upper && i / End === Math.trunc(i / End)) {
      Denom += LunarFrac + "/" + i + ", ";
    }
  }
  return Denom;
};

/**
 * 在積年 [1e5, 1e8) 中找冬至大餘、天正經朔大餘都落在給定範圍內的年份（如會天曆 1256 年中冬至癸丑卯正初刻）。
 * @param {number | string} SolarRaw 歲實小數點後的數字
 * @param {number | string} LunarNumerRaw 朔餘
 * @param {number | string} DenomRaw 日法
 * @param {number | string} OriginLowerRaw 冬至大餘下限
 * @param {number | string} OriginUpperRaw 上限
 * @param {number | string} FirstLowerRaw 經朔大餘下限
 * @param {number | string} FirstUpperRaw 上限
 */
export const ExhauOrigin = (
  SolarRaw,
  LunarNumerRaw,
  DenomRaw,
  OriginLowerRaw,
  OriginUpperRaw,
  FirstLowerRaw,
  FirstUpperRaw
) => {
  const Denom = +DenomRaw;
  const SolarNumer = Math.round(+("." + SolarRaw) * Denom);
  const Solar = SolarNumer / Denom + 365;
  const LunarNumer = +LunarNumerRaw;
  const OriginLower = +OriginLowerRaw;
  const OriginUpper = +OriginUpperRaw;
  const FirstLower = +FirstLowerRaw;
  const FirstUpper = +FirstUpperRaw;
  const Lunar = 29 + LunarNumer / Denom;
  let year = "";
  for (let i = YEARS_MIN; i < YEARS_MAX; i++) {
    const SolsAccum = i * Solar;
    const FirstAccum = (SolsAccum - (SolsAccum % Lunar)) % 60;
    const SolsSc = SolsAccum % 60;
    if (SolsSc > OriginLower && SolsSc < OriginUpper) {
      if (FirstAccum > FirstLower && FirstAccum < FirstUpper) year += i + ", ";
    }
  }
  if (year === "") return "沒有符合條件的上元";
  return "該年積年 " + year + "歲實 365+" + SolarNumer + "/" + Denom;
};

/**
 * 已知積年，在參考值附近搜索轉終（近點月）等常數：分子從參考值起每次加 step，入轉日落在 (lower, upper) 內者列出。
 * @param {number | string} SolarNumerRaw 歲實小分
 * @param {number | string} DenomRaw 日法
 * @param {number | string} yearRaw 積年
 * @param {number | string} xRaw 參考值（帶小數，如 27.21222）
 * @param {number | string} RangeRaw 參考值前後的範圍
 * @param {number | string} lowerRaw 入轉日下限
 * @param {number | string} upperRaw 上限
 * @param {number | string} stepRaw 分子增量
 */
export const ExhauConst = (
  SolarNumerRaw,
  DenomRaw,
  yearRaw,
  xRaw,
  RangeRaw,
  lowerRaw,
  upperRaw,
  stepRaw
) => {
  const SolarNumer = +SolarNumerRaw;
  const Denom = parseInt(String(DenomRaw), 10);
  const year = parseInt(String(yearRaw), 10);
  const Solar = 365 + SolarNumer / Denom;
  const SolsAccum = year * Solar;
  const xText = String(xRaw);
  const x1 = +("." + xText.split(".")[1]);
  const FracInt = Math.trunc(Denom * x1);
  const Int = +xText.split(".")[0];
  const x = +xText;
  const Range = +RangeRaw;
  const lower = +lowerRaw;
  const upper = +upperRaw;
  const step = +stepRaw;
  let result = "";
  for (let i = 1; i <= CONST_STEPS; i++) {
    const Anoma = Int + (FracInt + i * step) / Denom;
    const c = SolsAccum % Anoma;
    if (c > lower && c < upper && Anoma > x - Range && Anoma < x + Range) {
      const numer = (FracInt + i * step).toFixed(4);
      result +=
        Int +
        "+" +
        numer +
        "/" +
        Denom +
        " ≈ " +
        (Int + +numer / Denom).toFixed(8) +
        " 入日" +
        (SolsAccum % (Int + (FracInt + i * step) / Denom)).toFixed(4) +
        "\n";
    }
  }
  if (result === "") return "沒有符合條件的參數";
  return "冬至積日" + SolsAccum.toFixed(4) + "\n" + result;
};

// @ts-check
// 求章法、蔀法、紀法、元法。原 src/Cal/congruence/origin.mjs 的 ZhangModulo。
// 章：歲與月同時復始；蔀：歲、月、日同時復始；紀：日干支亦復始；元：歲干支亦復始（紀法與 60 年的最小公倍數）。
// 各曆稱呼不一：四分曆蔀 76、紀 1520、元 4560；大明曆所稱「紀法、元法」相當於此處的蔀法、紀法（2026-12 作者審閱 R49-6）。
// 以 fraction.js 精確計算：歲實、朔策都是分數，「同時復始」就是取它們的有理數最小公倍數（原代碼章法經浮點數）。
import { CalcInputError } from "../shared/errors.js";
import { denominator } from "../shared/fraction.js";
/** @typedef {import("fraction.js").default} Fraction */
import { toRational } from "../shared/number-theory.js";

/** 正數 */
const positive = (/** @type {unknown} */ raw) => {
  const x = toRational(raw);
  if (x.compare(0) <= 0) {
    throw new CalcInputError("notPositive", { value: String(raw) });
  }
  return x;
};

/**
 * @param {number | string} SolarFracRaw 歲實小分（斗分）
 * @param {number | string} SolarDenomRaw 歲實分母（紀法）
 * @param {number | string} LunarFracRaw 朔實小分
 * @param {number | string} DenomRaw 日法
 */
export const ZhangModulo = (
  SolarFracRaw,
  SolarDenomRaw,
  LunarFracRaw,
  DenomRaw
) => {
  const SolarFrac = toRational(SolarFracRaw);
  const LunarFrac = toRational(LunarFracRaw);
  const year = SolarFrac.div(positive(SolarDenomRaw)).add(365);
  const month = LunarFrac.div(positive(DenomRaw)).add(29);
  if (year.compare(0) <= 0 || month.compare(0) <= 0) {
    throw new CalcInputError("notPositive", {
      value: year.compare(0) <= 0 ? String(SolarFracRaw) : String(LunarFracRaw)
    });
  }
  // 章法 q 年 = 章月 p 月：p/q 是歲實/朔策的最簡分數
  const perYear = year.div(month);
  const ZhangRange = denominator(perYear);
  const ZhangMon = perYear.mul(ZhangRange);
  const ZhangLeap = ZhangMon.sub(ZhangRange.mul(12));
  /** 歲實、朔策與 days 日的共同週期，以年計 */
  const cycleYears = (/** @type {number} */ days) =>
    year.lcm(month).lcm(days).div(year);
  const BuRange = cycleYears(1);
  const JiRange = cycleYears(60);
  const YuanRange = JiRange.lcm(60);
  const BuMon = BuRange.mul(perYear);
  const JiDay = JiRange.mul(year);
  const t = (/** @type {Fraction} */ x) => x.toFraction();
  const Print =
    `章法 ${t(ZhangRange)}，章閏 ${t(ZhangLeap)}，章月 ${t(ZhangMon)}` +
    `\n蔀法 ${t(BuRange)}，蔀月 ${t(BuMon)}` +
    `\n紀法 ${t(JiRange)}，紀日 ${t(JiDay)}` +
    `\n元法 ${t(YuanRange)}` +
    `\n1 元 = ${t(YuanRange.div(JiRange))} 紀，1 紀 = ${t(JiRange.div(BuRange))} 蔀，1 蔀 = ${t(BuRange.div(ZhangRange))} 章`;
  return {
    ZhangRange: t(ZhangRange),
    BuRange: t(BuRange),
    JiRange: t(JiRange),
    YuanRange: t(YuanRange),
    Print
  };
};

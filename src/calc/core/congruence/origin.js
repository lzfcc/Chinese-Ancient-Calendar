// @ts-check
// 推演紀上元、入元年。原 src/Cal/congruence/origin.mjs 的 OriginModulo、OriginModulo2。
// 出處：汪曉勤《數書九章大衍類算題的若干註記》，《浙江師大學報》1997(2)；王翼勛《秦九韶演紀積年法初探》，《自然科學史研究》1997(1)；
// 曲安京《唐宋曆法演紀上元實例及算法分析》，《自然科學史研究》1991(4)。
import { Frac2FalseFrac } from "../../../Cal/equation/math.mjs";
import { GcdLcmGroup } from "./gcd.js";
import { IndetermEqua } from "./indeterminate.js";
import { Sunzi } from "./sunzi.js";

/**
 * 四分、魏晉南北朝曆推算入元年（以大衍總數術解同餘式組）。
 * @param {number | string} SolarFracRaw 歲實小分
 * @param {number | string} SolarDenomRaw 歲實分母
 * @param {number | string} LunarFracRaw 朔實小分
 * @param {number | string} DenomRaw 日法
 * @param {string} OriginConstRaw 冬至距甲子的日數，帶分數如 "34+3/4"
 * @param {string} FirstConstRaw 天正經朔距甲子的日數，帶分數如 "11+410/940"
 */
export const OriginModulo2 = (
  SolarFracRaw,
  SolarDenomRaw,
  LunarFracRaw,
  DenomRaw,
  OriginConstRaw,
  FirstConstRaw
) => {
  const SolarFrac = +SolarFracRaw;
  const SolarDenom = +SolarDenomRaw;
  const LunarFrac = +LunarFracRaw;
  const Denom = +DenomRaw;
  // "34+3/4" ⇒ 135 = (34 − 1)·4 + 3（干支數從 1 起，減 1）
  const OriginConstNumer = +Frac2FalseFrac(OriginConstRaw).NumerSub;
  const FirstConstNumer = +Frac2FalseFrac(FirstConstRaw).NumerSub;
  const SolarNumer = SolarDenom * 365 + SolarFrac;
  const LunarNumer = Denom * 29 + LunarFrac;
  const Portion = SolarDenom * Denom;
  const OriginComm = OriginConstNumer * Denom;
  const FirstComm = FirstConstNumer * SolarDenom;
  const LeapComm = OriginComm - FirstComm;
  const SolarComm = SolarNumer * Denom;
  const LunarComm = LunarNumer * SolarDenom;
  const ScComm = 60 * Portion;
  const Result =
    +Sunzi(OriginComm + "," + ScComm + "," + LeapComm + "," + LunarComm).x /
    SolarComm;
  return "入元 " + Result + " 年（算外）";
};

/**
 * 秦九韶演紀積年法：由日法、斗分與實測的冬至、天正經朔求上元積年。
 * @param {number | string} DenomRaw 日法
 * @param {number | string} SolarFracRaw 斗分（歲實小分）
 * @param {string} OriginConstRaw 實測冬至距甲子的日數，帶分數如 "12+7540/16900"（開禧氣定骨）
 * @param {string} FirstConstRaw 實測天正經朔距甲子的日數（開禧閏泛骨）
 */
export const OriginModulo = (
  DenomRaw,
  SolarFracRaw,
  OriginConstRaw,
  FirstConstRaw
) => {
  const Denom = +DenomRaw;
  let SolarFrac = +SolarFracRaw;
  let OriginConst = +Frac2FalseFrac(OriginConstRaw).NumerSub;
  // NumerSub 是 Decimal，下面 LunarNumer + FirstConst 會變成字串拼接（suspected-bugs #71），照舊保留
  const FirstConst = Frac2FalseFrac(FirstConstRaw).NumerSub;
  const LunarFrac = IndetermEqua(49, 17, Denom).LunarFrac1;
  const SolarNumer = Denom * 365 + SolarFrac;
  const LunarNumer = Denom * 29 + LunarFrac;
  const YearLeap = SolarNumer - 12 * LunarNumer; // 歲閏
  const gcd = +GcdLcmGroup([SolarFrac, Denom, OriginConst]).gcd; // 斗分和日法的公因數：等數
  SolarFrac /= gcd;
  OriginConst /= gcd;
  const BuRange = Denom / gcd;
  const YuanRange = 60 * BuRange; // 氣元率 = 元率 = 60·日法/等數
  const YuanYear = 60 * IndetermEqua(SolarFrac, BuRange, OriginConst / 60).x[0]; // 入元歲
  // 閏縮；(YearLeap * YuanYear % LunarNumer) 爲入閏
  const LeapContrac =
    LunarNumer + FirstConst - ((YearLeap * YuanYear) % LunarNumer);
  const YuanLeap = (YearLeap * YuanRange) % LunarNumer; // 元閏
  const YuanAccum = IndetermEqua(YuanLeap, -LunarNumer, LeapContrac).x[0]; // 元數
  const Origin = YuanRange * YuanAccum + YuanYear;
  const OriginPrint =
    "演紀上元距今 " +
    Origin +
    " 年 = 元率 " +
    YuanRange +
    " × 元數 " +
    YuanAccum +
    " + 入元歲 " +
    YuanYear +
    "。\n等數 " +
    gcd +
    "，蔀率 " +
    BuRange;
  return { Origin, OriginPrint };
};

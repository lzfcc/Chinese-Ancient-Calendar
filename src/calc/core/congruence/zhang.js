// @ts-check
// 求章法、蔀法、紀法、元法。原 src/Cal/congruence/origin.mjs 的 ZhangModulo。
// 章：歲與月同時復始；蔀：歲、月、日同時復始；紀：日干支亦復始；元：歲干支亦復始（紀法與 60 年的最小公倍數）。
// 各曆稱呼不一：四分曆蔀 76、紀 1520、元 4560；大明曆所稱「紀法、元法」相當於此處的蔀法、紀法（2026-12 作者審閱 R49-6）。
import { big } from "../../../Cal/parameter/functions.mjs";
import { FracLcm1, GcdLcm } from "./gcd.js";
import { IndetermEqua1 } from "./indeterminate.js";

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
  const SolarFrac = +SolarFracRaw;
  const SolarDenom = +SolarDenomRaw;
  const LunarFrac = +LunarFracRaw;
  const Denom = +DenomRaw;
  const lcm = GcdLcm(SolarDenom, Denom).lcm;
  const SolarNumerRaw = 365 * SolarDenom + SolarFrac;
  const SolarNumer = (SolarNumerRaw * +lcm) / SolarDenom;
  const LunarNumerRaw = 29 * Denom + LunarFrac;
  const LunarNumer = (LunarNumerRaw * +lcm) / Denom;
  const ZhangRange = IndetermEqua1(SolarNumer, LunarNumer, 0).x[1];
  const ZhangMon =
    (ZhangRange * SolarNumerRaw * Denom) / SolarDenom / LunarNumerRaw;
  const ZhangLeap = ZhangMon - 12 * ZhangRange;
  /** 歲實、朔實（與 days 日）的共同週期，以年計 */
  const cycleYears = (/** @type {number} */ days) => {
    const lcmDays = FracLcm1([
      SolarNumerRaw,
      SolarDenom,
      LunarNumerRaw,
      Denom,
      days,
      1
    ]).lcmResult;
    return big.mul(big(lcmDays).div(SolarNumerRaw), SolarDenom).toString();
  };
  const BuRange = cycleYears(1);
  const JiRange = cycleYears(60);
  const YuanRange = GcdLcm(JiRange, 60).lcm;
  const BuMon = big(ZhangMon).mul(BuRange).div(ZhangRange);
  const JiDay = big(JiRange).mul(SolarNumerRaw).div(SolarDenom);
  const YuanJiNum = big(YuanRange).div(JiRange);
  const JiBuNum = big(JiRange).div(BuRange);
  const BuZhangNum = big(BuRange).div(ZhangRange);
  const Print =
    `章法 ${ZhangRange}，章閏 ${ZhangLeap}，章月 ${ZhangMon}` +
    `\n蔀法 ${BuRange}，蔀月 ${BuMon.toString()}` +
    `\n紀法 ${JiRange}，紀日 ${JiDay.toString()}` +
    `\n元法 ${YuanRange}` +
    `\n1 元 = ${YuanJiNum.toString()} 紀，1 紀 = ${JiBuNum.toString()} 蔀，1 蔀 = ${BuZhangNum.toString()} 章`;
  return { ZhangRange, BuRange, JiRange, YuanRange, Print };
};

// @ts-check
// 公元年 ⇄ 歲次干支。原 src/Cal/time/era.mjs。
import { fm60 } from "../../../Cal/parameter/functions.mjs";
import {
  ScList,
  StemList,
  BranchList,
  StemList1,
  BranchList1
} from "../../../Cal/parameter/constants.mjs";
import { CalcInputError } from "../shared/errors.js";
import { toInteger } from "../shared/input.js";

/** 公元 4 年爲甲子（序號 1）：序號 = (年 − 3) mod 60，0 爲癸亥 */
const YEAR_SC_OFFSET = 3;

/**
 * 公元年 ⇒ 歲次，如 1281 ⇒「1281 年歲次辛巳重光大荒落」。
 * @param {number | string} yearRaw 天文紀年（0 = 公元前 1 年）
 */
export const EraConvert = (yearRaw) => {
  const year = toInteger(yearRaw);
  const YearSc = ScList[fm60(year - YEAR_SC_OFFSET)];
  const YearStem = StemList.indexOf(YearSc[0]);
  const YearBranch = BranchList.indexOf(YearSc[1]);
  const yearText = year > 0 ? year : "前 " + (1 - year);
  return (
    yearText +
    " 年歲次" +
    YearSc +
    StemList1[YearStem] +
    BranchList1[YearBranch]
  );
};

/** 一甲子 60 年 */
const SEXAGENARY = 60;
/** YearScConvert 列出的最晚年份範圍的上限：第一項在 2584–2643 年之間 */
const LATEST_YEAR_BASE = 2643;
/** YearScConvert 列出的年數（約公元前 2500 年至公元 2600 年） */
const YEAR_COUNT = 86;

/**
 * 歲次干支 ⇒ 歷年的公元年，從最晚一年起每 60 年一項。第一項爲數字；其餘爲字符串，
 * 前面加全角空格，由公元進入公元前（0 及以下）的那一項改加換行。
 * @param {string} Sc 干支，如「辛丑」
 * @returns {(number | string)[]}
 */
export const YearScConvert = (Sc) => {
  const order = typeof Sc === "string" ? ScList.indexOf(Sc) : -1;
  if (order < 0)
    throw new CalcInputError("unknownSexagenary", { value: String(Sc) });
  const first = order + LATEST_YEAR_BASE;
  const years = [];
  years[0] = first;
  for (let i = 1; i < YEAR_COUNT; i++) {
    const prev = first - SEXAGENARY * (i - 1);
    const year = first - SEXAGENARY * i;
    years[i] = (prev > 0 && year <= 0 ? "\n" : "　") + year;
  }
  return years;
};

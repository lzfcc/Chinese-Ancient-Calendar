// @ts-check
// 最大公因數、最小公倍數（含分數的最小公倍數）。原 src/Cal/congruence/gcdlcm.mjs。
// 以 fraction.js 精確計算，不限位數（每個輸入數至多 MAX_DIGITS 位）。分數的 gcd、lcm 按有理數的定義：
// lcm 是各數整數倍中最小的正數，gcd 是能整除各數（商爲整數）的最大正數。
import { CalcInputError } from "../shared/errors.js";
import { checkNumberList } from "../shared/input.js";
/** @typedef {import("fraction.js").default} Fraction */
import { toBigInteger, toRational } from "../shared/number-theory.js";

/** 列表的項數上限 */
export const MAX_LIST_ITEMS = 50;

/**
 * 一組數的最大公因數、最小公倍數。
 * @param {(number | string)[]} Input 數（可爲小數），不能全爲 0
 * @returns {{ lcm: string, gcd: string, Print: string }}
 */
export const GcdLcmGroup = (Input) => {
  checkNumberList(Input, 1, MAX_LIST_ITEMS);
  const values = Input.map(toRational);
  if (values.every((x) => x.equals(0))) throw new CalcInputError("allZero");
  let gcd = values[0].abs();
  let lcm = values[0].abs();
  for (const x of values.slice(1)) {
    gcd = gcd.gcd(x);
    lcm = lcm.lcm(x);
  }
  const gcdText = gcd.toFraction();
  const lcmText = lcm.toFraction();
  const Print = gcd.equals(1)
    ? `互質\nlcm(${Input}) = ${lcmText}`
    : `gcd(${Input}) = ${gcdText}\n lcm(${Input}) = ${lcmText}`;
  return { lcm: lcmText, gcd: gcdText, Print };
};

/**
 * 分數的最小公倍數：各分數整數倍中最小的正數，等於各分子（約分後）的最小公倍數 ÷ 各分母的最大公因數。
 * @param {(number | string)[]} Input 分子、分母交替排列：[n₁, d₁, n₂, d₂, …]，皆爲整數
 * @returns {{ lcmFracPrint: string, lcmResult: string }} lcmResult 爲最簡分數（如 "798" 或 "7/2"）
 */
export const FracLcm1 = (Input) => {
  checkNumberList(Input, 2, 2 * MAX_LIST_ITEMS);
  if (Input.length % 2 !== 0) throw new CalcInputError("oddItemCount");
  const numbers = Input.map(toBigInteger);
  /** @type {Fraction[]} */
  const fractions = [];
  for (let j = 0; j < numbers.length; j += 2) {
    if (numbers[j + 1].equals(0)) throw new CalcInputError("zeroDenominator");
    fractions.push(numbers[j].div(numbers[j + 1]));
  }
  if (fractions.every((x) => x.equals(0))) throw new CalcInputError("allZero");
  let lcm = fractions[0].abs();
  for (const x of fractions.slice(1)) lcm = lcm.lcm(x);
  const InputPrint = Input.reduce(
    (/** @type {string[]} */ list, n, j) =>
      j % 2 === 0 ? [...list, n + "/" + Input[j + 1]] : list,
    []
  );
  const whole = lcm.floor();
  const rest = lcm.sub(whole);
  const restText = rest.toFraction().replace("/", " / ");
  // 真分數不寫「0 + 」
  const valueText = rest.equals(0)
    ? whole.toFraction()
    : whole.equals(0)
      ? restText
      : `${whole.toFraction()} + ${restText}`;
  const lcmFracPrint = "lcm(" + InputPrint + ") = " + valueText;
  return { lcmFracPrint, lcmResult: lcm.toFraction() };
};

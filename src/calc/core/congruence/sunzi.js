// @ts-check
// 大衍總數術（孫子定理，秦九韶元數化定母）：x ≡ r₁ (mod m₁), x ≡ r₂ (mod m₂), …。原 src/Cal/congruence/origin.mjs 的 Sunzi。
// 出處：張述信、張志尚《一次同余式組的程序求解》，《吉林工程技術師範學院學報》2006；
// 沈康身《數書九章大衍類算題中的數論命題》，《杭州大學學報》1986。
// 化定母仍用把「奇」當作第一個數的舊解釋；《秦九韶“历家虽用, 用而不知”解》有正確的解釋（作者原註）。
// 以 fraction.js 精確計算；輸入可有小數（同乘一數化爲整數），模數不必兩兩互質。
import { CalcInputError } from "../shared/errors.js";
import {
  Fraction,
  decimalText,
  denominator,
  isExactText
} from "../shared/fraction.js";
import { combineCongruences, toRational } from "../shared/number-theory.js";
import { MAX_LIST_ITEMS } from "./gcd.js";

/**
 * 元數化爲兩兩互質的定母：對每一對，先約去公因數，再把剩下的公因數移到前一個上；反覆直到兩兩互質。
 * 每次變換後兩數之積變爲兩數的最小公倍數，所以全體的最小公倍數不變，最後定母之積等於衍母。
 * @param {Fraction[]} Yuan 元數，正整數
 */
const toDingmu = (Yuan) => {
  const Ding = Yuan.slice();
  for (let changed = true; changed; ) {
    changed = false;
    for (let k = Ding.length - 1; k >= 1; k--) {
      for (let j = k - 1; j >= 0; j--) {
        let gcd = Ding[k].gcd(Ding[j]);
        if (gcd.equals(1)) continue;
        changed = true;
        Ding[j] = Ding[j].div(gcd);
        for (
          gcd = Ding[k].gcd(Ding[j]);
          !gcd.equals(1);
          gcd = Ding[k].gcd(Ding[j])
        ) {
          Ding[j] = Ding[j].mul(gcd);
          Ding[k] = Ding[k].div(gcd);
        }
      }
    }
  }
  return Ding;
};

/**
 * 大衍總數術。輸入「餘數,元數;餘數,元數;…」，可有小數。
 * @param {string} InputRaw
 * @returns {{ S: string, Print: string, DingPrint: string, x: string }} S 衍母（元數的最小公倍數），x 最小非負解
 */
export const Sunzi = (InputRaw) => {
  const items = String(InputRaw)
    .split(/[^0-9.+-]/)
    .filter(Boolean);
  if (items.length === 0) throw new CalcInputError("tooFewItems", { min: 2 });
  if (items.length % 2 === 1) throw new CalcInputError("oddItemCount");
  if (items.length > 2 * MAX_LIST_ITEMS) {
    throw new CalcInputError("tooManyItems", { max: 2 * MAX_LIST_ITEMS });
  }
  const values = items.map(toRational);
  /** @type {Fraction[]} */
  const remainders = [];
  /** @type {Fraction[]} */
  const moduli = [];
  values.forEach((v, j) => (j % 2 === 0 ? remainders : moduli).push(v));
  moduli.forEach((m, j) => {
    if (m.compare(0) <= 0) {
      throw new CalcInputError("notPositive", { value: items[2 * j + 1] });
    }
  });
  // 有小數時各數同乘 Portion（各分母的最小公倍數）化爲整數
  const Portion = values.reduce(
    (p, v) => p.lcm(denominator(v)),
    new Fraction(1)
  );
  const Yuan = moduli.map((m) => m.mul(Portion));
  const r = remainders.map((x) => x.mul(Portion));
  // 有解的充要條件：任兩個元數的最大公因數整除相應兩餘數之差（合併時檢查）
  const solution = combineCongruences(Yuan.map((m, j) => ({ r: r[j], m })));
  if (!solution) throw new CalcInputError("noSolution");
  const Ding = toDingmu(Yuan);
  const product = Ding.reduce((p, d) => p.mul(d), new Fraction(1));
  if (!product.equals(solution.m)) {
    throw new Error("Sunzi: product of dingmu differs from lcm");
  }
  // 寫得盡（不超過 20 位小數）時顯示小數，否則顯示精確分數：同餘式要求精確值，不能四捨五入
  const exact = (/** @type {Fraction} */ v) =>
    isExactText(v) ? decimalText(v) : v.toFraction();
  const x = exact(solution.r.div(Portion));
  const S = exact(solution.m.div(Portion));
  const sameAsYuan = Ding.every((d, j) => d.equals(Yuan[j]));
  return {
    S,
    Print: `x = ${x} + ${S}n (n = 0, 1, 2 ...)`,
    DingPrint: sameAsYuan
      ? "定母 = 元數"
      : "定母 " + Ding.map((d) => d.toFraction()),
    x
  };
};

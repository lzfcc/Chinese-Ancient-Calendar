// @ts-check
// 垛積術：芻童垛（隙積術）、三角垛、四角垛（自然數冪和）。原 src/Cal/equation/sn.mjs 的 Sn1、Sn3、Sn4。
// 只有加減乘除，用 fraction.js 精確計算（整數也用 Fraction，不直接用 BigInt）；結果最多顯示 20 位小數，寫不盡的四捨五入並標「≈」。
import { toFiniteNumber, toInteger } from "../shared/input.js";
import {
  Fraction,
  decimalText,
  isInteger,
  relation,
  toFraction
} from "../shared/fraction.js";

/** 垛的次數、四角垛項數的上限（防止計算過久；界面另有更小的限制） */
const MAX_ORDER = 100;
const MAX_TERMS = 100000;

/**
 * 隙積術（芻童垛）：上層寬 a、長 b，共 n 層，每層長寬各多 1，求總數。
 * S = n/6·[a(2b + d) + c(2d + b)] + n(c − a)/6，c、d 爲底層寬、長。
 * 出處：沈括《夢溪筆談》；傅宗、李倫祖《隙積術和會圓術——沈括夢溪筆談評注一則》，《西北師範大學學報》1974(4)。
 * @param {number | string} aRaw 頂層寬
 * @param {number | string} bRaw 頂層長
 * @param {number | string} nRaw 層數
 */
export const Sn1 = (aRaw, bRaw, nRaw) => {
  [aRaw, bRaw, nRaw].forEach(toFiniteNumber);
  const [a, b, n] = [aRaw, bRaw, nRaw].map(toFraction);
  const c = a.add(n).sub(1);
  const d = b.add(n).sub(1);
  const top = a.mul(b.mul(2).add(d));
  const bottom = c.mul(d.mul(2).add(b));
  const S = top.add(bottom).mul(n).div(6).add(c.sub(a).mul(n).div(6));
  return "sum " + relation(S);
};

/**
 * 四角垛：1^p + 2^p + … + n^p（精確求和）。
 * @param {number | string} nRaw 項數
 * @param {number | string} pRaw 冪次
 */
export const Sn4 = (nRaw, pRaw) => {
  const n = toInteger(nRaw, 1, MAX_TERMS);
  const p = toInteger(pRaw, 0, MAX_ORDER);
  const power = (/** @type {number} */ i) => new Fraction(i).pow(p);
  let S = new Fraction(0);
  for (let i = 1; i <= n; i++) S = S.add(power(i));
  const terms =
    n <= 4
      ? Array.from({ length: n }, (_, index) => `${index + 1}^${p}`)
      : [`1^${p}`, `2^${p}`, `3^${p}`, "...", `${n}^${p}`];
  return `${terms.join(" + ")} = ${decimalText(S)}`;
};

/**
 * @param {number | Fraction} n
 * @param {number} p
 * @returns {Fraction}
 */
const triangularTermAt = (n, p) => {
  let term = new Fraction(1);
  for (let i = 0; i < p; i++) {
    const factor = n instanceof Fraction ? n.add(i) : n + i;
    term = term.mul(factor).div(i + 1);
  }
  return term;
};

/**
 * 三角垛的第 n 項：n(n+1)…(n+p−1) / p! = C(n+p−1, p)（n 爲正整數，結果爲整數，以 Fraction 表示）。
 * @param {number} n
 * @param {number} p
 */
export const triangularTerm = (n, p) => triangularTermAt(n, p);

/**
 * 三角垛前 n 項之和：n(n+1)…(n+p) / (p+1)!（n 可爲分數；不校驗，供內部調用）。
 * @param {Fraction} n
 * @param {number} p
 */
export const triangularSum = (n, p) => {
  let S = new Fraction(1);
  for (let i = 0; i <= p; i++) {
    S = S.mul(n.add(i)).div(i + 1);
  }
  return S;
};

/**
 * 三角垛求和：前 n 項之和 = n(n+1)…(n+p) / (p+1)!。
 * 出處：朱世傑《四元玉鑑》；李兆華、程貞一《朱世傑招差術探原》，《自然科學史研究》2000(1)。
 * @param {number | string} n 項數（可爲小數）
 * @param {number | string} p 垛的次數（p = 1 爲三角垛 1 + 3 + 6 + …）
 * @returns {{ Print: string, S: string }}
 */
export const Sn3 = (n, p) => {
  toFiniteNumber(n);
  const order = toInteger(p, 0, MAX_ORDER);
  const exactN = toFraction(n);
  const sum = triangularSum(exactN, order);
  let Print = `S(n, p) = n(n+1)⋯(n+p)/(p+1)!; S(${n}, ${order}) ${relation(sum)}`;
  if (isInteger(exactN) && exactN.gte(1)) {
    if (exactN.lte(4)) {
      const count = Number(exactN.valueOf());
      const terms = Array.from({ length: count }, (_, index) =>
        decimalText(triangularTerm(index + 1, order))
      );
      Print = `${terms.join(" + ")} ${relation(sum)}`;
    } else {
      const firstTerms = [1, 2, 3].map((i) =>
        decimalText(triangularTerm(i, order))
      );
      const lastTerm = decimalText(triangularTermAt(exactN, order));
      Print = `${firstTerms.join(" + ")} + ... + ${lastTerm} ${relation(sum)}`;
    }
  }
  return { Print, S: decimalText(sum) };
};

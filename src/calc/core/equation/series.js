// @ts-check
// 垛積術：芻童垛（隙積術）、三角垛、四角垛（自然數冪和）。原 src/Cal/equation/sn.mjs 的 Sn1、Sn3、Sn4。
import { big } from "../../../Cal/parameter/functions.mjs";
import { toFiniteNumber, toInteger } from "../shared/errors.js";

/** 垛的次數、四角垛項數的上限（防止循環過長；界面另有更小的限制） */
const MAX_ORDER = 100;
const MAX_TERMS = 1000000;

/**
 * 隙積術（芻童垛）：上層寬 a、長 b，共 n 層，每層長寬各多 1，求總數。
 * S = n/6·[a(2b + d) + c(2d + b)] + n(c − a)/6，c、d 爲底層寬、長。
 * 出處：沈括《夢溪筆談》；傅宗、李倫祖《隙積術和會圓術——沈括夢溪筆談評注一則》，《西北師範大學學報》1974(4)。
 * @param {number | string} a 頂層寬
 * @param {number | string} b 頂層長
 * @param {number | string} n 層數
 */
export const Sn1 = (a, b, n) => {
  [a, b, n].forEach(toFiniteNumber);
  const c = big(a).add(n).sub(1);
  const d = big(b).add(n).sub(1);
  const top = big(a).mul(big(big(2).mul(b)).add(d));
  const bottom = c.mul(big(big(2).mul(d)).add(b));
  const extra = c.sub(a).mul(n).div(6);
  const S = top.add(bottom).mul(n).div(6).add(extra);
  return "sum = " + S; // S 是 Decimal，見 Sn3 的註釋
};

/**
 * 四角垛的第 n 項 n^p（n < 1 時爲 1）。
 * @param {number | string} nRaw
 * @param {number | string} pRaw
 */
const powerTerm = (nRaw, pRaw) => {
  const n = parseInt(String(nRaw), 10);
  const p = parseInt(String(pRaw), 10);
  // 原代碼在 1…n 的循環中重複計算 n ** p，結果相同
  return n >= 1 ? n ** p : 1;
};

/**
 * 四角垛：1^p + 2^p + … + n^p。
 * @param {number | string} nRaw 項數
 * @param {number | string} pRaw 冪次
 */
export const Sn4 = (nRaw, pRaw) => {
  const n = toInteger(nRaw, 1, MAX_TERMS);
  const p = toInteger(pRaw, 0, MAX_ORDER);
  let S = 0;
  for (let i = 1; i <= n; i++) {
    S += powerTerm(i, p);
  }
  const [t1, t2, t3] = [1, 2, 3].map((i) => powerTerm(i, p));
  return `${t1} + ${t2} + ${t3}+...+ n^${p} = ${S}`;
};

/**
 * 三角垛的第 n 項：n(n+1)…(n+p−1) / p!。
 * @param {number | string} nRaw
 * @param {number | string} pRaw
 */
export const triangularTerm = (nRaw, pRaw) => {
  const n = parseInt(String(nRaw), 10);
  const p = parseInt(String(pRaw), 10);
  let numer = 1;
  for (let i = n; i <= n + p - 1; i++) {
    numer *= i;
  }
  let factorial = 1;
  for (let i = 1; i <= p; i++) {
    factorial *= i;
  }
  return numer / factorial;
};

/**
 * 三角垛前 n 項之和（不校驗，供內部以 Decimal 調用）。
 * @param {number | string | import("decimal.js").default} n
 * @param {number} p
 */
export const triangularSum = (n, p) => {
  let S = big(1);
  for (let i = 0; i <= p; i++) {
    // 直接除以 (i+1)：乘以舍入后的倒数会让整数结果变成 9.999…（suspected-bugs #13）
    S = S.mul(big.add(n, i)).div(big.add(i, 1));
  }
  return S;
};

/**
 * 三角垛求和：前 n 項之和 = n(n+1)…(n+p) / (p+1)!（Decimal 計算）。
 * 出處：朱世傑《四元玉鑑》；李兆華、程貞一《朱世傑招差術探原》，《自然科學史研究》2000(1)。
 * @param {number | string} n 項數（可爲小數）
 * @param {number | string} p 垛的次數（p = 1 爲三角垛 1 + 3 + 6 + …）
 * @returns {{ Print: string, S: string }}
 */
export const Sn3 = (n, p) => {
  toFiniteNumber(n);
  const order = toInteger(p, 0, MAX_ORDER);
  const S = triangularSum(n, order);
  const [t1, t2, t3, t4] = [1, 2, 3, 4].map((i) => triangularTerm(i, order));
  // S 是 Decimal：用「+」拼接（調用 valueOf，負零得 "-0"），不能改成模板字符串（調用 toString，得 "0"）
  const Print = `${t1} + ${t2} + ${t3} +${t4} + ... n(n+1)...(n+p-1)/p! = ` + S;
  return { Print, S: S.toString() };
};

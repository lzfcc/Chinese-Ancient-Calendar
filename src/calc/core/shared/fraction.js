// @ts-check
// 精確分數運算：全倉只用 fraction.js（v5，分子分母爲 BigInt，不會溢出）。這裏只補幾個它沒有、或語義不同的小工具：
// - 十進制字符串（含科學記數法）⇒ 精確分數：fraction.js 不認「1e-7」這類寫法；
// - 浮點數的精確值：new Fraction(0.1) 得到的是近似的 1/10，而不是 0.1 這個雙精度數的精確值；
// - 取小數部分、向下取整爲 number：fraction.js 的 mod 與 JS 的 % 一樣，負數時結果爲負；
// - 四捨五入到 n 位小數的字符串：fraction.js 的 toString(n) 是截斷。
import Fraction from "fraction.js";

export { Fraction };

/**
 * 十进制字符串 ⇒ 精确分数，如 "2.5"、"-1.25e-3"、".75"、"1e+21"。不合法时抛 RangeError。
 * @param {string} text
 */
export const fromDecimal = (text) => {
  const match = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(text.trim());
  if (!match || (match[2] === "" && !match[3])) {
    throw new RangeError(`not a decimal: "${text}"`);
  }
  const [, sign, int, frac = "", exp = "0"] = match;
  const e = Number(exp) - frac.length;
  const digits = BigInt((int || "0") + frac);
  const n = e >= 0 ? digits * 10n ** BigInt(e) : digits;
  const d = e >= 0 ? 1n : 10n ** BigInt(-e);
  return new Fraction(sign === "-" ? -n : n, d);
};

/**
 * 小数点后的数字串 ⇒ 0 到 1 之间的分数，如 "2345" ⇒ 2345/10000。
 * @param {string} digits
 */
export const fromFractionDigits = (digits) =>
  new Fraction(BigInt(digits), 10n ** BigInt(digits.length));

/**
 * 双精度浮点数的精确值（有限的非整数都可写成 m / 2^k）。
 * @param {number} x 有限的数
 */
export const fromNumberExact = (x) => {
  if (!Number.isFinite(x)) throw new RangeError(`not finite: ${x}`);
  let k = 0n;
  let m = x;
  while (!Number.isInteger(m)) {
    m *= 2;
    k++;
  }
  return new Fraction(BigInt(m), 2n ** k);
};

/**
 * 向下取整，得 number（用作下标等，数值须在安全整数范围内）。
 * @param {Fraction} x
 */
export const floorInt = (x) => Number(x.floor().valueOf());

/**
 * 小数部分：x − floor(x)，结果在 [0, 1) 内（负数也如此）。
 * @param {Fraction} x
 */
export const frac = (x) => x.sub(x.floor());

/**
 * 保留 digits 位小数的字符串，与 Number.prototype.toFixed 的规则相同：恰在中间时取绝对值较大的一边。
 * @param {Fraction} x
 * @param {number} digits
 */
export const toFixed = (x, digits) => {
  const scale = 10n ** BigInt(digits);
  const scaled = (x.n * scale * 2n + x.d) / (2n * x.d); // x.n 为绝对值，符号在 x.s
  const intPart = (scaled / scale).toString();
  const fracPart = (scaled % scale).toString().padStart(digits, "0");
  const text = digits > 0 ? `${intPart}.${fracPart}` : intPart;
  return x.s < 0n && scaled !== 0n ? `-${text}` : text;
};

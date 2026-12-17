// @ts-check
// 精確分數運算：全倉只用 fraction.js（v5，分子分母爲 BigInt，不會溢出）。這裏只補幾個它沒有、或語義不同的小工具：
// - 十進制字符串（含科學記數法）⇒ 精確分數：fraction.js 不認「1e-7」這類寫法；
// - 浮點數的精確值：new Fraction(0.1) 得到的是近似的 1/10，而不是 0.1 這個雙精度數的精確值；
// - 取小數部分、向下取整爲 number：fraction.js 的 mod 與 JS 的 % 一樣，負數時結果爲負；
// - 四捨五入到 n 位小數的字符串：fraction.js 的 toString(n) 是截斷。
import Fraction from "fraction.js";
import { CalcInputError } from "./errors.js";

export { Fraction };

/**
 * 输入数的位数上限：数字（不计开头的 0）至多这么多位，小数也至多这么多位（分母至多 10^MAX_DIGITS）。精确运算的耗时与位数成正比甚至更快地增长，
 * 「1e-300000000」这类写法只有几个字符却要建出三亿位的分母，所以在解析时就按位数拒绝。
 * 历法中的数不超过十余位，40 位足够。
 */
export const MAX_DIGITS = 40;

const DECIMAL = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i;

/**
 * 十进制写法化成最简前的分数时分子、分母的位数：有效数字去掉首尾的 0，末尾的 0 并入指数后，
 * 分子 = 有效数字 × 10^max(e, 0)，分母 = 10^max(−e, 0)。不是十进制写法或全为 0 时返回 null。
 * @param {string} text
 */
const decimalSize = (text) => {
  const match = DECIMAL.exec(text.trim());
  if (!match || (match[2] === "" && !match[3])) return null;
  const [, , int, frac = "", exp = "0"] = match;
  const all = (int + frac).replace(/^0+/, "");
  if (all === "") return null;
  const significant = all.replace(/0+$/, "");
  const e = Number(exp) - frac.length + (all.length - significant.length);
  return { significant, e };
};

/**
 * 十进制写法是否超过 max 位：分子超过 max 位，或小数位数（分母 10 的幂次）超过 max。
 * 与 fromDecimal 用同一规则，界面校验也调用它（经 src/calc/engine/limits.js）。
 * @param {unknown} value
 * @param {number} [max]
 */
export const exceedsDigits = (value, max = MAX_DIGITS) => {
  const size = decimalSize(String(value ?? ""));
  if (!size) return false;
  const { significant, e } = size;
  return (
    !Number.isSafeInteger(e) ||
    significant.length + Math.max(e, 0) > max ||
    -e > max
  );
};

/** @param {number | string} value */
export const isPositiveDecimalInteger = (value) => {
  const text = String(value).trim();
  const size = decimalSize(text);
  return Boolean(
    size && size.e >= 0 && !text.startsWith("-") && !exceedsDigits(text)
  );
};

const tooManyDigits = (/** @type {string} */ text) =>
  new CalcInputError("tooManyDigits", {
    value: text.length > 60 ? text.slice(0, 60) + "…" : text,
    max: MAX_DIGITS
  });

/**
 * 十进制字符串 ⇒ 精确分数，如 "2.5"、"-1.25e-3"、".75"、"1e+21"。不合法时抛 RangeError；
 * 超过 MAX_DIGITS 位（见 exceedsDigits）时抛 CalcInputError（tooManyDigits），在建出大数之前判断。
 * @param {string} text
 */
export const fromDecimal = (text) => {
  const match = DECIMAL.exec(text.trim());
  if (!match || (match[2] === "" && !match[3])) {
    throw new RangeError(`not a decimal: "${text}"`);
  }
  const size = decimalSize(text);
  if (!size) return new Fraction(0);
  if (exceedsDigits(text)) throw tooManyDigits(text);
  const sign = match[1];
  const { significant, e } = size;
  const digits = BigInt(significant);
  const n = e >= 0 ? digits * 10n ** BigInt(e) : digits;
  const d = e >= 0 ? 1n : 10n ** BigInt(-e);
  return new Fraction(sign === "-" ? -n : n, d);
};

/**
 * 小数点后的数字串 ⇒ 0 到 1 之间的分数，如 "2345" ⇒ 2345/10000。超过 MAX_DIGITS 位时抛 tooManyDigits。
 * @param {string} digits
 */
export const fromFractionDigits = (digits) => {
  if (digits.length > MAX_DIGITS) throw tooManyDigits(digits);
  return new Fraction(BigInt(digits), 10n ** BigInt(digits.length));
};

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
 * 是否爲整數。
 * @param {Fraction} x
 */
export const isInteger = (x) => x.d === 1n;

/**
 * 最簡分數的分母（正整數）。
 * @param {Fraction} x
 */
export const denominator = (x) => new Fraction(x.d);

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

/**
 * 已校验的数字或数字字符串 ⇒ 精确分数（按十进制写法，0.1 就是 1/10）。
 * @param {number | string} value
 */
export const toFraction = (value) => fromDecimal(String(value));

/** 显示的小数位数上限 */
export const MAX_DECIMAL_PLACES = 20;

/**
 * 写尽这个数所需的小数位数：分母为 2^a·5^b 时为 max(a, b)；写不尽时为 Infinity。
 * @param {Fraction} x
 */
const decimalPlaces = (x) => {
  let d = x.d;
  let twos = 0;
  let fives = 0;
  for (; d % 2n === 0n; d /= 2n) twos++;
  for (; d % 5n === 0n; d /= 5n) fives++;
  return d === 1n ? Math.max(twos, fives) : Infinity;
};

/**
 * 能否在 MAX_DECIMAL_PLACES 位小数内写尽。
 * @param {Fraction} x
 */
export const isExactText = (x) => decimalPlaces(x) <= MAX_DECIMAL_PLACES;

/**
 * 精确值写成小数：位数不超过 MAX_DECIMAL_PLACES 时写尽（如 "12.375"），否则四舍五入到该位数并去掉末尾的 0。
 * 是否为近似值由 isExactText 判断，显示时用 relation 写出「=」或「≈」。
 * @param {Fraction} x
 */
export const decimalText = (x) => {
  const places = decimalPlaces(x);
  if (places <= MAX_DECIMAL_PLACES) return toFixed(x, places);
  return toFixed(x, MAX_DECIMAL_PLACES).replace(/0+$/, "").replace(/\.$/, "");
};

/**
 * 「= 值」或「≈ 值」（超出 MAX_DECIMAL_PLACES 位时为近似值）。
 * @param {Fraction} x
 */
export const relation = (x) =>
  `${isExactText(x) ? "=" : "≈"} ${decimalText(x)}`;

/**
 * 在算式中间出现的值：写不尽时前面加「≈」（如 "f (≈ 18.33764258555133079848)"）。
 * @param {Fraction} x
 */
export const valueText = (x) => (isExactText(x) ? "" : "≈ ") + decimalText(x);

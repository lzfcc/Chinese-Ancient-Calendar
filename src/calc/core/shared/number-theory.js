// @ts-check
// 整數與有理數的數論運算（最大公因數、模逆元、一次同餘式），全部以 fraction.js 精確計算，不經過浮點數。
// 輸入的校驗（是否爲整數、位數上限）也在這裏，供同餘、調日法、上元積年等工具共用。
import { CalcInputError } from "./errors.js";
import { Fraction, digitCount, fromDecimal, isInteger } from "./fraction.js";

/**
 * 每個輸入數的位數上限（分子、分母各自計）。輾轉相除等算法的耗時與位數成正比，
 * 曆法中的數（日法、積年等）不超過十餘位，40 位足夠，又不會讓頁面卡住。
 */
export const MAX_DIGITS = 40;

/** 數字或數字字符串（可含小數、科學記數法）⇒ 精確分數；不是數或位數過多時拋錯 */
const parse = (/** @type {unknown} */ value) => {
  const text = typeof value === "number" ? String(value) : value;
  let x;
  try {
    x = typeof text === "string" ? fromDecimal(text) : null;
  } catch {
    x = null;
  }
  if (!x || (typeof value === "number" && !Number.isFinite(value))) {
    throw new CalcInputError("notNumber", { value: String(value) });
  }
  if (digitCount(x) > MAX_DIGITS) {
    throw new CalcInputError("tooManyDigits", {
      value: String(value),
      max: MAX_DIGITS
    });
  }
  return x;
};

/**
 * 數字或數字字符串 ⇒ 精確分數（按十進制寫法，0.1 就是 1/10）。
 * @param {unknown} value
 */
export const toRational = (value) => parse(value);

/**
 * 整數或整數字符串 ⇒ 精確整數（Fraction）。
 * @param {unknown} value
 */
export const toBigInteger = (value) => {
  const x = parse(value);
  if (!isInteger(x)) {
    throw new CalcInputError("notInteger", { value: String(value) });
  }
  return x;
};

/**
 * 正整數。
 * @param {unknown} value
 */
export const toPositiveInteger = (value) => {
  const x = toBigInteger(value);
  if (x.compare(0) <= 0) {
    throw new CalcInputError("notPositive", { value: String(value) });
  }
  return x;
};

const ZERO = new Fraction(0);
const ONE = new Fraction(1);

/**
 * 非負餘數：a mod m 落在 [0, |m|) 內（fraction.js 的 mod 與 JS 的 % 一樣，負數時爲負）。
 * @param {Fraction} a
 * @param {Fraction} m 非零
 */
export const mod = (a, m) => {
  const r = a.mod(m);
  return r.compare(0) < 0 ? r.add(m.abs()) : r;
};

/**
 * 擴展輾轉相除：a·x + b·y = g，g = gcd(a, b) ≥ 0。
 * @param {Fraction} a 整數
 * @param {Fraction} b 整數
 */
export const extendedGcd = (a, b) => {
  let [r0, r1] = [a.abs(), b.abs()];
  let [x0, x1] = [ONE, ZERO];
  let [y0, y1] = [ZERO, ONE];
  while (!r1.equals(0)) {
    const q = r0.div(r1).floor();
    [r0, r1] = [r1, r0.sub(q.mul(r1))];
    [x0, x1] = [x1, x0.sub(q.mul(x1))];
    [y0, y1] = [y1, y0.sub(q.mul(y1))];
  }
  return {
    g: r0,
    x: a.compare(0) < 0 ? x0.neg() : x0,
    y: b.compare(0) < 0 ? y0.neg() : y0
  };
};

/**
 * 模逆元：a·u ≡ 1 (mod m)，u 在 [0, m) 內；a、m 不互質時爲 null。m = 1 時爲 0。
 * @param {Fraction} a 整數
 * @param {Fraction} m 正整數
 */
export const modInverse = (a, m) => {
  const { g, x } = extendedGcd(a, m);
  return g.equals(1) ? mod(x, m) : null;
};

/**
 * 一次同餘式 a·N ≡ c (mod m) 的全部解 N ≡ r (mod period)；無解時爲 null。
 * @param {Fraction} a 整數
 * @param {Fraction} c 整數
 * @param {Fraction} m 正整數
 */
export const solveLinearCongruence = (a, c, m) => {
  const { g, x } = extendedGcd(a, m);
  if (g.equals(0)) return c.equals(0) ? { r: ZERO, period: ONE } : null;
  if (!isInteger(c.div(g))) return null;
  const period = m.div(g);
  return { r: mod(x.mul(c.div(g)), period), period };
};

/**
 * 合併同餘式組 N ≡ rᵢ (mod mᵢ)（模數不必兩兩互質）：得 N ≡ r (mod lcm)，r 爲最小非負解；無解時爲 null。
 * @param {{ r: Fraction, m: Fraction }[]} congruences mᵢ 爲正整數
 */
export const combineCongruences = (congruences) => {
  let r = ZERO;
  let m = ONE;
  for (const item of congruences) {
    // r + m·t ≡ rᵢ (mod mᵢ) ⇒ m·t ≡ rᵢ − r (mod mᵢ)
    const t = solveLinearCongruence(m, item.r.sub(r), item.m);
    if (!t) return null;
    r = r.add(m.mul(t.r));
    m = m.mul(t.period);
    r = mod(r, m);
  }
  return { r, m };
};

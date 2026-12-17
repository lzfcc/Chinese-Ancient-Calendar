// @ts-check
// 二元一次不定方程與秦九韶調日法。原 src/Cal/congruence/origin.mjs 的 IndetermEqua1、IndetermEqua。
// 以 fraction.js 精確計算。原代碼逐一列出 n = -1, 0, 1, … 的解，次數與係數之比成正比（係數爲 0 時永不結束，
// suspected-bugs #72），現直接由同餘式求出所需的一組解。
import { CalcInputError } from "../shared/errors.js";
/** @typedef {import("fraction.js").default} Fraction */
import {
  extendedGcd,
  mod,
  modInverse,
  solveLinearCongruence,
  toBigInteger,
  toPositiveInteger
} from "../shared/number-theory.js";

const text = (/** @type {Fraction} */ x) => x.toFraction();
/** 「 + 17」「 - 17」 */
const signed = (/** @type {Fraction} */ x, plus = " + ", minus = " - ") =>
  (x.compare(0) > 0 ? plus : minus) + text(x.abs());

/**
 * 二元一次不定方程 a·x + b·y = z 的通解：x = x₀ + b′n，y = y₀ − a′n（a′、b′ 爲約去 gcd(a, b) 後的係數，
 * x₀ 爲最小的非負解）。
 * @param {number | string} aRaw 非零整數
 * @param {number | string} bRaw 非零整數
 * @param {number | string} zRaw 整數
 * @returns {{ x: string, y: string, xPrint: string, yPrint: string }} x、y 爲 n = 0 時的一組解
 */
export const IndetermEqua1 = (aRaw, bRaw, zRaw) => {
  const a = toBigInteger(aRaw);
  const b = toBigInteger(bRaw);
  const z = toBigInteger(zRaw);
  if (a.equals(0) || b.equals(0)) throw new CalcInputError("zeroCoefficient");
  const { g } = extendedGcd(a, b);
  const solution = solveLinearCongruence(a, z, b.abs());
  if (!solution) throw new CalcInputError("noSolution");
  const [a1, b1] = [a.div(g), b.div(g)];
  const x0 = solution.r;
  const y0 = z.sub(a.mul(x0)).div(b);
  return {
    x: text(x0),
    y: text(y0),
    xPrint: "x = " + text(x0) + signed(b1) + "n",
    yPrint: "y = " + text(y0) + signed(a1, " - ", " + ") + "n"
  };
};

/**
 * 秦九韶調日法的核心：由彊母 a、弱母 b 求彊率、弱率，並把日法 z 分爲 x 個彊母與 y 個弱母（a·x + b·y = z）。
 * 弱子 = b − (a 對 b 的乘率)，彊子 = (1 + a·弱子)/b，於是彊子·b − 弱子·a = 1。
 * 弱數 y 取 0 ≤ y < a 的一個（y = 0 時日法是彊母的整數倍，朔餘恰爲彊率）；彊數須非負，日法太小時無解。
 * @param {Fraction} a 彊母，大於 1
 * @param {Fraction} b 弱母，大於 1，與 a 互質
 * @param {Fraction} z 日法，正整數
 */
export const qinDecompose = (a, b, z) => {
  const inverseAB = modInverse(a, b);
  const inverseBA = modInverse(b, a);
  if (!inverseAB || !inverseBA) {
    throw new CalcInputError("notCoprime", { a: text(a), b: text(b) });
  }
  const SmallNumer = b.sub(inverseAB);
  const BigNumer = a.mul(SmallNumer).add(1).div(b);
  const y = mod(z.mul(inverseBA), a);
  const x = z.sub(b.mul(y)).div(a);
  if (x.compare(0) < 0) throw new CalcInputError("noSolution");
  return {
    BigNumer,
    SmallNumer,
    x,
    y,
    LunarFrac: BigNumer.mul(x).add(SmallNumer.mul(y))
  };
};

/**
 * 秦九韶調日法：日法 z 分爲 x 個彊母 a 與 y 個弱母 b，朔餘 = 彊子·x + 弱子·y。
 * @param {number | string} aRaw 彊母，大於 1 的整數
 * @param {number | string} bRaw 弱母，大於 1 的整數，與彊母互質
 * @param {number | string} zRaw 日法，正整數
 */
export const IndetermEqua = (aRaw, bRaw, zRaw) => {
  const a = toPositiveInteger(aRaw);
  const b = toPositiveInteger(bRaw);
  const z = toPositiveInteger(zRaw);
  for (const [value, raw] of [
    [a, aRaw],
    [b, bRaw]
  ]) {
    if (/** @type {Fraction} */ (value).compare(2) < 0) {
      throw new CalcInputError("outOfRange", {
        value: String(raw),
        min: 2,
        max: "∞"
      });
    }
  }
  const { BigNumer, SmallNumer, x, y, LunarFrac } = qinDecompose(a, b, z);
  // 通解 x = x₀ + b·n、y = y₀ − a·n，x₀ 爲最小非負解；所取的一組對應 n
  const x0 = mod(z.mul(/** @type {Fraction} */ (modInverse(a, b))), b);
  const y0 = z.sub(a.mul(x0)).div(b);
  const n = x.sub(x0).div(b);
  const xPrint =
    "【彊率】" +
    text(BigNumer) +
    "/" +
    text(a) +
    " 【彊數】" +
    text(x) +
    " = " +
    text(x0) +
    " + " +
    text(b) +
    " × " +
    text(n);
  const yPrint =
    "【弱率】" +
    text(SmallNumer) +
    "/" +
    text(b) +
    " 【弱數】" +
    text(y) +
    " = " +
    text(y0) +
    " - " +
    text(a) +
    " × " +
    text(n);
  // 前一組（x − b, y + a）：朔餘少 1
  const x2 = x.sub(b);
  const y2 = y.add(a);
  const Decompose =
    "【朔餘A】" +
    text(LunarFrac) +
    " = " +
    text(BigNumer) +
    "×" +
    text(x) +
    " + " +
    text(SmallNumer) +
    "×" +
    text(y) +
    (x2.compare(0) > 0
      ? "【朔餘B】" +
        text(LunarFrac.sub(1)) +
        " = " +
        text(BigNumer) +
        "×" +
        text(x2) +
        " + " +
        text(SmallNumer) +
        "×" +
        text(y2)
      : "") +
    " 【日法】" +
    text(z) +
    " = " +
    text(a) +
    "×" +
    text(x) +
    " + " +
    text(b) +
    "×" +
    text(y);
  return { xPrint, yPrint, Decompose, LunarFrac1: text(LunarFrac) };
};

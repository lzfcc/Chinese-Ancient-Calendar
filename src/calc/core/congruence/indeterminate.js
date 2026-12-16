// @ts-check
// 二元一次不定方程與秦九韶調日法。原 src/Cal/congruence/origin.mjs 的 IndetermEqua1、IndetermEqua。
// 普通浮點數計算；係數取整數部分。
import { GcdLcm } from "./gcd.js";
import { CongruenceModulo } from "./qiuyi.js";

/**
 * 約去 a、b、z 的公因數；z 不能被 gcd(a, b) 整除時無整數解。
 * @param {number} a
 * @param {number} b
 * @param {number} z
 * @param {string} message 無解時的錯誤信息
 */
const reduceByGcd = (a, b, z, message) => {
  const gcd = +GcdLcm(a, b).gcd;
  if (gcd > 1 && z / gcd === Math.trunc(z / gcd)) {
    return { a: a / gcd, b: b / gcd, z: z / gcd, gcd };
  }
  if (gcd > 1 && z / gcd !== Math.trunc(z / gcd)) {
    throw new Error(message);
  }
  return { a, b, z, gcd };
};

/** a、b 皆負時三者同時變號 */
const normalizeSigns = (
  /** @type {number} */ a,
  /** @type {number} */ b,
  /** @type {number} */ z
) => (a < 0 && b < 0 ? [-a, -b, -z] : [a, b, z]);

/**
 * 二元一次不定方程 a·x + b·y = z 的通解。
 * @param {number | string} aRaw
 * @param {number | string} bRaw
 * @param {number | string} zRaw
 */
export const IndetermEqua1 = (aRaw, bRaw, zRaw) => {
  let [a, b, z] = normalizeSigns(
    Math.trunc(+aRaw),
    Math.trunc(+bRaw),
    Math.trunc(+zRaw)
  );
  ({ a, b, z } = reduceByGcd(a, b, z, "不滿足有解的充要條件！"));
  // b 爲 1 時交換 a、b（結果中 x、y 對調）
  const isExchange = b === 1;
  if (isExchange) [a, b] = [b, a];
  const u = Math.trunc(+CongruenceModulo(a, b).Result);
  /** @type {number[]} */
  const x = [];
  /** @type {number[]} */
  const y = [];
  x[0] = (u * z) % b; // x≡ u * z(mod b)
  // 原代碼寫作 x * a：x 此時只有一項，數組按其唯一元素轉成數
  y[0] = -((Number(x) * a - z) / b);
  for (let n = -1; n <= y[0] / a + 2; n++) {
    x[n] = x[0] + n * b;
    y[n] = y[0] - n * a;
  }
  const xPrint =
    (isExchange ? "y = " : "x = ") +
    x[0] +
    (b > 0 ? " + " : " - ") +
    Math.abs(b) +
    "n";
  const yPrint =
    (isExchange ? "x = " : "y = ") +
    y[0] +
    (a > 0 ? " - " : " + ") +
    Math.abs(a) +
    "n";
  return { x, y, xPrint, yPrint };
};

/**
 * 秦九韶調日法：日法 z 分爲 x 個彊母 a 與 y 個弱母 b（a·x + b·y = z，0 < y < a），朔餘 = 彊子·x + 弱子·y。
 * 弱子由大衍求一求得，彊子 = (1 + a·弱子)/b。
 * @param {number | string} aRaw 彊母
 * @param {number | string} bRaw 弱母
 * @param {number | string} zRaw 日法
 */
export const IndetermEqua = (aRaw, bRaw, zRaw) => {
  let [a, b, z] = normalizeSigns(
    Math.trunc(+aRaw),
    Math.trunc(+bRaw),
    Math.trunc(+zRaw)
  );
  const SmallNumer = b - Math.trunc(+CongruenceModulo(a, b).Result);
  const BigNumer = (1 + a * SmallNumer) / b;
  let gcd = 0;
  ({ a, b, z, gcd } = reduceByGcd(
    a,
    b,
    z,
    "【秦調日法】不滿足有解的充要條件！"
  ));
  const u = Math.trunc(+CongruenceModulo(a, b).Result);
  /** @type {number[]} */
  const x = [];
  /** @type {number[]} */
  const y = [];
  x[0] = (u * z) % b; // x≡ u * z(mod b)
  // 原代碼寫作 x * a：x 此時只有一項，數組按其唯一元素轉成數
  y[0] = -((Number(x) * a - z) / b) * gcd;
  x[0] *= gcd;
  let xSpecial1 = 0;
  let ySpecial1 = 0;
  let xSpecial2 = 0;
  let ySpecial2 = 0;
  let num1 = 0;
  let num2 = 0;
  // 找 0 < y < a 的一組（彊數、弱數），以及前一組
  for (let n = -1; n <= y[0] / a + 2; n++) {
    x[n] = x[0] + n * b;
    y[n] = y[0] - n * a;
    if (y[n] < a && y[n] > 0) {
      ySpecial1 = y[n];
      ySpecial2 = y[n - 1];
      num1 = n;
      num2 = n - 1;
    }
    xSpecial1 = x[num1];
    xSpecial2 = x[num2];
  }
  const LunarFrac1 = BigNumer * xSpecial1 + SmallNumer * ySpecial1;
  const LunarFrac2 = BigNumer * xSpecial2 + SmallNumer * ySpecial2;
  const xPrint =
    "【彊率】" +
    BigNumer +
    "/" +
    a +
    " 【彊數】" +
    xSpecial1 +
    " = " +
    x[0] +
    (b > 0 ? " + " : " - ") +
    Math.abs(b) +
    " × " +
    num1;
  const yPrint =
    "【弱率】" +
    SmallNumer +
    "/" +
    b +
    " 【弱數】" +
    ySpecial1 +
    " = " +
    y[0] +
    (a > 0 ? " - " : " + ") +
    Math.abs(a) +
    " × " +
    num1;
  let Decompose = null;
  if (xSpecial1) {
    Decompose =
      "【朔餘A】" +
      LunarFrac1 +
      " = " +
      BigNumer +
      "×" +
      xSpecial1 +
      " + " +
      SmallNumer +
      "×" +
      ySpecial1 +
      (xSpecial2
        ? "【朔餘B】" +
          LunarFrac2 +
          " = " +
          BigNumer +
          "×" +
          xSpecial2 +
          " + " +
          SmallNumer +
          "×" +
          ySpecial2
        : "") +
      " 【日法】" +
      z +
      " = " +
      a +
      "×" +
      xSpecial1 +
      " + " +
      b +
      "×" +
      ySpecial1;
  }
  return { x, y, xPrint, yPrint, Decompose, LunarFrac1 };
};

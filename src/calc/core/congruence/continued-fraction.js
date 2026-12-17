// @ts-check
// 連分數與漸進分數。原 src/Cal/congruence/continued-frac.mjs（分數）與 continued-frac1.mjs（小數）。
// 兩者都以 fraction.js 精確展開（2026-12-16 起），各項與漸進分數的分子、分母都是整數字符串，不限位數。
// 參考 https://chaoli.club/index.php/2756/0
import { CalcInputError } from "../shared/errors.js";
import { Fraction } from "../shared/fraction.js";
import { toRational } from "../shared/number-theory.js";

/** 連分數項數上限：分子、分母至多 MAX_DIGITS 位時至多約 200 項，這裏只防意外 */
const MAX_TERMS = 1000;

/**
 * 簡單連分數 [a₀; a₁, a₂, …]：a₀ = floor(x)，其後每次取餘數倒數的整數部分（負數如 -3.25 = [-4; 1, 3]）。
 * 漸進分數 pᵢ/qᵢ：pᵢ = aᵢ·pᵢ₋₁ + pᵢ₋₂，qᵢ = aᵢ·qᵢ₋₁ + qᵢ₋₂（p₋₂ = 0、p₋₁ = 1，q₋₂ = 1、q₋₁ = 0）。
 * @param {Fraction} x
 */
const expand = (x) => {
  /** @type {string[]} */
  const terms = [];
  /** @type {string[]} 第 0 個爲整數，其後爲「p/q」 */
  const convergents = [];
  let [p0, p1] = [new Fraction(0), new Fraction(1)];
  let [q0, q1] = [new Fraction(1), new Fraction(0)];
  let rest = x;
  for (let i = 0; i < MAX_TERMS; i++) {
    const a = rest.floor();
    terms.push(a.toFraction());
    [p0, p1] = [p1, a.mul(p1).add(p0)];
    [q0, q1] = [q1, a.mul(q1).add(q0)];
    convergents.push(
      i === 0 ? p1.toFraction() : p1.toFraction() + "/" + q1.toFraction()
    );
    const remainder = rest.sub(a);
    if (remainder.equals(0)) return { terms, convergents };
    rest = remainder.inverse();
  }
  throw new Error(`continued fraction: more than ${MAX_TERMS} terms`);
};

/** 「漸進分數：p₀」後每行「(i) pᵢ/qᵢ」（行首全角空格） */
const convergentText = (/** @type {string[]} */ convergents) =>
  "漸進分數：" +
  convergents
    .map((c, i) => (i === 0 ? c : "\u3000(" + i + ") " + c) + "\n")
    .join("");

/**
 * 分數 a/b 的連分數與各漸進分數。
 * @param {number | string} a 分子（可爲小數）
 * @param {number | string} b 分母，不能爲 0
 * @returns {{ z: string[], zPrint: string, Result: string }}
 */
export const ContinuedFrac = (a, b) => {
  const numer = toRational(a);
  const denom = toRational(b);
  if (denom.equals(0)) throw new CalcInputError("zeroDenominator");
  const { terms, convergents } = expand(numer.div(denom));
  return {
    z: terms,
    zPrint: a + "/" + b + " = [" + terms + "]",
    Result: convergentText(convergents)
  };
};

/**
 * 小數的連分數與各漸進分數。
 * @param {number | string} xRaw 十進制小數，如 "3.14159265358979"
 * @returns {{ ansPrint: string, ans: string[], step: string }}
 */
export const ContinuedFrac1 = (xRaw) => {
  const x = toRational(xRaw);
  const { terms, convergents } = expand(x);
  return {
    ansPrint: String(xRaw).trim() + " = [" + terms + "]",
    ans: terms,
    step: convergentText(convergents)
  };
};

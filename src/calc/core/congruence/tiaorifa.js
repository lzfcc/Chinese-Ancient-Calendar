// @ts-check
// 調日法：已知彊率、朔餘與日法，求彊弱之數。原 src/Cal/congruence/denom.mjs。
// 出處：《李銳、顧觀光調日法工作述評》，《自然科學史研究》1987(2)；李繼閔《再評清代學者的調日法研究》；陳久金《調日法研究》。
// 以 fraction.js 精確計算（原代碼用普通浮點數比較大小、朔餘至多兩位小數）。
import { CalcInputError } from "../shared/errors.js";
import {
  Fraction,
  denominator,
  relation,
  valueText
} from "../shared/fraction.js";
import {
  modInverse,
  toPositiveInteger,
  toRational
} from "../shared/number-theory.js";

/** 累彊弱法的步數上限（每步列出一個漸進分數） */
export const MAX_TIAORIFA_STEPS = 10000;

const text = (/** @type {Fraction} */ x) => x.toFraction();

/**
 * @param {number | string} aRaw 朔餘（可有小數）
 * @param {number | string} bRaw 日法（可有小數）
 * @param {number | string} BigNumerRaw 彊子
 * @param {number | string} BigDenomRaw 彊母，大於 1，與彊子互質
 */
export const DecomposePrimeFactor = (aRaw, bRaw, BigNumerRaw, BigDenomRaw) => {
  const BigNumer = toPositiveInteger(BigNumerRaw);
  const BigDenom = toPositiveInteger(BigDenomRaw);
  if (BigDenom.compare(2) < 0) {
    throw new CalcInputError("outOfRange", {
      value: String(BigDenomRaw),
      min: 2,
      max: "∞"
    });
  }
  // 已知彊率，以大衍求一術求弱率：彊子·弱母 − 彊母·弱子 = 1
  const SmallDenom = modInverse(BigNumer, BigDenom);
  if (!SmallDenom) {
    throw new CalcInputError("notCoprime", {
      a: String(BigNumerRaw),
      b: String(BigDenomRaw)
    });
  }
  const SmallNumer = BigNumer.mul(SmallDenom).sub(1).div(BigDenom);
  const bigRatio = BigNumer.div(BigDenom);
  const smallRatio = SmallNumer.div(SmallDenom);
  const SmallPrint =
    "弱率 " +
    text(SmallNumer) +
    "/" +
    text(SmallDenom) +
    " " +
    relation(smallRatio);

  const lunar = toRational(aRaw);
  const denom = toRational(bRaw);
  if (denom.compare(0) <= 0) {
    throw new CalcInputError("notPositive", { value: String(bRaw) });
  }
  const ratio = lunar.div(denom);
  if (ratio.compare(bigRatio) > 0) throw new CalcInputError("aboveBigRatio");
  if (ratio.compare(smallRatio) < 0)
    throw new CalcInputError("belowSmallRatio");
  // 朔餘、日法有小數時同乘一數，化爲整數
  const scale = denominator(lunar).lcm(denominator(denom));
  const a = lunar.mul(scale);
  const b = denom.mul(scale);
  const gcd = a.gcd(b);

  const value = (/** @type {Fraction} */ m1, /** @type {Fraction} */ m2) =>
    BigNumer.mul(m1).add(SmallNumer.mul(m2));
  const row = (/** @type {Fraction} */ m1, /** @type {Fraction} */ m2) => {
    const x1 = value(m1, m2);
    const y1 = BigDenom.mul(m1).add(SmallDenom.mul(m2));
    return [
      text(x1) +
        " = " +
        text(BigNumer) +
        "×" +
        text(m1) +
        " + " +
        text(SmallNumer) +
        "×" +
        text(m2),
      text(y1) +
        " = " +
        text(BigDenom) +
        "×" +
        text(m1) +
        " + " +
        text(SmallDenom) +
        "×" +
        text(m2),
      valueText(x1.div(y1))
    ];
  };

  // 李銳「有日法求彊弱」：只需日法。弱數取小於彊母者，彊數 = (日法 − 弱母·弱數)/彊母
  const K = /** @type {Fraction} */ (modInverse(SmallDenom, BigDenom));
  const M2_2 = b.mod(BigDenom).mul(K).mod(BigDenom);
  const M1_2 = b.sub(SmallDenom.mul(M2_2)).div(BigDenom);

  // 陳久金調日法公式：顧觀光用輾轉相減，化簡後就是此式
  const M1_3 = a.mul(SmallDenom).sub(b.mul(SmallNumer));
  const M2_3 = b.mul(BigNumer).sub(a.mul(BigDenom));

  // 李銳「累彊弱之數」：在弱率（左）與彊率（右）之間反覆取子加子、母加母的中間分數（Stern–Brocot），
  // 小於朔餘/日法則代替左邊，否則代替右邊，直到等於朔餘/日法。步數不超過約化後的彊數與弱數之和。
  const steps = M1_3.add(M2_3).div(gcd);
  if (steps.compare(MAX_TIAORIFA_STEPS) > 0) {
    throw new CalcInputError("tooManySteps", { max: MAX_TIAORIFA_STEPS });
  }
  let [R1, R2] = [new Fraction(1), new Fraction(0)];
  let [L1, L2] = [new Fraction(0), new Fraction(1)];
  let [M1_1, M2_1] = ratio.equals(bigRatio)
    ? [R1, R2]
    : ratio.equals(smallRatio)
      ? [L1, L2]
      : [new Fraction(1), new Fraction(1)];
  /** @type {string[]} */
  const nodes = [];
  const mediant = () =>
    value(M1_1, M2_1).div(BigDenom.mul(M1_1).add(SmallDenom.mul(M2_1)));
  while (!mediant().equals(ratio)) {
    nodes.push(
      "(" +
        (nodes.length + 1) +
        ") " +
        text(value(M1_1, M2_1)) +
        "/" +
        text(BigDenom.mul(M1_1).add(SmallDenom.mul(M2_1))) +
        "\n"
    );
    if (mediant().compare(ratio) < 0) [L1, L2] = [M1_1, M2_1];
    else [R1, R2] = [M1_1, M2_1];
    [M1_1, M2_1] = [L1.add(R1), L2.add(R2)];
  }
  nodes.push(
    "(" +
      (nodes.length + 1) +
      ") " +
      text(value(M1_1, M2_1)) +
      "/" +
      text(BigDenom.mul(M1_1).add(SmallDenom.mul(M2_1))) +
      "\n"
  );

  const Result = [
    { title: "李銳有日法求彊弱", data: row(M1_2, M2_2) },
    { title: "顧觀光-陳久金", data: row(M1_3, M2_3) },
    { title: "李銳累彊弱數", data: row(M1_1, M2_1) }
  ];
  const Foot =
    "最大公因數：" + text(gcd) + "。累彊弱法各漸進分數：\n" + nodes.join("");
  return { SmallPrint, Result, Foot };
};

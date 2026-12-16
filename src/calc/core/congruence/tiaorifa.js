// @ts-check
// 調日法：已知彊率、朔餘與日法，求彊弱之數。原 src/Cal/congruence/denom.mjs。
// 出處：《李銳、顧觀光調日法工作述評》，《自然科學史研究》1987(2)；李繼閔《再評清代學者的調日法研究》；陳久金《調日法研究》。
import { GcdLcm } from "./gcd.js";
import { CongruenceModulo } from "./qiuyi.js";

/**
 * @param {number | string} aRaw 朔餘
 * @param {number | string} bRaw 日法
 * @param {number | string} BigNumerRaw 彊子
 * @param {number | string} BigDenomRaw 彊母
 */
export const DecomposePrimeFactor = (aRaw, bRaw, BigNumerRaw, BigDenomRaw) => {
  // 已知彊率，以大衍求一術求弱率
  const Small = CongruenceModulo(BigNumerRaw, BigDenomRaw);
  const SmallNumer = +Small.SmallNumer;
  const SmallDenom = +Small.Result;
  const SmallPrint =
    "弱率 " +
    SmallNumer +
    "/" +
    SmallDenom +
    " ≈ " +
    parseFloat((SmallNumer / SmallDenom).toPrecision(12));
  let a = +aRaw;
  let b = +bRaw;
  const BigNumer = +BigNumerRaw;
  const BigDenom = +BigDenomRaw;
  if (a / b > BigNumer / BigDenom) {
    throw new Error("大於彊率，無法求解！");
  } else if (a / b < SmallNumer / SmallDenom && a / b > 0) {
    throw new Error("小於弱率，無法求解！");
  }
  // 朔餘有小數時放大成整數：一位乘 10，兩位乘 100（更多位不處理）
  if (Math.trunc(a) !== a) {
    a *= 10;
    b *= 10;
    if (Math.trunc(a) !== a) {
      a *= 10;
      b *= 10;
    }
  }
  const gcd = GcdLcm(a, b).gcd;
  const format = (
    /** @type {number} */ x1,
    /** @type {number} */ y1,
    /** @type {number} */ m1,
    /** @type {number} */ m2
  ) => [
    x1 + " = " + BigNumer + "×" + m1 + " + " + SmallNumer + "×" + m2,
    y1 + " = " + BigDenom + "×" + m1 + " + " + SmallDenom + "×" + m2
  ];

  // 李銳「有日法求彊弱」：只需日法。弱數須小於彊母，否則解不出來（日法積分太多）
  const K = CongruenceModulo(SmallDenom, BigDenom);
  const J1 = +K.Result * SmallDenom;
  const N1 = SmallDenom * BigDenom;
  const tmp1 = ((b % BigDenom) * J1) % N1;
  const M2_2 = tmp1 / SmallDenom;
  const M1_2 = (b - tmp1) / BigDenom;
  const a1_2 = BigNumer * M1_2 + SmallNumer * M2_2;
  const b1_2 = BigDenom * M1_2 + SmallDenom * M2_2;

  // 陳久金調日法公式：顧觀光用輾轉相減，化簡後就是此式
  const M1_3 = a * SmallDenom - b * SmallNumer;
  const M2_3 = b * BigNumer - a * BigDenom;
  const a1_3 = BigNumer * M1_3 + SmallNumer * M2_3;
  const b1_3 = BigDenom * M1_3 + SmallDenom * M2_3;

  // 李銳「累彊弱之數」：在彊率與弱率之間反覆取中（Stern–Brocot），直到分母達到日法
  // | 弱母      強母 |
  // | 弱子      強子 |
  // |  0       強率 |
  // | 弱率       0  |
  let R1 = 1;
  let R2 = 0;
  let L1 = 0;
  let L2 = 1;
  let M1_1 = R1 + L1;
  let M2_1 = R2 + L2;
  let a1_1 = 0;
  let b1_1 = 0;
  let Node = "";
  // 原代碼寫作 if (gcd !== 1)：gcd 是字符串，判斷恆真，總是約分（除以 1 不改變結果）
  a /= +gcd;
  b /= +gcd;
  const value = (/** @type {number} */ m1, /** @type {number} */ m2) =>
    (BigNumer * m1 + SmallNumer * m2) / (BigDenom * m1 + SmallDenom * m2);
  for (let i = 1; b1_1 < b; i++) {
    if (value(M1_1, M2_1) < parseFloat((a / b).toPrecision(14))) {
      // 棄左行
      L1 = M1_1;
      L2 = M2_1;
    } else {
      // 棄右行
      R1 = M1_1;
      R2 = M2_1;
    }
    M1_1 = L1 + R1;
    M2_1 = L2 + R2; // L M 順序一定不能反！！！
    a1_1 = BigNumer * M1_1 + SmallNumer * M2_1;
    b1_1 = BigDenom * M1_1 + SmallDenom * M2_1;
    Node += "(" + i + ") " + a1_1 + "/" + b1_1 + "\n";
  }
  const Result = [
    {
      title: "李銳有日法求彊弱",
      data: [
        ...format(a1_2, b1_2, M1_2, M2_2),
        parseFloat((a1_2 / b1_2).toPrecision(12))
      ]
    },
    {
      title: "顧觀光-陳久金",
      data: [
        ...format(a1_3, b1_3, M1_3, M2_3),
        parseFloat((a1_3 / b1_3).toPrecision(12))
      ]
    },
    {
      title: "李銳累彊弱數",
      data: [
        ...format(a1_1, b1_1, M1_1, M2_1),
        parseFloat((a1_1 / b1_1).toPrecision(12))
      ]
    }
  ];
  const Foot = "最大公因數：" + gcd + "。累彊弱法各漸進分數：\n" + Node;
  return { SmallPrint, Result, Foot };
};

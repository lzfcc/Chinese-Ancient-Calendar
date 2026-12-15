// @ts-check
// 招差術（垛積招差、等間距與不等間距內插）與晷長定冬夏至。原 src/Cal/equation/sn.mjs 的高精度版本
// （Interpolate1_big 等）；界面只用高精度版本，舊代碼中的浮點版本仍供 src/Cal 的天文模塊使用。
// 運算全用 Decimal，步驟與原代碼逐一對應：Decimal 運算的先後與合併方式不同，末位就可能不同。
import { big } from "../../../Cal/parameter/functions.mjs";
import { triangularSum, triangularTerm } from "./series.js";
import {
  CalcInputError,
  checkNumberList,
  toFiniteNumber
} from "../shared/errors.js";

/** 列表的項數上限（防止計算過久；界面另有限制） */
const MAX_ITEMS = 50;
/** 二分、三分法的迭代上限：有限輸入約 70 步收斂，超過卽是程序錯誤 */
const MAX_ITERATIONS = 1000;

/** @typedef {import("decimal.js").default} Decimal */

/**
 * 招差術：已知 f(1), f(2), …, f(p+1)（逐項之值），用三角垛各差求 f(n) 及前 n 項和。
 * 例：3³ + 4³ + 5³ + … 的第 n 項 f(n) = (n+2)³。出處：朱世傑《四元玉鑑》「如象招數」。
 * 第三個參數只爲與舊接口兼容，恆用高精度。
 * @param {number | string} nRaw 所求項（可爲小數）
 * @param {(number | string)[]} initial 前 p+1 項
 */
export const Interpolate1 = (nRaw, initial) => {
  toFiniteNumber(nRaw);
  checkNumberList(initial, 1, MAX_ITEMS);
  const n = big(nRaw);
  const n1 = Math.floor(Number(n));
  const p = initial.length - 1;
  // 校驗保證至少一項，循環至少執行一次
  let S = big(0);
  let S1 = big(0);
  let S2 = big(0);
  let S4 = big(0);
  /** @type {Decimal[]} */
  const delta = [];
  // 第 i 項的各階差：逐項減去低階差乘以三角垛的對應項
  const sumTo = (/** @type {Decimal} */ m, /** @type {number} */ i) =>
    big(triangularSum(m, i).toString()).mul(delta[i]);
  for (let i = 0; i <= p; i++) {
    delta[i] = big(initial[i]);
    for (let l = 0; l < i; l++) {
      delta[i] = big(delta[i]).sub(
        big(delta[l]).mul(triangularTerm(i - l + 1, l))
      );
    }
    S2 = S2.add(sumTo(big.sub(n1 - 1, i), i));
    S1 = S1.add(sumTo(big.sub(n1, i), i));
    S4 = S4.add(sumTo(big.sub(big.sub(n, 1), i), i));
    S = S.add(sumTo(big.sub(n, i), i));
  }
  const y1 = S1.sub(S2);
  const y = Number(S.sub(S4));
  // 一階及以上的差（零階差卽首項，不列）
  const differences = delta.map((d) => Number(d.toString())).slice(1);
  const integral = n1 === Number(n);
  const Print =
    `差分 = ${differences}\nsum (${n}) = ${S.toNumber()}` +
    (integral ? "" : `\nsum (${n1}) = ${S1}`) +
    `\nf (${n}) = ${y}` +
    (integral ? "" : `\nf (${n1}) = ${y1}`);
  return { Print, S, delta: differences, delta1: differences[0], y };
};

/**
 * 已知各階差求 f(n)：f(n) = f0 + Δ₁·n + Δ₂·n(n−1)/2! + …（招差術的另一種寫法）。
 * 第四個參數只爲與舊接口兼容，恆用高精度。
 * @param {number | string} n 所求項（0 起）
 * @param {number | string} f0 首項
 * @param {(number | string)[]} delta 一階、二階……差
 */
export const Interpolate2 = (n, f0, delta) => {
  [n, f0].forEach(toFiniteNumber);
  checkNumberList(delta, 1, MAX_ITEMS);
  const p = delta.length;
  // term[i] = n(n−1)…(n−i)/(i+1)!
  const term = [big(n)];
  let y = big(0);
  for (let i = 1; i < p; i++) {
    term[i] = term[i - 1]
      .mul(big.sub(n, i)) // 原生减法会引入浮点误差（2.3 - 1 = 1.2999999999999998）
      .div(i + 1);
  }
  for (let i = 0; i < p; i++) {
    y = y.add(big(delta[i]).mul(term[i]));
  }
  const y0 = y.add(f0).toNumber();
  const yPrint = `f (${n}) = ${f0} + ${y.toNumber()} = ${y0}`;
  return { y0, yPrint };
};

/**
 * 不等間距內插（拉格朗日）：f(n) = Σ yᵢ·Π_{j≠i} (n − xⱼ)/(xᵢ − xⱼ)。
 * 第三個參數只爲與舊接口兼容，恆用高精度。
 * @param {number | string | Decimal} n
 * @param {[number | string, number | string][]} points [x, y] 點對
 * @returns {{ Print: string, f: Decimal }}
 */
export const Interpolate3 = (n, points) => {
  toFiniteNumber(n);
  checkPoints(points);
  return lagrange(n, points);
};

/**
 * 內插點：至少一點，每點兩個有限的數，x 互不相同（否則除以零）。
 * @param {unknown} points
 */
const checkPoints = (points) => {
  if (!Array.isArray(points)) throw new CalcInputError("notList");
  if (points.length < 1) throw new CalcInputError("tooFewItems", { min: 1 });
  if (points.length > MAX_ITEMS) {
    throw new CalcInputError("tooManyItems", { max: MAX_ITEMS });
  }
  const seen = new Set();
  for (const point of points) {
    if (!Array.isArray(point) || point.length !== 2) {
      throw new CalcInputError("notList");
    }
    const x = toFiniteNumber(point[0]);
    toFiniteNumber(point[1]);
    if (seen.has(x)) throw new CalcInputError("duplicatePoint", { value: x });
    seen.add(x);
  }
};

/**
 * 拉格朗日內插（不校驗）。
 * @param {number | string | Decimal} n
 * @param {[number | string, number | string][]} points
 * @returns {{ Print: string, f: Decimal }}
 */
const lagrange = (n, points) => {
  const x = points.map((point) => point[0]);
  const y = points.map((point) => point[1]);
  let f = big(0);
  for (let i = 0; i < x.length; i++) {
    let basis = big(1);
    for (let j = 0; j < x.length; j++) {
      if (i !== j) basis = basis.mul(big.sub(n, x[j]).div(big.sub(x[i], x[j])));
    }
    f = f.add(big(y[i]).mul(basis));
  }
  const Print = `f (${n}) = ${parseFloat((+f.toFixed(15)).toPrecision(14))}`;
  return { Print, f };
};

/** 三分法的終止寬度與求導步長 */
const EPS = ".00000000000000000001";

/**
 * 三次測晷定冬至（或夏至）：過 (d₁, l₁)、(d₂, l₂)、(d₃, l₃) 作二次內插，用三分法求極值所在的日。
 * 中間晷長比兩端都短時求最小值（夏至），否則求最大值（冬至）（author-review R23）。
 * @param {(number | string)[]} List [d₁, l₁, d₂, l₂, d₃, l₃]
 */
export const MeasureSols = (List) => {
  if (!Array.isArray(List) || List.length !== 6) {
    throw new CalcInputError("measureSolsInput");
  }
  const [d1, l1, d2, l2, d3, l3] = List.map(toFiniteNumber);
  // 首末日數相同（相差不超過三分法的終止寬度）時區間退化（原代碼拋 TypeError，suspected-bugs #69）
  if (big.sub(d1, d3).abs().lte(EPS)) throw new CalcInputError("sameEndDays");
  const points = /** @type {[number, number][]} */ ([
    [d1, l1],
    [d2, l2],
    [d3, l3]
  ]);
  // 二分写法（fl < fr 时移动 r）要求 l 为较晚的日数、r 为较早的日数
  let l = big(Math.max(d1, d3));
  let r = big(Math.min(d1, d3));
  const isSummer = l2 < l1 && l2 < l3;
  let mid = l.add(r).div(2);
  for (let step = 0; r.sub(l).abs().gt(EPS); step++) {
    if (step >= MAX_ITERATIONS)
      throw new Error("MeasureSols: ternary search did not converge");
    mid = l.add(r).div(2);
    const fl = lagrange(mid.sub(EPS), points).f;
    const fr = lagrange(mid.add(EPS), points).f;
    if (isSummer ? fl.gt(fr) : fl.lt(fr)) r = mid;
    else l = mid;
  }
  const f = lagrange(mid, points).f.toNumber();
  return {
    f,
    Print: `f (${mid.toNumber()}) = ${f}`
  };
};

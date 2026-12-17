// @ts-check
// 招差術（垛積招差、等間距與不等間距內插）與晷長定冬夏至。原 src/Cal/equation/sn.mjs 的高精度版本
// （Interpolate1_big 等）；舊代碼中的浮點版本仍供 src/Cal 的天文模塊使用。
// 只有加減乘除，用 fraction.js 精確計算；結果最多顯示 20 位小數，寫不盡的四捨五入並標「≈」（shared/fraction.js）。
import { triangularSum, triangularTerm } from "./series.js";
import { CalcInputError } from "../shared/errors.js";
import { checkNumberList, toFiniteNumber } from "../shared/input.js";
import {
  Fraction,
  decimalText,
  isExactText,
  relation,
  toFraction,
  valueText
} from "../shared/fraction.js";

/** 列表的項數上限（防止計算過久；界面另有限制） */
export const MAX_ITEMS = 50;

/**
 * 一行中列出的各值都寫得盡時用「=」，否則整行用一個「≈」，不在各項前分別標。
 * @param {Fraction[]} values
 */
const sign = (values) => (values.every(isExactText) ? "=" : "≈");

/**
 * 招差術：已知 f(1), f(2), …, f(p+1)（逐項之值），用三角垛各差求 f(n) 及前 n 項和。
 * 例：3³ + 4³ + 5³ + … 的第 n 項 f(n) = (n+2)³。出處：朱世傑《四元玉鑑》「如象招數」。
 * 第三個參數只爲與舊接口兼容（舊代碼用來選高精度版本），不再使用。
 * @param {number | string} nRaw 所求項（可爲小數）
 * @param {(number | string)[]} initial 前 p+1 項
 */
export const Interpolate1 = (nRaw, initial) => {
  toFiniteNumber(nRaw);
  checkNumberList(initial, 1, MAX_ITEMS);
  const n = toFraction(nRaw);
  // 保持分數：轉成 number 時大於 2^53 的整數會失真
  const n1 = n.floor();
  const p = initial.length - 1;
  // 各階差：第 i 項減去低階差乘以三角垛的對應項
  /** @type {Fraction[]} */
  const delta = [];
  for (let i = 0; i <= p; i++) {
    delta[i] = toFraction(initial[i]);
    for (let l = 0; l < i; l++) {
      delta[i] = delta[i].sub(delta[l].mul(triangularTerm(i - l + 1, l)));
    }
  }
  /** 前 m 項之和 Σ Δᵢ·S_i(m − i) */
  const sumTo = (/** @type {Fraction} */ m) =>
    delta.reduce(
      (sum, d, i) => sum.add(triangularSum(m.sub(i), i).mul(d)),
      new Fraction(0)
    );
  const S = sumTo(n);
  const S1 = sumTo(n1);
  const y = S.sub(sumTo(n.sub(1)));
  const y1 = S1.sub(sumTo(n1.sub(1)));
  // 一階及以上的差（零階差卽首項，不列）
  const differences = delta.slice(1);
  const integral = n.equals(n1);
  const nText = valueText(n);
  const Print =
    `差分 ${sign(differences)} ${differences.map(decimalText)}\nsum (${nText}) ${relation(S)}` +
    (integral ? "" : `\nsum (${n1.toFraction()}) ${relation(S1)}`) +
    `\nf (${nText}) ${relation(y)}` +
    (integral ? "" : `\nf (${n1.toFraction()}) ${relation(y1)}`);
  return {
    Print,
    S: decimalText(S),
    delta: differences.map(decimalText),
    delta1: differences.length ? decimalText(differences[0]) : undefined,
    y: decimalText(y)
  };
};

/**
 * 已知各階差求 f(n)：f(n) = f0 + Δ₁·n + Δ₂·n(n−1)/2! + …（招差術的另一種寫法）。
 * 第四個參數只爲與舊接口兼容，不再使用。
 * @param {number | string} nRaw 所求項（0 起）
 * @param {number | string} f0 首項
 * @param {(number | string)[]} delta 一階、二階……差
 */
export const Interpolate2 = (nRaw, f0, delta) => {
  [nRaw, f0].forEach(toFiniteNumber);
  checkNumberList(delta, 1, MAX_ITEMS);
  const n = toFraction(nRaw);
  // term[i] = n(n−1)…(n−i)/(i+1)!
  const term = [n];
  for (let i = 1; i < delta.length; i++) {
    term[i] = term[i - 1].mul(n.sub(i)).div(i + 1);
  }
  const y = delta.reduce(
    (sum, d, i) => sum.add(toFraction(d).mul(term[i])),
    new Fraction(0)
  );
  const first = toFraction(f0);
  const y0 = y.add(first);
  // 兩項都寫得盡時和也寫得盡，用「=」；否則整個算式用「≈」（四捨五入後的兩項相加未必等於四捨五入後的和）
  const s = sign([first, y]);
  const yPrint = `f (${valueText(n)}) ${s} ${decimalText(first)} + ${decimalText(y)} ${s} ${decimalText(y0)}`;
  return { y0: decimalText(y0), yPrint };
};

/**
 * 不等間距內插（拉格朗日）：f(n) = Σ yᵢ·Π_{j≠i} (n − xⱼ)/(xᵢ − xⱼ)。
 * 第三個參數只爲與舊接口兼容，不再使用。
 * @param {number | string} n
 * @param {[number | string, number | string][]} points [x, y] 點對
 * @returns {{ Print: string, f: string }}
 */
export const Interpolate3 = (n, points) => {
  toFiniteNumber(n);
  checkPoints(points);
  const f = lagrange(
    toFraction(n),
    points.map(([x, y]) => [toFraction(x), toFraction(y)])
  );
  const Print = `f (${valueText(toFraction(n))}) ${relation(f)}`;
  return { Print, f: decimalText(f) };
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
    toFiniteNumber(point[0]);
    toFiniteNumber(point[1]);
    // 按精確值判重：轉成 number 會把 2^53 與 2^53 + 1 當作同一點
    const x = toFraction(point[0]).toFraction();
    if (seen.has(x)) throw new CalcInputError("duplicatePoint", { value: x });
    seen.add(x);
  }
};

/**
 * 拉格朗日內插（不校驗）。
 * @param {Fraction} n
 * @param {[Fraction, Fraction][]} points
 */
const lagrange = (n, points) =>
  points.reduce((sum, [xi, yi], i) => {
    const basis = points.reduce(
      (product, [xj], j) =>
        i === j ? product : product.mul(n.sub(xj)).div(xi.sub(xj)),
      new Fraction(1)
    );
    return sum.add(yi.mul(basis));
  }, new Fraction(0));

/**
 * @param {Fraction} x
 * @param {Fraction} y
 * @returns {[string, string]}
 */
const coordinateText = (x, y) => [decimalText(x), decimalText(y)];

/**
 * 三次測晷定冬至（或夏至）：過 (d₁, l₁)、(d₂, l₂)、(d₃, l₃) 作二次內插，求首末兩日之間晷長最長（冬至）或最短（夏至）的日。
 * 中間晷長比兩端都短時求最小值（夏至），否則求最大值（冬至）（author-review R23）。
 * 舊代碼用三分法逼近；二次式的極值點有公式，這裏直接精確求出。
 * 內插式寫成牛頓形式 f(x) = l₁ + c₁(x − d₁) + c₂(x − d₁)(x − d₂)，極值點 x* = (d₁ + d₂)/2 − c₁/(2c₂)。
 * 極值點不在首末兩日之間、或二次項爲 0（三點共線）時，取晷長較長（冬至）或較短（夏至）的一端，相等時取較早的一端。
 * @param {(number | string)[]} List [d₁, l₁, d₂, l₂, d₃, l₃]
 */
export const MeasureSols = (List) => {
  if (!Array.isArray(List) || List.length !== 6) {
    throw new CalcInputError("measureSolsInput");
  }
  List.forEach(toFiniteNumber);
  const [d1, l1, d2, l2, d3, l3] = List.map(toFraction);
  // 首末日數相同時區間退化（suspected-bugs #69）；中間一日與首末相同時無法內插
  if (d1.equals(d3)) throw new CalcInputError("sameEndDays");
  if (d2.equals(d1) || d2.equals(d3)) {
    throw new CalcInputError("duplicatePoint", { value: decimalText(d2) });
  }
  /** @type {[Fraction, Fraction][]} */
  const points = [
    [d1, l1],
    [d2, l2],
    [d3, l3]
  ];
  const isSummer = l2.lt(l1) && l2.lt(l3);
  /** 是否比 b 更合所求（冬至取較長，夏至取較短） */
  const better = (/** @type {Fraction} */ a, /** @type {Fraction} */ b) =>
    isSummer ? a.lt(b) : a.gt(b);
  const early = d1.lt(d3) ? d1 : d3;
  const late = d1.lt(d3) ? d3 : d1;
  let day = better(lagrange(late, points), lagrange(early, points))
    ? late
    : early;
  const c1 = l2.sub(l1).div(d2.sub(d1));
  const c2 = l3.sub(l2).div(d3.sub(d2)).sub(c1).div(d3.sub(d1));
  // 開口向下（c₂ < 0）時極值爲最大值，合冬至；開口向上合夏至
  if (!c2.equals(0) && (isSummer ? c2.gt(0) : c2.lt(0))) {
    const vertex = d1
      .add(d2)
      .div(2)
      .sub(c1.div(c2.mul(2)));
    if (vertex.gt(early) && vertex.lt(late)) day = vertex;
  }
  const f = lagrange(day, points);
  const observations = points.map(([x, y]) => coordinateText(x, y));
  const curve = Array.from({ length: 41 }, (_, index) => {
    const x = early.add(late.sub(early).mul(index).div(40));
    return coordinateText(x, lagrange(x, points));
  });
  return {
    f: decimalText(f),
    Print: `f (${valueText(day)}) ${relation(f)}`,
    plot: {
      observations,
      curve,
      extremum: coordinateText(day, f)
    }
  };
};

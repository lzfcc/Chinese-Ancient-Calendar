// @ts-check
// 高次方程數值求根（二分法，Decimal 64 位精度）。原 src/Cal/equation/high.mjs。
import { big } from "../../../Cal/parameter/functions.mjs";
import { CalcInputError } from "../shared/errors.js";
import { fromDecimal } from "../shared/fraction.js";
import { checkNumberList, toFiniteNumber } from "../shared/input.js";

/** 係數個數上限（防止計算過久；界面另有限制） */
export const MAX_COEFFICIENTS = 50;
/** 二分法迭代上限：估根在 ±1e300 以內時約 1200 步收斂，超過卽是程序錯誤 */
const MAX_ITERATIONS = 5000;

/** @typedef {import("decimal.js").default} Decimal */

/** 二分法的終止寬度 */
const TOLERANCE = 1e-62;

/** @param {number | string} value */
const decimal = (value) => big(String(value).trim());

/**
 * 秦九韶算法（霍納法）求多項式的值。
 * @param {Decimal} x
 * @param {(number | string)[]} coefficients
 * @returns {Decimal}
 */
const evaluateCoefficients = (x, coefficients) => {
  let ans = big(0);
  for (let i = 0; i < coefficients.length; i++) {
    ans = ans.mul(x).add(decimal(coefficients[i]));
  }
  return ans;
};

/**
 * 在多項式已知變號的區間內二分求根。
 * @param {Decimal} lower
 * @param {Decimal} upper
 * @param {Decimal} lowerValue
 * @param {(number | string)[]} coefficients
 * @param {string} functionName
 */
const bisectRoot = (lower, upper, lowerValue, coefficients, functionName) => {
  for (let step = 0; upper.sub(lower).gt(TOLERANCE); step++) {
    if (step >= MAX_ITERATIONS)
      throw new Error(`${functionName}: bisection did not converge`);
    const mid = lower.add(upper).div(2);
    if (mid.eq(lower) || mid.eq(upper)) break;
    const midValue = evaluateCoefficients(mid, coefficients);
    if (midValue.eq(0)) return mid;
    if (midValue.mul(lowerValue).lt(0)) {
      upper = mid;
    } else {
      lower = mid;
      lowerValue = midValue;
    }
  }
  return upper;
};

/**
 * 將多項式按導數的實根分段；每段內單調，變號處至多有一根。
 * @param {Decimal} lower
 * @param {Decimal} upper
 * @param {(number | string)[]} inputCoefficients
 * @returns {Decimal[]}
 */
const polynomialRootsInRange = (lower, upper, inputCoefficients) => {
  const coefficients = inputCoefficients.map(decimal);
  while (coefficients.length > 1 && coefficients[0].eq(0)) coefficients.shift();
  const degree = coefficients.length - 1;

  if (degree === 0) return coefficients[0].eq(0) ? [lower] : [];
  if (degree === 1) {
    const root = coefficients[1].neg().div(coefficients[0]);
    return root.gte(lower) && root.lte(upper) ? [root] : [];
  }

  const derivative = coefficients
    .slice(0, -1)
    .map((coefficient, index) => coefficient.mul(degree - index).toString());
  const criticalPoints = polynomialRootsInRange(lower, upper, derivative);
  const sortedPoints = [lower, ...criticalPoints, upper].sort((a, b) =>
    a.cmp(b)
  );
  const points = sortedPoints.filter(
    (point, index) => index === 0 || !point.eq(sortedPoints[index - 1])
  );
  const coefficientTexts = coefficients.map((coefficient) =>
    coefficient.toString()
  );
  const roots = [];
  const values = points.map((point) =>
    evaluateCoefficients(point, coefficientTexts)
  );

  for (let index = 0; index < points.length; index++) {
    if (values[index].eq(0)) roots.push(points[index]);
    if (
      index < points.length - 1 &&
      values[index].mul(values[index + 1]).lt(0)
    ) {
      roots.push(
        bisectRoot(
          points[index],
          points[index + 1],
          values[index],
          coefficientTexts,
          "HighEqua1InRange"
        )
      );
    }
  }
  const sortedRoots = roots.sort((a, b) => a.cmp(b));
  return sortedRoots.filter(
    (root, index) => index === 0 || !root.eq(sortedRoots[index - 1])
  );
};

/** @typedef {ReturnType<typeof fromDecimal>} Fraction */

/** @param {Fraction[]} dividend @param {Fraction[]} divisor */
const dividePolynomial = (dividend, divisor) => {
  const remainder = [...dividend];
  const quotient = [];
  for (let offset = 0; offset <= dividend.length - divisor.length; offset++) {
    const factor = remainder[offset].div(divisor[0]);
    quotient.push(factor);
    if (factor.equals(0)) continue;
    for (let j = 1; j < divisor.length; j++)
      remainder[offset + j] = remainder[offset + j].sub(factor.mul(divisor[j]));
  }
  const tail = remainder.slice(quotient.length);
  const first = tail.findIndex((value) => !value.equals(0));
  return { quotient, remainder: first < 0 ? [] : tail.slice(first) };
};

/** @param {Fraction[]} coefficients */
const primitivePolynomial = (coefficients) => {
  const content = coefficients.reduce((gcd, value) => gcd.gcd(value));
  return coefficients.map((value) => value.div(content));
};

/** @param {Fraction[]} a @param {Fraction[]} b */
const integerRemainder = (a, b) => {
  let tail = a;
  while (tail.length >= b.length) {
    const lead = tail[0];
    tail = tail.slice(1).map((value, i) => {
      const scaled = value.mul(b[0]);
      return i + 1 < b.length ? scaled.sub(lead.mul(b[i + 1])) : scaled;
    });
    const first = tail.findIndex((value) => !value.equals(0));
    tail = first < 0 ? [] : tail.slice(first);
  }
  return tail;
};

/** @param {Fraction[]} polynomial @param {number} prime */
const isSquareFreeModuloPrime = (polynomial, prime) => {
  // 模素數約化後次數不變且與導數互質，卽可證明在有理數域上無重因子。
  // 兩箇剩餘之積小於 2^53，可用 number 精確計算。
  const mod = (/** @type {number} */ value) =>
    ((value % prime) + prime) % prime;
  let a = polynomial.map((value) => mod(value.mod(prime).valueOf()));
  if (!a[0]) return false;
  let b = a.slice(0, -1).map((value, i) => mod(value * (a.length - 1 - i)));
  while (b.length > 1) {
    let tail = a;
    while (tail.length >= b.length) {
      const lead = tail[0];
      tail = tail
        .slice(1)
        .map((value, i) => mod(value * b[0] - lead * (b[i + 1] ?? 0)));
      const first = tail.findIndex(Boolean);
      tail = first < 0 ? [] : tail.slice(first);
    }
    [a, b] = [b, tail];
  }
  return b.length === 1;
};

/** @param {(number | string)[]} input */
const withoutRepeatedFactors = (input) => {
  const coefficients = input.map((value) => fromDecimal(String(value)));
  const first = coefficients.findIndex((value) => !value.equals(0));
  const polynomial = coefficients.slice(first < 0 ? -1 : first);
  if (polynomial.length < 3) return input;
  const degree = polynomial.length - 1;
  let previous = primitivePolynomial(polynomial);
  if (
    [65521, 65519, 65497].some((prime) =>
      isSquareFreeModuloPrime(previous, prime)
    )
  )
    return input;
  let current = primitivePolynomial(
    previous.slice(0, -1).map((value, i) => value.mul(degree - i))
  );
  // 與導數求精確的最大公因式以消去重因子，不會把駐點處極小的非零値誤當作根。
  while (current.length > 1) {
    const remainder = integerRemainder(previous, current);
    if (!remainder.length)
      return primitivePolynomial(
        dividePolynomial(polynomial, current).quotient
      ).map((value) => value.toFraction());
    if (remainder.length === 1) break;
    [previous, current] = [current, primitivePolynomial(remainder)];
  }
  return input;
};

/**
 * 求 a₀xⁿ + a₁xⁿ⁻¹ + … + aₙ = 0 在 0 與估根之間的一個根（二分法，只在該區間內查找），保留 15 位小數。
 * 常數項爲 0 時直接給出 0（author-review R49-16）；估根恰爲根時給出估根（suspected-bugs #33）。
 * @param {number | string} upperRaw 估根
 * @param {(number | string)[]} Input 係數，從最高次到常數項
 * @returns {string}
 */
export const HighEqua1 = (upperRaw, Input) => {
  toFiniteNumber(upperRaw);
  checkNumberList(Input, 1, MAX_COEFFICIENTS);
  const equation = (/** @type {Decimal} */ x) => evaluateCoefficients(x, Input);
  // 估根先轉爲 number（與舊代碼相同：過長的小數按雙精度取值）
  const start = big(Number(upperRaw));
  const zero = big(0);
  if (equation(zero).eq(0)) return zero.toFixed(15);
  if (equation(start).eq(0)) return start.toFixed(15);
  // 估根爲正時從 0 向上、爲負時從 0 向下收縮區間
  const positive = start.gt(0);
  let lower = zero;
  let upper = start;
  const wide = () =>
    positive ? upper.sub(lower).gt(TOLERANCE) : upper.sub(lower).lt(-TOLERANCE);
  for (let step = 0; wide(); step++) {
    if (step >= MAX_ITERATIONS)
      throw new Error("HighEqua1: bisection did not converge");
    const mid = lower.add(upper).div(2);
    if (equation(mid).mul(equation(lower)).lt(0)) {
      upper = mid;
    } else {
      lower = mid;
    }
  }
  // 區間內沒有變號：上界始終未動
  if (upper.eq(start)) {
    throw new CalcInputError("noRootInRange");
  }
  return upper.toFixed(15);
};

/**
 * 求多項式在指定位置的值，係數由最高次項至常數項排列。
 * @param {number | string} xRaw 自變數
 * @param {(number | string)[]} coefficients 多項式係數
 * @returns {string}
 */
export const EvaluatePolynomial = (xRaw, coefficients) => {
  toFiniteNumber(xRaw);
  checkNumberList(coefficients, 1, MAX_COEFFICIENTS);
  return evaluateCoefficients(decimal(xRaw), coefficients).toString();
};

/**
 * 欄位順序必須與閉區間一致；允許兩端相等。
 * @param {number | string} lowerRaw
 * @param {number | string} upperRaw
 */
export const checkRootInterval = (lowerRaw, upperRaw) => {
  toFiniteNumber(lowerRaw);
  toFiniteNumber(upperRaw);
  const lower = decimal(lowerRaw);
  const upper = decimal(upperRaw);
  if (lower.gt(upper)) {
    throw new CalcInputError("lowerAboveUpper", {
      lower: String(lowerRaw),
      upper: String(upperRaw)
    });
  }
  return { lower, upper };
};

/**
 * 求多項式在指定區間內最左邊的實根，保留 15 位小數。
 * 兩個端點均含在區間內，下限不得大於上限。
 * @param {number | string} lowerRaw 區間端點
 * @param {number | string} upperRaw 區間端點
 * @param {(number | string)[]} coefficients 由最高次項至常數項排列的係數
 * @returns {string}
 */
export const HighEqua1InRange = (lowerRaw, upperRaw, coefficients) => {
  const { lower, upper } = checkRootInterval(lowerRaw, upperRaw);
  checkNumberList(coefficients, 1, MAX_COEFFICIENTS);
  const roots = polynomialRootsInRange(
    lower,
    upper,
    withoutRepeatedFactors(coefficients)
  );
  if (roots.length === 0) throw new CalcInputError("noRootInRange");
  return roots[0].toFixed(15);
};

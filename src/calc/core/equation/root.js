// @ts-check
// 高次方程數值求根（二分法，Decimal 64 位精度）。原 src/Cal/equation/high.mjs。
import { big } from "../../../Cal/parameter/functions.mjs";
import { CalcInputError } from "../shared/errors.js";
import { checkNumberList, toFiniteNumber } from "../shared/input.js";

/** 係數個數上限（防止計算過久；界面另有限制） */
export const MAX_COEFFICIENTS = 50;
/** 二分法迭代上限：估根在 ±1e300 以內時約 1200 步收斂，超過卽是程序錯誤 */
const MAX_ITERATIONS = 5000;

/** @typedef {import("decimal.js").default} Decimal */

/** 二分法的終止寬度 */
const TOLERANCE = 1e-62;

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
  /**
   * 秦九韶算法（霍納法）求多項式的值。
   * @param {Decimal} x
   */
  const equation = (x) => {
    let ans = big(0);
    for (let i = 0; i < Input.length; i++) {
      ans = ans.mul(x).add(big(Input[i]));
    }
    return ans;
  };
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

// @ts-check
// 高次方程數值求根（二分法，Decimal 64 位精度）。原 src/Cal/equation/high.mjs。
import { big } from "../../../Cal/parameter/functions.mjs";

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
  /** 秦九韶算法（霍納法）求多項式的值 */
  const equation = (/** @type {any} */ x) => {
    let ans = big(0);
    for (let i = 0; i < Input.length; i++) {
      ans = ans.mul(x).add(big(Input[i]));
    }
    return ans;
  };
  /** @type {any} */ let mid = 0;
  /** @type {any} */ let lower = 0;
  /** @type {any} */ let upper = Number(upperRaw);
  if (equation(0).eq(0)) return big(0).toFixed(15);
  if (equation(upper).eq(0)) return big(upper).toFixed(15);
  // 估根爲正時從 0 向上、爲負時從 0 向下收縮區間
  const wide =
    upper > 0
      ? () => big.sub(upper, lower).gt(TOLERANCE)
      : () => big.sub(upper, lower).lt(-TOLERANCE);
  while (wide()) {
    mid = big.add(lower, upper).div(2);
    if (big.mul(equation(mid), equation(lower)).lt(0)) {
      upper = mid;
    } else {
      lower = mid;
    }
  }
  // 區間內沒有變號：上界始終未動
  if (big(upper).eq(upperRaw)) {
    throw new Error("[高次方程] 無解，可能估根錯誤");
  }
  return upper.toFixed(15);
};

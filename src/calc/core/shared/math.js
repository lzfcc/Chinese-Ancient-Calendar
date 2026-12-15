// @ts-check
// 與計算無關的小工具。

/**
 * 從 1 起算的循環序號：cycle(13, 12) = 1，cycle(0, 12) = 12，cycle(-1, 60) = 59。
 * 取代舊代碼中 `Math.round(x % 60.1)` 一類寫法（見 docs/cal-refactor-guide.md 第六節 B），對任何整數都正確。
 * @param {number} x
 * @param {number} n 週期
 */
export const cycle = (x, n) => ((((x - 1) % n) + n) % n) + 1;

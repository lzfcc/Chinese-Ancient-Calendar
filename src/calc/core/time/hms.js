// @ts-check
// 日內小數 ⇒ 現代時分秒。原 src/Cal/time/decimal2clock.mjs 的 deci2hms。
// 用精確的分數運算逐級取整；舊代碼按字符串截取小數（deci()），數值極小時出錯（docs/suspected-bugs.md 第 67 條）。
import { floorInt, frac, fromNumberExact } from "../shared/fraction.js";

/** 一日 24 時，一時 60 分，一分 60 秒，一秒 100 個百分秒 */
const HOURS = 24;
const SIXTY = 60;
const CENTI = 100;

/** 補足兩位：7 ⇒ "07" */
const pad2 = (/** @type {number} */ n) => String(n).padStart(2, "0");

/**
 * 日的小數部分（精確值）⇒ 時:分、時:分:秒、時:分:秒.百分秒，各級向下取整。
 * @param {import("fraction.js").default} day 0 ≤ day < 1
 * @returns {{ hm: string, hms: string, hmsms: string }}
 */
export const hmsOf = (day) => {
  const H = day.mul(HOURS);
  const M = frac(H).mul(SIXTY);
  const S = frac(M).mul(SIXTY);
  const hm = pad2(floorInt(H)) + ":" + pad2(floorInt(M));
  const hms = hm + ":" + pad2(floorInt(S));
  return { hm, hms, hmsms: hms + "." + pad2(floorInt(frac(S).mul(CENTI))) };
};

/**
 * 日內小數（浮點數）⇒ 時分秒。負數取絕對值，整數部分捨去；按該浮點數的精確值計算。
 * 非有限值（NaN、±Infinity）按 0 處理，得 00:00:00.00（舊代碼得「NaN:00」等）。公開入口已拒絕這類輸入，這裏只防內部調用。
 * @param {number} Deci
 */
export const deci2hms = (Deci) => {
  const x = Math.abs(Deci) % 1;
  return hmsOf(fromNumberExact(Number.isFinite(x) ? x : 0));
};

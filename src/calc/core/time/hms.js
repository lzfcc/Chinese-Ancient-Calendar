// @ts-check
// 日內小數 ⇒ 現代時分秒。原 src/Cal/time/decimal2clock.mjs 的 deci2hms；單獨成文件，
// 儒略日換算用到它時不必連帶載入曆法參數表。
import { deci } from "../../../Cal/parameter/functions.mjs";

/** 一日 24 時，一時 60 分，一分 60 秒，一秒 100 個百分秒 */
const HOURS = 24;
const SIXTY = 60;
const CENTI = 100;

/** 補足兩位：7 ⇒ "07" */
const pad2 = (/** @type {number} */ n) => {
  const text = n.toString();
  return text.length < 2 ? "0" + text : text;
};

/**
 * 日內小數 ⇒ 時:分、時:分:秒、時:分:秒.百分秒。負數取絕對值，整數部分捨去。
 * @param {number} Deci 日的小數部分（1 = 一日）
 * @returns {{ hm: string, hms: string, hmsms: string }}
 */
export const deci2hms = (Deci) => {
  Deci = Math.abs(Deci) % 1;
  const H = Deci * HOURS;
  const h = Math.trunc(H);
  const M = deci(H) * SIXTY;
  const m = Math.trunc(M);
  const S = deci(M) * SIXTY;
  const s = Math.trunc(S);
  const ms10 = Math.trunc(deci(S) * CENTI); // 百分之一秒（不是毫秒）
  const hm = pad2(h) + ":" + pad2(m);
  const hms = hm + ":" + pad2(s);
  return { hm, hms, hmsms: hms + "." + pad2(ms10) };
};

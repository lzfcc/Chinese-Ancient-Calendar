// @ts-check
// 本倉庫 src/calc/format/modern.mjs 的等值移植（MPL-2.0，見 LICENSE）。
import { CalcInputError } from "../shared/errors.js";
import { calendarYears, formatMoonYear } from "./calendar-de.js";
import { ephemeris } from "./ephemeris.js";

export { bindPos_vsop_Print } from "./positions.js";

/**
 * 按年輸出 DE 朔望表。
 * @param {number|string} start
 * @param {number|string} end
 * @param {number|string|null} [Longitude]
 */
export const outputNewmWeb_DE = (start, end, Longitude) => {
  const years = calendarYears(Math.trunc(+start), Math.trunc(+end), Longitude);
  return Array.from(years, (year) => [formatMoonYear(year)]);
};

/**
 * 輸出指定年的現代天文曆書。
 * @param {number|string} year
 * @param {number|string} Longitude
 * @param {number|string} Latitude
 * @param {number|string} h
 * @param {import("./mans.js").MansSystem} [MansSystem]
 */
export const outputEphModernWeb = (
  year,
  Longitude,
  Latitude,
  h,
  MansSystem
) => {
  const site = {
    longitude: +Longitude,
    latitude: +Latitude,
    height: +h,
    system: MansSystem
  };
  const [calendar] = calendarYears(+year, +year, site.longitude);
  // 年份不是數字時沒有曆年可算。舊版在格式化時對 undefined 解構而拋 TypeError，
  // 錯誤文字因 JS 引擎而異；這裏改拋帶錯誤碼的輸入錯誤，界面可翻譯。
  if (!calendar) throw new CalcInputError("notNumber", { value: String(year) });
  return ephemeris(calendar, site);
};

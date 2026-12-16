// 朔閏表每年要排哪些曆法、一共多少份曆表。只用曆法參數表，不引入推步代碼，界面可同步調用（經 engine/params.js）。
// outputNewmWeb、outputFile（main.mjs）按同一規則逐年生成，計數與實際生成的份數一致。
import Para from "../../Cal/parameter/calendars.mjs";

/** 頁面上展示的曆表份數上限，超過時須保存爲文件 */
export const MAX_DISPLAY_TABLES = 200;
/** 保存文件時的上限：每份約 1.2 KB、40 ms，2 萬份約 25 MB、十餘分鐘；全範圍全部曆法會耗盡內存 */
export const MAX_FILE_TABLES = 20000;

export const AutoCal = (year) => {
  if (year < -721 || year > 1913) {
    throw new Error("自動選擇的年份範圍：-721到1913");
  }
  const Cals = [];
  for (const [Cal, CalPara] of Object.entries(Para)) {
    const ApplyRange = CalPara.ApplyYear || []; // 兼容 ApplyRange 为空
    for (const [start, end] of ApplyRange) {
      if (year >= start && year <= end) {
        Cals.push(Cal);
        break;
      }
    }
  }
  return Cals;
};

/** 某年要排的曆法：手選的在前，自動選擇的在後，合併重複 */
export const yearCalendars = (year, isAuto, list) =>
  Array.from(new Set(list.concat(isAuto ? AutoCal(year) : [])));

/**
 * start 至 end 年（含首尾）共有多少份曆表。超過 stopAbove 時提前停止，返回 stopAbove + 1。
 * @param {number} start
 * @param {number} end
 * @param {boolean} isAuto
 * @param {string[]} list
 * @param {number} [stopAbove]
 */
export const countNewmTables = (
  start,
  end,
  isAuto,
  list,
  stopAbove = Infinity
) => {
  let count = 0;
  for (let year = Math.trunc(start); year <= Math.trunc(end); year++) {
    count += yearCalendars(year, isAuto, list).length;
    if (count > stopAbove) return stopAbove + 1;
  }
  return count;
};

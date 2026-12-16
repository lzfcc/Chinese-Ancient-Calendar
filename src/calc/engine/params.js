// 曆法参数与各类名称表（界面下拉框等使用）。
// 与 calendar.js 分开：后者转发 worker 输出层，会连带引入大量计算模块，不应进入界面首屏包。
export { default as Para } from "../../Cal/parameter/calendars.mjs";
export {
  NameList,
  NameDayList,
  NameJiudaoList,
  MansSystemList
} from "../../Cal/parameter/constants.mjs";
export {
  MAX_DISPLAY_TABLES,
  MAX_FILE_TABLES,
  countNewmTables
} from "../format/newm-list.mjs";

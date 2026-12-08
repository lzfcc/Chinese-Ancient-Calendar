// 朔閏表、曆書（worker 输出层），以及曆法参数与各类名称表。
export { outputNewmWeb, outputEphWeb, outputFile } from "../workers/main.mjs";
export { default as Para } from "../Cal/parameter/calendars.mjs";
export {
  NameList,
  NameDayList,
  NameJiudaoList,
  MansSystemList
} from "../Cal/parameter/constants.mjs";

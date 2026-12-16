// 朔閏表、曆書的 worker 输出层。只供 worker 入口使用；界面需要的参数与名称表见 params.js。
// 朔閏表按实际份数限制（与界面用同一计数，format/newm-list.mjs），超过时抛 CalcInputError，不先算曆表。
import { CalcInputError } from "../core/shared/errors.js";
import {
  outputNewmWeb as outputNewmWebRaw,
  outputFile as outputFileRaw,
  outputFileText as outputFileTextRaw
} from "../format/main.mjs";
import {
  MAX_DISPLAY_TABLES,
  MAX_FILE_TABLES,
  countNewmTables
} from "../format/newm-list.mjs";

export { outputEphWeb } from "../format/main.mjs";

const checkTables = (start, end, isAuto, list, max) => {
  if (countNewmTables(start, end, isAuto, list, max) > max) {
    throw new CalcInputError("tooManyTables", { max });
  }
};

export const outputNewmWeb = (start, end, isAuto, listRaw) => {
  const list = (Array.isArray(listRaw) ? listRaw : [listRaw]).filter(
    (i) => i && i.trim()
  );
  checkTables(start, end, isAuto, list, MAX_DISPLAY_TABLES);
  return outputNewmWebRaw(start, end, isAuto, listRaw);
};

export const outputFile = (mode, start, end, isAuto, list) => {
  checkTables(start, end, isAuto, list, MAX_FILE_TABLES);
  return outputFileRaw(mode, start, end, isAuto, list);
};

export const outputFileText = (mode, start, end, isAuto, list) => {
  checkTables(start, end, isAuto, list, MAX_FILE_TABLES);
  return outputFileTextRaw(mode, start, end, isAuto, list);
};

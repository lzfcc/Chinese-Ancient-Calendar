// @ts-check
// 计算层的输入错误。公开函数在入口校验参数，不合法时抛出 CalcInputError：
// code 供界面查找翻译好的提示（src/app/components/ui/calcErrors.js），params 为提示中的插值，message 为中文说明。

/** 全部错误码与中文说明（{名稱} 为插值） */
export const CALC_ERRORS = Object.freeze({
  notNumber: "「{value}」不是數字",
  notInteger: "「{value}」不是整數",
  outOfRange: "「{value}」超出範圍 {min} 至 {max}",
  negative: "「{value}」不能爲負數",
  notDigits: "「{value}」應爲小數點後的數字",
  clockFormat:
    "請按如下格式輸入：「子正初刻」「辰初」「未初四刻」「巳時」「申時八刻」",
  notNight: "請輸入夜中時刻",
  noNight: "日出與昏明刻數不合，夜長須大於十刻、小於一日",
  unknownSexagenary: "「{value}」不是干支",
  noSuchDate: "{year} 年 {month} 月沒有 {day} 日",
  notList: "應爲數字列表",
  tooFewItems: "至少需要 {min} 個數",
  tooManyItems: "最多 {max} 個數",
  duplicatePoint: "x = {value} 重複",
  measureSolsInput: "請輸入d1,l1,d2,l2,d3,l3",
  sameEndDays: "首末兩次測影的日數不能相同",
  noRootInRange: "[高次方程] 無解，可能估根錯誤"
});

/** @typedef {keyof typeof CALC_ERRORS} CalcErrorCode */

export class CalcInputError extends RangeError {
  /**
   * @param {CalcErrorCode} code
   * @param {Record<string, string | number>} [params]
   */
  constructor(code, params = {}) {
    super(
      CALC_ERRORS[code].replace(/\{(\w+)\}/g, (_, name) => String(params[name]))
    );
    this.name = "CalcInputError";
    this.code = code;
    this.params = params;
  }
}

/** 是否为数字，或可完整解析为数字的字符串（不接受空串、空白、"0x10" 之类） */
const NUMERIC = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

/**
 * 数字或数字字符串 ⇒ 有限的数；否则抛 notNumber。
 * @param {unknown} value
 * @returns {number}
 */
export const toFiniteNumber = (value) => {
  const ok =
    typeof value === "number" ||
    (typeof value === "string" && NUMERIC.test(value.trim()));
  const number = ok ? Number(value) : NaN;
  if (!Number.isFinite(number)) {
    throw new CalcInputError("notNumber", { value: String(value) });
  }
  return number;
};

/**
 * 整数或整数字符串 ⇒ 整数；否则抛 notInteger。可给出范围。
 * @param {unknown} value
 * @param {number} [min]
 * @param {number} [max]
 * @returns {number}
 */
export const toInteger = (value, min = -Infinity, max = Infinity) => {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\s*[+-]?\d+\s*$/.test(value)
        ? Number(value)
        : NaN;
  if (!Number.isSafeInteger(number)) {
    throw new CalcInputError("notInteger", { value: String(value) });
  }
  checkRange(number, min, max);
  return number;
};

/**
 * @param {number} number
 * @param {number} min
 * @param {number} max
 */
export const checkRange = (number, min, max) => {
  if (number < min || number > max) {
    throw new CalcInputError("outOfRange", { value: number, min, max });
  }
  return number;
};

/**
 * 非负数检查。
 * @param {number} number
 */
export const checkNonNegative = (number) => {
  if (number < 0) throw new CalcInputError("negative", { value: number });
  return number;
};

/**
 * 小数点后的数字（如 "2345" 表示 0.2345）：数字串或非负整数；返回数字串。
 * @param {unknown} value
 * @returns {string}
 */
export const toFractionDigits = (value) => {
  const text =
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0
      ? String(value)
      : value;
  if (typeof text !== "string" || !/^\d+$/.test(text)) {
    throw new CalcInputError("notDigits", { value: String(value) });
  }
  return text;
};

/**
 * 数字列表：每项为数字或数字字符串，项数在 [min, max] 之内；返回原列表（不转换，避免长小数先变成浮点数而丢位）。
 * @template T
 * @param {T[]} list
 * @param {number} [min]
 * @param {number} [max]
 * @returns {T[]}
 */
export const checkNumberList = (list, min = 1, max = Infinity) => {
  if (!Array.isArray(list)) throw new CalcInputError("notList");
  if (list.length < min) throw new CalcInputError("tooFewItems", { min });
  if (list.length > max) throw new CalcInputError("tooManyItems", { max });
  list.forEach(toFiniteNumber);
  return list;
};

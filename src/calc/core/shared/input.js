// @ts-check
// 公开函数入口的输入校验与转换：检查参数是否合法，不合法时抛 CalcInputError（错误码见 errors.js）。
// 只检查与做最小的转换（如数字字符串 ⇒ number）；需要精确值时另用 fraction.js 解析原字符串。
import { CalcInputError } from "./errors.js";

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

/**
 * 成对输入的列表 [[a, b], …]（如同余式的余数与模数、分子与分母、日数与影长）：
 * 每组恰好两项，都是数或数字字符串；组数在 min 至 max 之间。合法时原样返回，否则抛 CalcInputError。
 * @template T
 * @param {T[][]} list
 * @param {number} [min]
 * @param {number} [max]
 * @returns {[T, T][]}
 */
export const checkPairList = (list, min = 1, max = Infinity) => {
  if (!Array.isArray(list)) throw new CalcInputError("notPairList");
  if (list.length < min) throw new CalcInputError("tooFewPairs", { min });
  if (list.length > max) throw new CalcInputError("tooManyPairs", { max });
  for (const pair of list) {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new CalcInputError("notPairList");
    }
    toFiniteNumber(pair[0]);
    toFiniteNumber(pair[1]);
  }
  return /** @type {[T, T][]} */ (list);
};

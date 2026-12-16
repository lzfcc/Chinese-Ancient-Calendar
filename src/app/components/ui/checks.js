// 各工具共用的输入校验。不合法时抛出 InputError，由 useTool / useComputeTool 就地显示。
// 只检查、不转换：返回原值（list 返回切分后的原文字项），传给计算函数的参数与改写前相同。
// 数字的位数一律不超过 MAX_DIGITS（与计算层相同；如 1e-300000000 这类写法会让精确运算卡住页面）。
//
// 字段名约定：调用方传入已翻译的标签文字，如 check.number(a, i18n.translate("julianDay"))。
// 标签末尾的"0."、"29."等输入前缀与冒号、首尾空白会去掉（"冬至小分0." → "冬至小分"）；
// 字段名在句首时首字母大写（"strong denominator is required." → "Strong denominator …"），
// 单个字母的数学符号（n、p、f0）保持原样。
import { useMemo } from "react";
import { MAX_DIGITS } from "calc/engine/limits.js";
import { InputError } from "./hooks";
import { useI18n } from "./i18n";
import { isBlank, isInteger, isNumber, LIST_SEPARATOR } from "./validate";

/** 由输入框标签得到用于提示的字段名 */
export const fieldName = (label) =>
  String(label ?? "")
    .trim()
    .replace(/\s*\d+\.$/, "")
    .replace(/[：:]$/, "");

/** 句首字母大写；单个字母的符号（n、f0）不变 */
export const capitalize = (text) =>
  /^[a-z][a-z]/.test(text)
    ? text.charAt(0).toUpperCase() + text.slice(1)
    : text;

/**
 * 按 separator 切分列表文字，去掉首尾多余分隔符造成的空项。
 * skipEmpty 为真时也去掉中间的空项，否则保留（由 list 报错）。
 */
/**
 * 数的位数是否超过 max：整数部分超过 max 位、小数位数超过 max（分母会超过 max 位），
 * 或科学记数法中有效数字位数加指数的绝对值超过 max（如 0e999999999、1e-300000000）。
 * 计算层按精确分数的分子、分母另行检查（MAX_DIGITS）。
 */
export const exceedsDigits = (value, max) => {
  const text = String(value ?? "").trim();
  const [mantissa, exponent = "0"] = text.split(/e/i);
  const [int = "", frac = ""] = mantissa.replace(/^[+-]/, "").split(".");
  const significant = (int + frac).replace(/^0+/, "").replace(/0+$/, "");
  if (/e/i.test(text)) {
    return significant.length + Math.abs(Number(exponent) || 0) > max;
  }
  return int.replace(/^0+/, "").length > max || frac.length > max;
};
export function splitItems(text, separator, skipEmpty = false) {
  const items = String(text ?? "").split(separator);
  while (items.length && items[0] === "") items.shift();
  while (items.length && items[items.length - 1] === "") items.pop();
  return skipEmpty ? items.filter(Boolean) : items;
}

/**
 * @returns {{
 *   fail: (message: string) => never,
 *   required: (value: unknown, field: string) => unknown,
 *   number: (value: unknown, field: string) => unknown,
 *   positive: (value: unknown, field: string, options?: { parse?: (value: unknown) => number, allowFraction?: boolean }) => unknown,
 *   nonNegative: (value: unknown, field: string) => unknown,
 *   atMost: (value: unknown, field: string, max: number) => unknown,
 *   integer: (value: unknown, field: string, range?: { min: number, max: number }) => unknown,
 *   nonNegativeInteger: (value: unknown, field: string) => unknown,
 *   positiveInteger: (value: unknown, field: string) => unknown,
 *   digits: (value: unknown, field: string) => unknown,
 *   chosen: (value: unknown, message?: string) => unknown,
 *   withinDigits: (value: unknown, field: string, max?: number) => unknown,
 *   list: (text: unknown, field: string, options?: { separator?: RegExp, skipEmpty?: boolean, min?: number, max?: number, maxDigits?: number, integer?: boolean }) => string[]
 * }}
 */
export function useChecks() {
  const i18n = useI18n();
  return useMemo(() => {
    const fail = (message) => {
      throw new InputError(message);
    };
    const report = (key, field, vars) =>
      fail(
        capitalize(i18n.translate(key, { ...vars, field: fieldName(field) }))
      );

    const required = (value, field) => {
      if (isBlank(value)) report("required", field);
      return value;
    };
    const withinDigits = (value, field, max = MAX_DIGITS) => {
      if (exceedsDigits(value, max)) report("tooManyDigits", field, { max });
      return value;
    };
    const number = (value, field) => {
      required(value, field);
      if (!isNumber(value)) report("mustBeNumber", field);
      return withinDigits(value, field);
    };
    const integer = (value, field, range) => {
      required(value, field);
      if (!isInteger(value)) report("mustBeInteger", field);
      withinDigits(value, field);
      if (range && (+value < range.min || +value > range.max))
        report("outOfRange", field, range);
      return value;
    };

    return {
      fail,
      withinDigits,
      required,
      number,
      integer,
      // parse 可换成能解析分数等写法的函数（不合法时返回 NaN）；allowFraction 时提示中说明可填分数
      positive(value, field, { parse = Number, allowFraction = false } = {}) {
        required(value, field);
        if (!(parse(value) > 0))
          report(
            allowFraction ? "mustBePositiveOrFraction" : "mustBePositive",
            field
          );
        String(value)
          .split(/[\s/]+/)
          .forEach((part) => withinDigits(part, field));
        return value;
      },
      nonNegative(value, field) {
        number(value, field);
        if (+value < 0) report("mustBeNonNegative", field);
        return value;
      },
      atMost(value, field, max) {
        number(value, field);
        if (+value > max) report("tooLarge", field, { max });
        return value;
      },
      nonNegativeInteger(value, field) {
        integer(value, field);
        if (+value < 0) report("mustBeNonNegativeInteger", field);
        return value;
      },
      positiveInteger(value, field) {
        integer(value, field);
        if (+value < 1) report("mustBePositiveInteger", field);
        return value;
      },
      // 只填小数点后的数字（输入框前已写好"0."）；返回去掉首尾空白的值
      digits(value, field) {
        required(value, field);
        if (!/^\d+$/.test(String(value).trim())) report("digitsOnly", field);
        withinDigits(String(value).trim(), field);
        return typeof value === "string" ? value.trim() : value;
      },
      // 下拉菜单须已选择
      chosen(value, message = i18n.translate("chooseCalendar")) {
        if (!value) fail(message);
        return value;
      },
      // 数字列表，返回原文字项。skipEmpty 为假时，中间的空项（如 "1,,2"）报错；integer 为真时每项须为整数；
      // max 为项数上限，maxDigits 为每项的位数上限（见 exceedsDigits）
      list(
        text,
        field,
        {
          separator = LIST_SEPARATOR,
          skipEmpty = false,
          min = 1,
          max = Infinity,
          maxDigits = MAX_DIGITS,
          integer = false
        } = {}
      ) {
        if (isBlank(text)) report("listRequired", field);
        const items = splitItems(text, separator, skipEmpty);
        if (!items.length) report("itemNotNumber", field);
        if (items.includes("")) report("emptyItem", field);
        if (!items.every(isNumber)) report("itemNotNumber", field);
        if (integer && !items.every(isInteger)) report("itemNotInteger", field);
        if (items.length < min) report("tooFewItems", field, { count: min });
        if (items.length > max)
          report("tooManyListItems", field, { count: max });
        items.forEach((item) => withinDigits(item, field, maxDigits));
        return items;
      }
    };
  }, [i18n]);
}

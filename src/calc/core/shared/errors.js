// @ts-check
// 计算层的输入错误。公开函数在入口校验参数（校验函数见 input.js），不合法时抛出 CalcInputError：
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
  notPairList: "應爲成對的數，每組兩箇",
  tooFewPairs: "至少需要 {min} 組",
  tooManyPairs: "最多 {max} 組",
  duplicatePoint: "x = {value} 重複",
  sameEndDays: "首末兩次測影的日數不能相同",
  noRootInRange: "[高次方程] 無解，可能估根錯誤",
  tooManyDigits:
    "「{value}」位數太多：數字（不計開頭的 0）與小數都不能超過 {max} 位",
  notPositive: "「{value}」應爲正數",
  zeroDenominator: "分母不能爲 0",
  allZero: "不能全爲 0",
  zeroCoefficient: "係數不能爲 0",
  notCoprime: "{a} 與 {b} 不互質",
  noSolution: "不滿足有解的條件，無解",
  mixedFraction: "「{value}」應寫成「干支序數+小餘/分母」，如 12+7540/16900",
  denominatorMismatch:
    "「{value}」換算成 1/{denom} 日不是整數，分母應與日法相合",
  tooManySteps: "步數超過 {max}，請縮小輸入",
  tooManyTables: "曆表超過 {max} 份，請縮小範圍",
  endChoices: "日法末位請選 1、10、100 或 1000",
  lowerAboveUpper: "下限 {lower} 大於上限 {upper}",
  aboveBigRatio: "朔餘/日法大於彊率，無法求解",
  belowSmallRatio: "朔餘/日法小於弱率，無法求解"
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

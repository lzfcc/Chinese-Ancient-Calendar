// 计算层的输入错误（src/calc/core/shared/errors.js 的 CALC_ERRORS）⇒ 共用文案 common.yaml 中的键。
// 新增错误码时在这里加一行，并在两种语言的 common.yaml 中加文字（tests/frontend/calc-errors.test.js 检查）。
export const CALC_ERROR_KEYS = {
  notNumber: "calcNotNumber",
  notInteger: "calcNotInteger",
  outOfRange: "calcOutOfRange",
  negative: "calcNegative",
  notDigits: "calcNotDigits",
  clockFormat: "calcClockFormat",
  notNight: "calcNotNight",
  noNight: "calcNoNight",
  unknownSexagenary: "calcUnknownSexagenary",
  noSuchDate: "calcNoSuchDate",
  notList: "calcNotList",
  tooFewItems: "calcTooFewItems",
  tooManyItems: "calcTooManyItems",
  notPairList: "calcNotPairList",
  tooFewPairs: "calcTooFewPairs",
  tooManyPairs: "calcTooManyPairs",
  duplicatePoint: "calcDuplicatePoint",
  sameEndDays: "calcSameEndDays",
  noRootInRange: "calcNoRootInRange",
  tooManyDigits: "calcTooManyDigits",
  notPositive: "calcNotPositive",
  zeroDenominator: "calcZeroDenominator",
  allZero: "calcAllZero",
  zeroCoefficient: "calcZeroCoefficient",
  notCoprime: "calcNotCoprime",
  noSolution: "calcNoSolution",
  mixedFraction: "calcMixedFraction",
  denominatorMismatch: "calcDenominatorMismatch",
  tooManySteps: "calcTooManySteps",
  tooManyTables: "calcTooManyTables",
  endChoices: "calcEndChoices",
  lowerAboveUpper: "calcLowerAboveUpper",
  aboveBigRatio: "calcAboveBigRatio",
  belowSmallRatio: "calcBelowSmallRatio"
};

/**
 * 计算出错时显示的文字：计算层的输入错误按错误码翻译，其他错误显示为"計算出錯：…"。
 * @param {unknown} error
 * @param {{ translate: (key: string, vars?: object) => string }} i18n
 */
export function describeCalcError(error, i18n) {
  const key = Object.hasOwn(CALC_ERROR_KEYS, error?.code)
    ? CALC_ERROR_KEYS[error.code]
    : null;
  return key
    ? i18n.translate(key, error.params ?? {})
    : i18n.translate("calcError", { message: error?.message ?? String(error) });
}

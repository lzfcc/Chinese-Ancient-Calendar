// congruence 领域的输入校验：不合法的输入抛 CalcInputError（带错误码），不卡死、不输出 NaN。
import { describe, expect, it } from "vitest";
import * as gcd from "../../src/calc/core/congruence/gcd.js";
import { CongruenceModulo } from "../../src/calc/core/congruence/qiuyi.js";
import * as contFrac from "../../src/calc/core/congruence/continued-fraction.js";
import { DecomposePrimeFactor } from "../../src/calc/core/congruence/tiaorifa.js";
import * as indeterm from "../../src/calc/core/congruence/indeterminate.js";
import { Sunzi } from "../../src/calc/core/congruence/sunzi.js";
import { ZhangModulo } from "../../src/calc/core/congruence/zhang.js";
import * as origin from "../../src/calc/core/congruence/origin.js";
import * as exhau from "../../src/calc/core/congruence/exhaustion.js";
import { CalcInputError } from "../../src/calc/core/shared/errors.js";
import { MAX_DIGITS } from "../../src/calc/core/shared/fraction.js";

const codeOf = (fn) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(CalcInputError);
    return error.code;
  }
  return null;
};

const huge = "9".repeat(MAX_DIGITS + 1);

describe("congruence 输入校验", () => {
  it.each([
    [() => gcd.GcdLcmGroup(["a", "2"]), "notNumber"],
    [() => gcd.GcdLcmGroup(["0", "0"]), "allZero"],
    [() => gcd.GcdLcmGroup([huge, "2"]), "tooManyDigits"],
    [() => gcd.FracLcm1([["1", "2"], ["3"]]), "notPairList"],
    [() => gcd.FracLcm1(["1", "2"]), "notPairList"],
    [() => gcd.FracLcm1([["1", "0"]]), "zeroDenominator"],
    [() => gcd.FracLcm1([["1.5", "2"]]), "notInteger"],
    [() => CongruenceModulo(4, 6), "notCoprime"],
    [() => CongruenceModulo(3, 1), "outOfRange"],
    [() => contFrac.ContinuedFrac(1, 0), "zeroDenominator"],
    [() => contFrac.ContinuedFrac1("1e"), "notNumber"],
    [() => contFrac.ContinuedFrac1(`0.${huge}`), "tooManyDigits"],
    [() => DecomposePrimeFactor(399, 752, 26, 52), "notCoprime"],
    [() => DecomposePrimeFactor(400, 752, 26, 49), "aboveBigRatio"],
    [() => DecomposePrimeFactor(300, 752, 26, 49), "belowSmallRatio"],
    [() => DecomposePrimeFactor(399, 0, 26, 49), "notPositive"],
    [
      () => DecomposePrimeFactor("13000000.5", "24502000", 26, 49),
      "tooManySteps"
    ],
    // 係數爲 0 時原代碼的循環永不結束、數組不斷增長，直到內存耗盡
    [() => indeterm.IndetermEqua1(0, 5, 3), "zeroCoefficient"],
    [() => indeterm.IndetermEqua1(4, 6, 3), "noSolution"],
    [() => indeterm.IndetermEqua(49, 14, 752), "notCoprime"],
    [() => indeterm.IndetermEqua(49, 17, 10), "noSolution"],
    [() => indeterm.IndetermEqua(1, 17, 752), "outOfRange"],
    [() => Sunzi([["1", "2"], ["3"]]), "notPairList"],
    [() => Sunzi("1,2;3,5"), "notPairList"],
    [() => Sunzi([["1", "0"]]), "notPositive"],
    [
      () =>
        Sunzi([
          ["1", "2"],
          ["0", "4"]
        ]),
      "noSolution"
    ],
    [() => Sunzi([]), "tooFewPairs"],
    [() => ZhangModulo(1, 0, 499, 940), "notPositive"],
    [
      () => origin.OriginModulo(16900, 4108, "12-7540/16900", "1"),
      "mixedFraction"
    ],
    [() => origin.OriginModulo(16900, 4108, "0+1/2", "1"), "mixedFraction"],
    [
      () => origin.OriginModulo(16900, 4108, "12+1/3", "1"),
      "denominatorMismatch"
    ],
    [() => origin.OriginModulo(16900, 20000, "12", "1"), "outOfRange"],
    [
      () => origin.OriginModulo2(1, 4, 499, 940, "18+3/4", "11+410/940"),
      "noSolution"
    ],
    [() => exhau.ExhauDenom(0.5, 0.6, 7), "endChoices"],
    [() => exhau.ExhauDenom(0.6, 0.5, 1), "lowerAboveUpper"],
    [() => exhau.ExhauOrigin("24x", 3746, 7060, 0, 1, 0, 1), "notDigits"],
    [
      () => exhau.ExhauConst(1714, 7060, 73147137, 27.2, 0.01, 1, 2, 0),
      "notPositive"
    ]
  ])("%#", (fn, code) => {
    expect(codeOf(fn)).toBe(code);
  });
});

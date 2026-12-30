// equation 领域的输入校验：不合法的输入抛 CalcInputError（带错误码），不卡死、不输出 NaN。
import { describe, expect, it } from "vitest";
import { Sn1, Sn3, Sn4 } from "../../src/calc/core/equation/series.js";
import {
  Interpolate1,
  Interpolate2,
  Interpolate3,
  MeasureSols
} from "../../src/calc/core/equation/interpolate.js";
import { HighEqua1 } from "../../src/calc/core/equation/root.js";
import { CalcInputError } from "../../src/calc/core/shared/errors.js";

const codeOf = (fn) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(CalcInputError);
    return error.code;
  }
  return null;
};

describe("equation 输入校验", () => {
  it("测晷输入缺少影长时拒绝稀疏数组", () => {
    const first = [1];
    first.length = 2;
    const observations = [first, [2, 4], [3, 5]];
    expect(codeOf(() => MeasureSols(observations))).toBe("notNumber");
  });

  it.each([
    [() => Sn1("a", 2, 3), "notNumber"],
    [() => Sn1("1e-300000000", 2, 3), "tooManyDigits"],
    [() => Interpolate2("1.5", 1, ["0." + "1".repeat(50)]), "tooManyDigits"],
    [() => Sn3(4, 2.5), "notInteger"],
    [() => Sn3(4, -1), "outOfRange"],
    [() => Sn4(0, 2), "outOfRange"],
    [() => Sn4(10, "x"), "notInteger"],
    [() => Interpolate1(2, []), "tooFewItems"],
    [() => Interpolate1(2, [1, "x"]), "notNumber"],
    [() => Interpolate2(2, 1, []), "tooFewItems"],
    [
      () =>
        Interpolate3(2, [
          [1, 2],
          [1, 3]
        ]),
      "duplicatePoint"
    ],
    [() => Interpolate3(2, [[1, 2, 3]]), "notPairList"],
    [
      () =>
        MeasureSols([
          [1, 2],
          [3, 4]
        ]),
      "tooFewPairs"
    ],
    [() => MeasureSols([1, 2, 3]), "notPairList"],
    // 日数为无穷大：旧实现死循环（suspected-bugs #69）
    [
      () =>
        MeasureSols([
          [-7.94, 0],
          [23, 1],
          [Infinity, -30]
        ]),
      "notNumber"
    ],
    // 首末日数相同：旧实现抛 TypeError（suspected-bugs #69）
    [
      () =>
        MeasureSols([
          [5, 7.9],
          [10, 8],
          [5, 7.95]
        ]),
      "sameEndDays"
    ],
    [() => HighEqua1(Infinity, [1, -2]), "notNumber"],
    [() => HighEqua1(2, []), "tooFewItems"]
  ])("%#: 拒绝并给出错误码 %s", (fn, code) => {
    expect(codeOf(fn)).toBe(code);
  });

  it.each([
    () => Sn1("1.5", 2, 10),
    () => Sn3("3", "2"),
    () => Sn4("40", 1),
    () => Interpolate1(2.5, [1]),
    () => Interpolate3(2, [[1, 2]]),
    () =>
      MeasureSols([
        ["14.5", "7.94855"],
        [21.5, 7.9541],
        [22.5, 7.9455]
      ]),
    () => HighEqua1("2", ["-2", 0, 3, 1])
  ])("%#: 合法输入照常计算", (fn) => {
    expect(codeOf(fn)).toBe(null);
  });
});

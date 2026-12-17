// equation 领域：src/Cal/equation 与 src/calc/core/equation 的差分测试。
// 旧实现的 Interpolate1/2/3 以高精度方式调用（界面只用高精度版本，新实现恒为高精度）。
import fc from "fast-check";
import { describe } from "vitest";
import * as legacyHigh from "../../src/Cal/equation/high.mjs";
import { HighEqua1 } from "../../src/calc/core/equation/root.js";
import { diffTest } from "./run.js";

const RUNS = Number(process.env.DIFF_RUNS) || 2000;
/** 求根、测晷每次要迭代上百步，随机次数取十分之一 */
const SLOW = Math.max(50, Math.ceil(RUNS / 10));

/** 整数、小数、数字字符串，以及少量乱码与非有限值（finite 为真时不含 NaN、Infinity） */
const num = (min, max, finite = false) =>
  fc.oneof(
    { weight: 4, arbitrary: fc.integer({ min, max }) },
    { weight: 3, arbitrary: fc.double({ min, max, noNaN: true }) },
    { weight: 2, arbitrary: fc.integer({ min, max }).map(String) },
    {
      weight: 1,
      arbitrary: fc
        .integer({ min: min * 100, max: max * 100 })
        .map((n) => String(n / 100))
    },
    {
      weight: 1,
      arbitrary: fc.constantFrom(
        ...(finite ? ["", "abc", "1e3"] : ["", "abc", NaN, Infinity, "1e3"])
      )
    }
  );

const list = (min, max, minLength, maxLength) =>
  fc.array(num(min, max), { minLength, maxLength });

// 垛積、招差改用精確分數後結果有意與舊實現不同，改由 tests/core/equation-exact.test.js 檢查。

describe("equation.root", () => {
  diffTest(
    "HighEqua1",
    legacyHigh.HighEqua1,
    HighEqua1,
    fc.tuple(num(-10, 10), list(-20, 20, 1, 6)),
    { numRuns: SLOW }
  );
});

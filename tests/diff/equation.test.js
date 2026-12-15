// equation 领域：src/Cal/equation 与 src/calc/core/equation 的差分测试。
// 旧实现的 Interpolate1/2/3 以高精度方式调用（界面只用高精度版本，新实现恒为高精度）。
import fc from "fast-check";
import { describe } from "vitest";
import * as legacySn from "../../src/Cal/equation/sn.mjs";
import * as legacyHigh from "../../src/Cal/equation/high.mjs";
import * as series from "../../src/calc/core/equation/series.js";
import * as interpolate from "../../src/calc/core/equation/interpolate.js";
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

describe("equation.series", () => {
  diffTest(
    "Sn1",
    legacySn.Sn1,
    series.Sn1,
    fc.tuple(num(-50, 200), num(-50, 200), num(-10, 3000))
  );
  diffTest(
    "Sn3",
    legacySn.Sn3,
    series.Sn3,
    fc.tuple(
      num(-20, 200),
      fc.oneof(fc.integer({ min: -1, max: 9 }), fc.constantFrom("2", "0"))
    )
  );
  diffTest(
    "Sn4",
    legacySn.Sn4,
    series.Sn4,
    fc.tuple(num(-5, 300), fc.oneof(fc.integer({ min: -2, max: 8 }), num(0, 5)))
  );
});

const list = (min, max, minLength, maxLength, finite = false) =>
  fc.array(num(min, max, finite), { minLength, maxLength });

describe("equation.interpolate", () => {
  diffTest(
    "Interpolate1",
    (n, initial) => legacySn.Interpolate1(n, initial, true),
    interpolate.Interpolate1,
    fc.tuple(num(-5, 12), list(-1e6, 1e6, 1, 7))
  );
  diffTest(
    "Interpolate2",
    (n, f0, delta) => legacySn.Interpolate2(n, f0, delta, true),
    interpolate.Interpolate2,
    fc.tuple(num(-5, 12), num(-1e6, 1e6), list(-1e5, 1e5, 1, 6))
  );
  diffTest(
    "Interpolate3",
    (n, points) => legacySn.Interpolate3(n, points, true),
    interpolate.Interpolate3,
    fc.tuple(
      num(-20, 20),
      fc.array(fc.tuple(num(-30, 30), num(-1e4, 1e4)), {
        minLength: 1,
        maxLength: 6
      })
    )
  );
  // 冬至前后三次测晷：日数递增，中间晷长最长（或最短）为主，另有任意数据
  const solstice = fc
    .tuple(
      fc.integer({ min: -30, max: 30 }),
      fc.integer({ min: 1, max: 20 }),
      fc.integer({ min: 1, max: 20 }),
      fc.double({ min: 1, max: 15, noNaN: true }),
      fc.double({ min: 0, max: 2, noNaN: true }),
      fc.double({ min: 0, max: 2, noNaN: true }),
      fc.boolean()
    )
    .map(([d1, gap1, gap2, top, drop1, drop2, summer]) => {
      const s = summer ? -1 : 1;
      return [
        d1,
        top - s * drop1,
        d1 + gap1,
        top,
        d1 + gap1 + gap2,
        top - s * drop2
      ];
    });
  diffTest(
    "MeasureSols",
    legacySn.MeasureSols,
    interpolate.MeasureSols,
    // 日数为 ±Infinity 时旧实现陷入死循环（suspected-bugs #69）。新实现在入口拒绝，差分运行器先调用新实现、
    // 被拒绝时不再调用旧实现，所以可以生成这类输入
    fc.tuple(fc.oneof(solstice, list(-30, 30, 5, 7))),
    { numRuns: SLOW }
  );
});

describe("equation.root", () => {
  diffTest(
    "HighEqua1",
    legacyHigh.HighEqua1,
    HighEqua1,
    fc.tuple(num(-10, 10), list(-20, 20, 1, 6)),
    { numRuns: SLOW }
  );
});

// equation 的精确运算（垛积、招差改用 fraction.js，2026-12-16）。
// 结果有意与旧实现（decimal.js 64 位）不同，所以不逐位比较，而是检查必须成立的性质：
// 与逐项暴力求和相同、内插式通过已知各点、整数输入时与旧实现相同、显示中写不尽的值标「≈」。
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import * as legacy from "../../src/Cal/equation/sn.mjs";
import { Sn1, Sn3, Sn4 } from "../../src/calc/core/equation/series.js";
import {
  Interpolate1,
  Interpolate2,
  Interpolate3,
  MeasureSols
} from "../../src/calc/core/equation/interpolate.js";
import {
  EvaluatePolynomial,
  HighEqua1InRange
} from "../../src/calc/core/equation/root.js";
import {
  Fraction,
  decimalText,
  fromDecimal
} from "../../src/calc/core/shared/fraction.js";

const RUNS = Math.max(
  200,
  Math.ceil((Number(process.env.DIFF_RUNS) || 2000) / 5)
);
/** 两位小数以内的十进制数字符串 */
const dec = (min, max) =>
  fc.integer({ min: min * 100, max: max * 100 }).map((n) => String(n / 100));
/** Print 中「= 值」或「≈ 值」后的值 */
const valueAfter = (print, label) =>
  new RegExp(`${label.replace(/[()]/g, "\\$&")} [=≈] (-?[\\d.]+)`).exec(
    print
  )[1];

describe("垛积", () => {
  it("芻童垛：与逐层相加 Σ (a+k)(b+k) 相同（a、b 可为小数）", () => {
    fc.assert(
      fc.property(
        dec(-20, 50),
        dec(-20, 50),
        fc.integer({ min: 1, max: 60 }),
        (a, b, n) => {
          let sum = new Fraction(0);
          for (let k = 0; k < n; k++) {
            sum = sum.add(fromDecimal(a).add(k).mul(fromDecimal(b).add(k)));
          }
          expect(Sn1(a, b, n)).toBe(`sum = ${decimalText(sum)}`);
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("三角垛：与逐项相加 Σ C(k+p−1, p) 相同", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 200 }),
        fc.integer({ min: 0, max: 8 }),
        (n, p) => {
          let sum = 0n;
          for (let k = 1n; k <= BigInt(n); k++) {
            let c = 1n;
            for (let i = 0n; i < BigInt(p); i++) c = (c * (k + i)) / (i + 1n);
            sum += c;
          }
          expect(Sn3(n, p).S).toBe(String(sum));
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("四角垛：精确求和；结果小于 2^53 时与旧实现相同", () => {
    expect(Sn4(1000, 5)).toBe(
      "1^5 + 2^5 + 3^5 + ... + 1000^5 = 167167083333250000"
    );
    for (let n = 1; n <= 60; n++) {
      for (let p = 0; p <= 5; p++) {
        expect(Sn4(n, p).split(" = ").at(-1)).toBe(
          legacy.Sn4(n, p).split(" = ").at(-1)
        );
      }
    }
  });

  it("整数输入时与旧实现相同", () => {
    for (let n = 1; n <= 40; n++) {
      expect(Sn1(3, 5, n)).toBe(legacy.Sn1(3, 5, n));
      for (let p = 0; p <= 5; p++) expect(Sn3(n, p).S).toBe(legacy.Sn3(n, p).S);
    }
  });

  it("三角垛整数输入显示实际项，小数输入保留广义公式", () => {
    expect(Sn3(4, 2).Print).toBe("1 + 3 + 6 + 10 = 20");
    expect(Sn3(8, 2).Print).toBe("1 + 3 + 6 + ... + 36 = 120");
    expect(Sn3(3.5, 2).Print).toBe(
      "S(n, p) = n(n+1)⋯(n+p)/(p+1)!; S(3.5, 2) = 14.4375"
    );
  });

  it("四角垛列出实际幂次与末项", () => {
    expect(Sn4(1, 3)).toBe("1^3 = 1");
    expect(Sn4(2, 3)).toBe("1^3 + 2^3 = 9");
    expect(Sn4(3, 3)).toBe("1^3 + 2^3 + 3^3 = 36");
    expect(Sn4(8, 3)).toBe("1^3 + 2^3 + 3^3 + ... + 8^3 = 1296");
  });

  it("超过 20 位小数的结果四舍五入并标「≈」（十进制输入下 ÷6 总能约尽，结果总是有限小数）", () => {
    expect(Sn3("0.5", 1).Print).toMatch(/ = 0\.375$/);
    expect(Sn3("0.1", 2).Print).toMatch(/ = 0\.0385$/);
    // 精确值为 3833001934190120498…/10^20 量级的 37 位小数（Python fractions 核对）
    expect(Sn3("0.123456789", 3).Print).toMatch(/ ≈ 0\.03833001934190120498$/);
  });
});

describe("招差与内插", () => {
  it("Interpolate1：f(k) 等于第 k 项，前 m 项之和等于逐项相加", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: -1e6, max: 1e6 }), {
          minLength: 1,
          maxLength: 7
        }),
        (initial) => {
          let sum = 0;
          initial.forEach((value, i) => {
            const k = i + 1;
            sum += value;
            const print = Interpolate1(k, initial).Print;
            expect(valueAfter(print, `f (${k})`)).toBe(String(value));
            expect(valueAfter(print, `sum (${k})`)).toBe(String(sum));
          });
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("Interpolate2：f(k) 与由差分表逐项累加得到的数相同", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1e5, max: 1e5 }),
        fc.array(fc.integer({ min: -1e4, max: 1e4 }), {
          minLength: 1,
          maxLength: 6
        }),
        fc.integer({ min: 0, max: 12 }),
        (f0, delta, k) => {
          // 由各阶差（首项处）逐步推出数列
          let row = [f0, ...delta];
          for (let step = 0; step < k; step++) {
            row = row.map((v, i) => (i + 1 < row.length ? v + row[i + 1] : v));
          }
          expect(Interpolate2(k, f0, delta).y0).toBe(String(row[0]));
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("Interpolate3：内插式通过每个已知点", () => {
    fc.assert(
      fc.property(
        fc.uniqueArray(dec(-30, 30), { minLength: 1, maxLength: 6 }),
        fc.array(dec(-1000, 1000), { minLength: 6, maxLength: 6 }),
        (xs, ys) => {
          const points = xs.map((x, i) => [x, ys[i]]);
          for (const [x, y] of points) {
            expect(Interpolate3(x, points).f).toBe(decimalText(fromDecimal(y)));
          }
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("MeasureSols：与旧实现（三分法逼近）相差不超过 1e-9；极值点精确", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -30, max: 30 }),
        fc.integer({ min: 1, max: 20 }),
        fc.integer({ min: 1, max: 20 }),
        fc.integer({ min: 100, max: 1500 }),
        fc.integer({ min: 0, max: 200 }),
        fc.integer({ min: 0, max: 200 }),
        fc.boolean(),
        (d1, gap1, gap2, top, drop1, drop2, summer) => {
          const s = summer ? -1 : 1;
          const list = [
            d1,
            (top - s * drop1) / 100,
            d1 + gap1,
            top / 100,
            d1 + gap1 + gap2,
            (top - s * drop2) / 100
          ];
          const now = MeasureSols([0, 2, 4].map((i) => [list[i], list[i + 1]]));
          const old = legacy.MeasureSols([...list]);
          expect(Math.abs(Number(now.f) - old.f)).toBeLessThan(1e-9);
        }
      ),
      { numRuns: RUNS }
    );
    // 对称的三点：极值恰在中点
    expect(
      MeasureSols([
        [14.5, 7.95],
        [21.5, 7.96],
        [22.5, 7.95]
      ]).Print
    ).toMatch(/^f \(18\.5\) /);
    // 三点共线：取晷长较长的一端（旧实现得 1.0000000000000009）
    expect(
      MeasureSols([
        [1, 2],
        [2, 2],
        [3, 2]
      ]).Print
    ).toBe("f (1) = 2");
  });

  it("MeasureSols：曲线点覆盖观测区间，极值数据与结果一致", () => {
    const result = MeasureSols([
      ["14.5", "7.94855"],
      ["21.5", "7.9541"],
      ["22.5", "7.9455"]
    ]);
    expect(result.plot.observations).toEqual([
      ["14.5", "7.94855"],
      ["21.5", "7.9541"],
      ["22.5", "7.9455"]
    ]);
    expect(result.plot.curve).toHaveLength(41);
    expect(result.plot.curve[0]).toEqual(["14.5", "7.94855"]);
    expect(result.plot.curve[40][0]).toBe("22.5");
    expect(result.plot.extremum).toEqual(["18.33764258555133079848", result.f]);
  });
});

describe("大數不經浮點數", () => {
  it("Interpolate1 的 n 大於 2^53 時整數部分不失真", () => {
    const { Print } = Interpolate1("9007199254740993.5", [
      "1",
      "8",
      "27",
      "64"
    ]);
    expect(Print).toContain(
      `f (9007199254740993) = ${9007199254740993n ** 3n}`
    );
  });
});

describe("複核意見的回歸（2026-12-16）", () => {
  it("招差三按精確值判重：2^53 與 2^53 + 1 是兩個點", () => {
    const points = [
      ["9007199254740992", "0"],
      ["9007199254740993", "1"]
    ];
    expect(Interpolate3("9007199254740993", points).Print).toBe(
      "f (9007199254740993) = 1"
    );
  });
  it("招差二、招差一：有四捨五入過的項時整行用「≈」", () => {
    expect(Interpolate2(1, "5e-21", ["5e-21"]).yPrint).toBe(
      "f (1) ≈ 0.00000000000000000001 + 0.00000000000000000001 ≈ 0.00000000000000000001"
    );
    expect(Interpolate1(2, ["0", "5e-21"]).Print).toMatch(
      /^差分 ≈ 0\.00000000000000000001\n/
    );
  });
  it("科學記數法按小數點移動後的位數判斷，與普通寫法一致", async () => {
    const { exceedsDigits } =
      await import("../../src/calc/core/shared/fraction.js");
    expect(exceedsDigits("0.1234567890123456789e+30")).toBe(false);
    expect(exceedsDigits("123456789012345678900000000000")).toBe(false);
    expect(exceedsDigits("1e-300000000")).toBe(true);
    expect(exceedsDigits("1" + "0".repeat(40))).toBe(true);
    // 小數至多 40 位：1e-40 的分母是 10^40（41 位）也放行
    expect(exceedsDigits("1e-40")).toBe(false);
    expect(exceedsDigits("1e-41")).toBe(true);
    expect(
      fromDecimal("0.1234567890123456789e+30").equals(
        fromDecimal("123456789012345678900000000000")
      )
    ).toBe(true);
  });
});

describe("方程區間求根", () => {
  it("二次方程在指定區間找到根", () => {
    expect(HighEqua1InRange("1", "2", ["1", "0", "-2"])).toBe(
      "1.414213562373095"
    );
  });

  it("拒絕反向區間，即使兩端只在雙精度以外不同", () => {
    for (const [lower, upper] of [
      ["2", "1"],
      ["1.000000000000000001", "1"]
    ]) {
      expect(() => HighEqua1InRange(lower, upper, ["1", "-1"])).toThrow(
        expect.objectContaining({
          code: "lowerAboveUpper",
          params: { lower, upper }
        })
      );
    }
  });

  it("端點根及零寬度區間根直接返回", () => {
    const coefficients = ["1", "-3", "2"];
    expect(HighEqua1InRange("1", "3", coefficients)).toBe("1.000000000000000");
    expect(HighEqua1InRange("0", "1", coefficients)).toBe("1.000000000000000");
    expect(HighEqua1InRange("2", "2", coefficients)).toBe("2.000000000000000");
  });

  it("零寬度非根及端點同號區間明確報無根", () => {
    expect(() => HighEqua1InRange("1", "1", ["1", "0", "-2"])).toThrowError(
      "[高次方程] 無解，可能估根錯誤"
    );
    expect(() => HighEqua1InRange("1", "2", ["1", "0", "1"])).toThrowError(
      "[高次方程] 無解，可能估根錯誤"
    );
  });

  it("多根區間返回最左根", () => {
    expect(HighEqua1InRange("-2", "2", ["1", "3", "0", "-2"])).toBe(
      "-1.000000000000000"
    );
  });

  it("同號端點之間的重根仍可找到", () => {
    expect(HighEqua1InRange("0", "2", ["1", "-2", "1"])).toBe(
      "1.000000000000000"
    );
  });

  it("找出不能用有限小數表示的最左重根", () => {
    expect(HighEqua1InRange("0", "1", ["9", "-6", "1"])).toBe(
      "0.333333333333333"
    );
    expect(HighEqua1InRange("0", "3", ["9", "-24", "13", "-2"])).toBe(
      "0.333333333333333"
    );
  });

  it("很小但爲正的極小值不是重根", () => {
    expect(() => HighEqua1InRange("-1", "1", ["1", "0", "1e-39"])).toThrow(
      expect.objectContaining({ code: "noRootInRange" })
    );
  });

  it("繪圖求值與區間求根都接受數字前後的空白", () => {
    expect(EvaluatePolynomial(" 2 ", [" 1 ", "\t-1 "])).toBe("1");
    expect(HighEqua1InRange(" 0 ", " 2 ", [" 1 ", " -1 "])).toBe(
      "1.000000000000000"
    );
  });

  it("以霍納法計算指定位置的多項式值", () => {
    expect(EvaluatePolynomial("2", ["1", "0", "-2"])).toBe("2");
  });
});

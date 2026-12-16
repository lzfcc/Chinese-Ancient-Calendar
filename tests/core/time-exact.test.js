// time 的精确运算（辰刻、夜籌改用分数，2026-12-15）。
// 这几个函数的结果在分段边界上有意与旧实现不同（旧实现有浮点误差），所以不做逐位差分，而是检查：
// 边界以外与旧实现相同；不同之处都恰在边界上；「現代」一行等于独立计算的精确值；结果中没有 undefined、NaN。
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import * as legacy from "../../src/Cal/time/decimal2clock.mjs";
import { BindClock1 } from "../../src/calc/core/time/clock.js";
import { BindNightClock } from "../../src/calc/core/time/night-clock.js";
import { Deci2Stage } from "../../src/calc/core/time/stage.js";
import { deci2hms } from "../../src/calc/core/time/hms.js";
import { jd2Date } from "../../src/calc/core/time/jd2date.js";
import {
  Fraction,
  fromDecimal,
  fromFractionDigits,
  fromNumberExact,
  frac,
  floorInt,
  toFixed
} from "../../src/calc/core/shared/fraction.js";
import { dayBoundary, fractionDigits } from "../diff/arbitraries.js";

const RUNS = Number(process.env.DIFF_RUNS) || 2000;

/** 小数点后的数字 ⇒ 精确的「時:分:秒.百分秒」（BigInt 独立计算） */
const exactHms = (digits) => {
  const cs = (BigInt(digits) * 8640000n) / 10n ** BigInt(digits.length);
  const pad = (n) => String(n).padStart(2, "0");
  const sec = cs / 100n;
  return `${pad(sec / 3600n)}:${pad((sec / 60n) % 60n)}:${pad(sec % 60n)}.${pad(cs % 100n)}`;
};

const wellFormed = (rows) =>
  rows.every((row) => !/undefined|NaN/.test(row.data));

describe("辰刻（BindClock1）", () => {
  it("1–4 位的全部输入：各制度与旧实现相同，「現代」为精确值", () => {
    for (let len = 1; len <= 4; len++) {
      for (let i = 0; i < 10 ** len; i++) {
        const digits = String(i).padStart(len, "0");
        const [modern, ...rest] = BindClock1(digits);
        const [, ...legacyRest] = legacy.BindClock1(digits);
        expect(modern.data, digits).toBe(exactHms(digits));
        expect(rest, digits).toEqual(legacyRest);
      }
    }
  });

  it("边界附近与长输入：「現代」为精确值，结果完整", () => {
    fc.assert(
      fc.property(
        fc.oneof(fractionDigits(dayBoundary), fc.stringMatching(/^\d{1,30}$/)),
        (digits) => {
          const rows = BindClock1(digits);
          expect(rows[0].data).toBe(exactHms(digits));
          expect(wellFormed(rows)).toBe(true);
        }
      ),
      { numRuns: RUNS }
    );
  });

  it.each([
    ["3", "07:12:00.00"], // 0.3 日恰爲 7.2 時；舊實現得 07:11:59.99
    ["29", "06:57:36.00"],
    ["125", "03:00:00.00"]
  ])("%s ⇒ %s", (digits, hms) => {
    expect(BindClock1(digits)[0].data).toBe(hms);
  });
});

describe("夜籌（BindNightClock）", () => {
  /** 时刻恰在昏、明、更、籌、内中更點、攢點的分界上 */
  const onBoundary = (digits, rise, light) => {
    const T = fromFractionDigits(digits);
    const Ri = fromFractionDigits(rise);
    const L = fromDecimal(String(light)).div(100);
    const Dawn = Ri.sub(L);
    const Dusk = new Fraction(1).sub(Ri).add(L);
    const Night = Ri.sub(L).mul(2);
    const D = (T.lt(Dawn) ? T.add(1) : T).sub(Dusk);
    const GR = Night.div(5);
    const CR = Night.div(25);
    const GR3 = GR.sub(new Fraction(2, 100));
    const integral = (q) => q.d === 1n;
    return (
      T.equals(Dawn) ||
      T.equals(Dusk) ||
      integral(D.div(GR)) ||
      integral(frac(D.div(GR)).mul(GR).div(CR)) ||
      integral(D.div(GR3)) ||
      integral(frac(D.div(GR3)).mul(GR3).div(CR)) ||
      D.add(Dusk).equals(new Fraction(9, 10).add(Dawn)) ||
      T.equals(Ri.sub(new Fraction(1, 10)))
    );
  };
  const run = (fn, ...args) => {
    try {
      return fn(...args);
    } catch (error) {
      return error.message;
    }
  };

  it("1–3 位时刻 × 6 种日出 × 3 种昏明：与旧实现不同之处都恰在分界上", () => {
    let differing = 0;
    for (const rise of ["2", "22", "25", "275", "3", "3125"]) {
      for (const light of [2, 2.5, 3]) {
        for (let len = 1; len <= 3; len++) {
          for (let i = 0; i < 10 ** len; i++) {
            const digits = String(i).padStart(len, "0");
            const now = run(BindNightClock, digits, rise, light);
            if (Array.isArray(now)) expect(wellFormed(now)).toBe(true);
            const old = run(legacy.BindNightClock, digits, rise, light);
            if (JSON.stringify(now) === JSON.stringify(old)) continue;
            differing++;
            expect(onBoundary(digits, rise, light), digits).toBe(true);
          }
        }
      }
    }
    expect(differing).toBeGreaterThan(0);
  });

  it("恰在「明」：唐、宋兩行不顯示（R49-8；舊實現因 0.2 − 0.02 ≠ 0.18 未判爲明）", () => {
    expect(BindNightClock("18", "2", 2)).toEqual([
      { title: "宋以後內中", data: "攢點後8.00刻" }
    ]);
  });

  it("恰在「昏」：屬夜中，爲初更一點（舊實現報「請輸入夜中時刻」）", () => {
    expect(BindNightClock("82", "2", 2)).toEqual([
      { title: "唐", data: "甲辰刻" },
      { title: "宋以後", data: "初更一點" },
      { title: "宋以後內中", data: "初更一點" }
    ]);
  });
});

describe("分段（Deci2Stage）", () => {
  it("0 至 30 度、三位小數以內的全部輸入與舊實現相同", () => {
    for (let i = 0; i <= 30000; i++) {
      const x = i / 1000;
      expect(Deci2Stage(x), String(x)).toEqual(legacy.Deci2Stage(x));
    }
  });

  it("按輸入的十進制值精確歸段：略小於 1/12 的 0.08333333333333333 屬第 0 段（舊實現乘 12 捨入爲 1，落入下一段）", () => {
    expect(Deci2Stage(0.08333333333333333)[0].data).toBe("0 度");
    expect(Deci2Stage("0.0833333333333333333334")[0].data).toBe("0 度彊");
    expect(legacy.Deci2Stage(0.08333333333333333)[0].data).toBe("0 度彊");
  });
});

describe("時分秒（deci2hms）", () => {
  it.each([NaN, Infinity, -Infinity])("%s ⇒ 00:00:00.00，不輸出 NaN", (x) => {
    expect(deci2hms(x)).toEqual({
      hm: "00:00",
      hms: "00:00:00",
      hmsms: "00:00:00.00"
    });
    expect(jd2Date(x).hmsms).toBe("00:00:00.00");
  });
});

describe("shared/fraction.js 的辅助函数", () => {
  it("十进制解析（含科学记数法）", () => {
    expect(fromDecimal("2.5").equals(new Fraction(5, 2))).toBe(true);
    expect(fromDecimal("-1.25e-3").equals(new Fraction(-1, 800))).toBe(true);
    expect(fromDecimal(".75").equals(new Fraction(3, 4))).toBe(true);
    expect(fromDecimal("1e+21").equals(new Fraction(10n ** 21n, 1n))).toBe(
      true
    );
    expect(() => fromDecimal("1.2.3")).toThrow(RangeError);
    expect(() => fromDecimal("")).toThrow(RangeError);
  });

  it("toFixed 四舍五入（中间值取绝对值较大的一边，同 Number.prototype.toFixed）", () => {
    expect(toFixed(fromDecimal("0.0425"), 3)).toBe("0.043");
    expect(toFixed(fromDecimal("-0.0425"), 3)).toBe("-0.043");
    expect(toFixed(new Fraction(8), 2)).toBe("8.00");
    expect(toFixed(new Fraction(2, 3), 6)).toBe("0.666667");
  });

  it("frac、floorInt 对负数", () => {
    expect(frac(new Fraction(-7, 2)).equals(new Fraction(1, 2))).toBe(true);
    expect(floorInt(new Fraction(-7, 2))).toBe(-4);
  });

  it("fromNumberExact 得到浮点数的精确值（new Fraction(0.1) 则是近似的 1/10）", () => {
    fc.assert(
      fc.property(fc.double({ min: -1e150, max: 1e150, noNaN: true }), (x) => {
        if (x !== 0 && Math.abs(x) < 1e-150) return;
        expect(fromNumberExact(x).valueOf()).toBe(x === 0 ? 0 : x);
      })
    );
    expect(fromNumberExact(0.1).gt(new Fraction(1, 10))).toBe(true);
    expect(new Fraction(0.1).equals(new Fraction(1, 10))).toBe(true);
  });
});

describe("複核意見的回歸（2026-12-16）", () => {
  it("日內分段：大於 2^53 的度數不失真", () => {
    expect(Deci2Stage("9007199254740993.25").map((r) => r.data)).toEqual([
      "9007199254740993 度少",
      "9007199254740993 度半弱",
      "9007199254740993 度半弱"
    ]);
  });
});

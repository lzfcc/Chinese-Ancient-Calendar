// 同餘模塊改用 fraction.js 精確計算（2026-12-16），結果有意與舊實現不同，所以不逐位比較，而是檢查必須成立的性質：
// 結果滿足所解的方程或同餘式、是最小的解，以及舊實現正確的範圍內（小整數、有解）與舊實現相同。
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { ContinuedFrac1 as legacyContinuedFrac1 } from "../../src/Cal/congruence/continued-frac1.mjs";
import { ContinuedFrac1 } from "../../src/calc/core/congruence/continued-fraction.js";
import { Fraction, fromDecimal } from "../../src/calc/core/shared/fraction.js";
import * as legacyGcd from "../../src/Cal/congruence/gcdlcm.mjs";
import * as legacyQiuyi from "../../src/Cal/congruence/qiuyi.mjs";
import * as legacyContFrac from "../../src/Cal/congruence/continued-frac.mjs";
import * as legacyDenom from "../../src/Cal/congruence/denom.mjs";
import * as legacyOrigin from "../../src/Cal/congruence/origin.mjs";
import * as legacyExhau from "../../src/Cal/congruence/exhaustion.mjs";
import * as gcd from "../../src/calc/core/congruence/gcd.js";
import { CongruenceModulo } from "../../src/calc/core/congruence/qiuyi.js";
import { ContinuedFrac } from "../../src/calc/core/congruence/continued-fraction.js";
import { DecomposePrimeFactor } from "../../src/calc/core/congruence/tiaorifa.js";
import * as indeterm from "../../src/calc/core/congruence/indeterminate.js";
import { Sunzi } from "../../src/calc/core/congruence/sunzi.js";
import { ZhangModulo } from "../../src/calc/core/congruence/zhang.js";
import * as origin from "../../src/calc/core/congruence/origin.js";
import * as exhau from "../../src/calc/core/congruence/exhaustion.js";

const RUNS = Math.max(
  200,
  Math.ceil((Number(process.env.DIFF_RUNS) || 2000) / 5)
);

/** 小數字符串：整數部分與至多 digits 位小數，可帶負號 */
const decimal = (digits, negative = true) =>
  fc
    .tuple(
      fc.boolean(),
      fc.bigInt({ min: 0n, max: 10n ** 12n }),
      fc.stringMatching(new RegExp(`^[0-9]{0,${digits}}$`))
    )
    .map(
      ([minus, int, frac]) =>
        (negative && minus ? "-" : "") + int + (frac ? "." + frac : "")
    );

/** [a₀; a₁, …, aₙ] 的值 */
const evaluate = (terms) =>
  terms
    .slice(0, -1)
    .reduceRight(
      (acc, a) => new Fraction(a).add(acc.inverse()),
      new Fraction(terms.at(-1))
    );

describe("ContinuedFrac1 精確計算", () => {
  it("各項還原後精確等於輸入；末項以外各項 ≥ 1，最後一個漸進分數就是輸入", () => {
    fc.assert(
      fc.property(decimal(20), (x) => {
        const { ans, step } = ContinuedFrac1(x);
        expect(evaluate(ans).equals(fromDecimal(x))).toBe(true);
        for (const a of ans.slice(1)) expect(BigInt(a) >= 1n).toBe(true);
        if (ans.length > 2) expect(ans.at(-1)).not.toBe("1");
        const last = step
          .trim()
          .split("\n")
          .at(-1)
          .replace(/^\u3000\(\d+\) /, "");
        expect(
          new Fraction(last.replace("漸進分數：", "")).equals(fromDecimal(x))
        ).toBe(true);
      }),
      { numRuns: RUNS }
    );
  });

  it("非負且小數位數少時各項與舊實現相同", () => {
    fc.assert(
      fc.property(decimal(6, false), (x) => {
        fc.pre(x.includes(".") && !/\.0*$/.test(x));
        expect(ContinuedFrac1(x).ans.map(Number)).toEqual(
          legacyContinuedFrac1(x).ans
        );
      }),
      { numRuns: RUNS }
    );
  });

  it("圓周率與負數的例子", () => {
    const pi = ContinuedFrac1("3.14159265358979");
    expect(pi.ans.slice(0, 5)).toEqual(["3", "7", "15", "1", "292"]);
    expect(pi.step).toMatch(
      /^漸進分數：3\n\u3000\(1\) 22\/7\n\u3000\(2\) 333\/106\n\u3000\(3\) 355\/113\n/
    );
    const neg = ContinuedFrac1("-3.25");
    expect(neg.ansPrint).toBe("-3.25 = [-4,1,3]");
    expect(neg.step).toBe("漸進分數：-4\n\u3000(1) -3/1\n\u3000(2) -13/4\n");
  });
});

// ---- 2026-12-16 同餘模塊全部改爲精確計算 ----

const big = (s) => BigInt(s);
const bmod = (a, m) => ((a % m) + m) % m;
const bgcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : bgcd(b, a % b));
const pos = (max) => fc.integer({ min: 1, max });
/** 30 位以內的正整數字符串 */
const bigPos = fc.bigInt({ min: 1n, max: 10n ** 30n }).map(String);

describe("最大公因數、最小公倍數", () => {
  it("gcd 整除各數、lcm 是各數的倍數；小整數時與舊實現相同", () => {
    fc.assert(
      fc.property(fc.array(bigPos, { minLength: 1, maxLength: 6 }), (list) => {
        const { gcd: g, lcm } = gcd.GcdLcmGroup(list);
        for (const x of list) {
          expect(big(x) % big(g)).toBe(0n);
          expect(big(lcm) % big(x)).toBe(0n);
        }
        const quotients = list.map((x) => big(lcm) / big(x));
        expect(quotients.reduce(bgcd)).toBe(1n);
      }),
      { numRuns: RUNS }
    );
    fc.assert(
      fc.property(
        fc.array(pos(10000).map(String), { minLength: 1, maxLength: 6 }),
        (list) => {
          expect(gcd.GcdLcmGroup(list).Print).toBe(
            legacyGcd.GcdLcmGroup(list).Print
          );
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("分數的最小公倍數是各分數的整數倍；小整數時與舊實現相同（真分數不寫「0 + 」）", () => {
    const pairs = fc.array(fc.tuple(pos(300), pos(300)), {
      minLength: 1,
      maxLength: 5
    });
    fc.assert(
      fc.property(pairs, (list) => {
        const input = list.map(([n, d]) => [String(n), String(d)]);
        const lcm = new Fraction(gcd.FracLcm1(input).lcmResult);
        for (const [n, d] of list) {
          const k = lcm.div(new Fraction(n, d));
          expect(k.equals(k.floor())).toBe(true);
        }
        expect(gcd.FracLcm1(input).lcmFracPrint).toBe(
          legacyGcd
            .FracLcm1(input.flat())
            .lcmFracPrint.replace(" = 0 + ", " = ")
        );
      }),
      { numRuns: RUNS }
    );
  });
});

describe("大衍求一", () => {
  it("衍數 × 乘率 ≡ 1 (mod 定母)，1 ≤ 乘率 < 定母；正數時與舊實現相同", () => {
    fc.assert(
      fc.property(
        fc.bigInt({ min: -(10n ** 25n), max: 10n ** 25n }),
        fc.bigInt({ min: 2n, max: 10n ** 25n }),
        (a, b) => {
          fc.pre(bgcd(a, b) === 1n);
          const r = CongruenceModulo(String(a), String(b));
          const x = big(r.Result);
          expect(bmod(a * x, b)).toBe(1n);
          expect(x >= 1n && x < b).toBe(true);
          expect(big(r.Yong)).toBe(a * x);
          expect(big(r.SmallNumer) * b).toBe(a * x - 1n);
        }
      ),
      { numRuns: RUNS }
    );
    fc.assert(
      fc.property(pos(100000), fc.integer({ min: 2, max: 100000 }), (a, b) => {
        fc.pre(Number(bgcd(big(a), big(b))) === 1 && a < b);
        expect(CongruenceModulo(a, b).Print).toBe(
          legacyQiuyi.CongruenceModulo(a, b).Print
        );
      }),
      { numRuns: RUNS }
    );
  });
});

describe("分數的連分數", () => {
  it("還原後等於 a/b；正整數時與舊實現相同", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100000, max: 100000 }),
        pos(100000),
        (a, b) => {
          const { z, Result } = ContinuedFrac(a, b);
          expect(evaluate(z).equals(new Fraction(a, b))).toBe(true);
          if (a >= 0)
            expect(Result).toBe(legacyContFrac.ContinuedFrac(a, b).Result);
        }
      ),
      { numRuns: RUNS }
    );
  });
});

describe("不定方程與調日法", () => {
  it("IndetermEqua1：a·x + b·y = z，x 爲最小非負解", () => {
    fc.assert(
      fc.property(
        fc.bigInt({ min: -(10n ** 20n), max: 10n ** 20n }),
        fc.bigInt({ min: -(10n ** 20n), max: 10n ** 20n }),
        fc.bigInt({ min: -(10n ** 20n), max: 10n ** 20n }),
        (a, b, z) => {
          fc.pre(a !== 0n && b !== 0n && z % bgcd(a, b) === 0n);
          const r = indeterm.IndetermEqua1(String(a), String(b), String(z));
          const [x, y] = [big(r.x), big(r.y)];
          expect(a * x + b * y).toBe(z);
          const period = (b < 0n ? -b : b) / bgcd(a, b);
          expect(x >= 0n && x < period).toBe(true);
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("IndetermEqua：日法 = 彊母·彊數 + 弱母·弱數，0 ≤ 弱數 < 彊母；彊弱數皆正時與舊實現相同", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 300 }),
        fc.integer({ min: 2, max: 300 }),
        pos(1000000),
        (a, b, z) => {
          fc.pre(Number(bgcd(big(a), big(b))) === 1);
          let r;
          try {
            r = indeterm.IndetermEqua(a, b, z);
          } catch (error) {
            expect(error.code).toBe("noSolution");
            return;
          }
          const m = /【日法】(\d+) = (\d+)×(\d+) \+ (\d+)×(\d+)/.exec(
            r.Decompose
          );
          const [x, y] = [Number(m[3]), Number(m[5])];
          expect(a * x + b * y).toBe(z);
          expect(y >= 0 && y < a && x >= 0).toBe(true);
          if (x > 0 && y > 0) {
            expect(r.LunarFrac1).toBe(
              String(legacyOrigin.IndetermEqua(a, b, z).LunarFrac1)
            );
          }
        }
      ),
      { numRuns: RUNS }
    );
  });

  it("DecomposePrimeFactor：三法所得朔餘/日法都等於輸入之比，與舊實現的分解相同", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100, max: 20000 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        (b, t) => {
          const small = 9 / 17;
          const big26 = 26 / 49;
          const a = Math.round((small + t * (big26 - small)) * b);
          fc.pre(a / b >= small && a / b <= big26);
          const r = DecomposePrimeFactor(a, b, 26, 49);
          const ratio = new Fraction(a, b);
          for (const row of [r.Result[1], r.Result[2]]) {
            const n = new Fraction(row.data[0].split(" = ")[0]);
            const d = new Fraction(row.data[1].split(" = ")[0]);
            expect(n.div(d).equals(ratio)).toBe(true);
          }
          const old = legacyDenom.DecomposePrimeFactor(a, b, 26, 49);
          for (let k = 0; k < 2; k++) {
            expect(r.Result[k].data.slice(0, 2)).toEqual(
              old.Result[k].data.slice(0, 2)
            );
          }
        }
      ),
      { numRuns: RUNS }
    );
  });
});

describe("大衍總數術", () => {
  it("解滿足每個同餘式、0 ≤ x < 衍母（模數不必互質）；有解時與舊實現相同", () => {
    const system = fc.array(
      fc.tuple(
        fc.integer({ min: 0, max: 200 }),
        fc.integer({ min: 1, max: 200 })
      ),
      { minLength: 1, maxLength: 5 }
    );
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10 ** 9 }), system, (x0, pairs) => {
        // 由一個已知的 x₀ 造出必定有解的同餘式組
        const input = pairs.map(([, m]) => [String(x0 % m), String(m)]);
        const { x, S } = Sunzi(input);
        const lcm = pairs
          .map(([, m]) => big(m))
          .reduce((p, m) => (p * m) / bgcd(p, m));
        expect(big(S)).toBe(lcm);
        expect(big(x)).toBe(big(x0) % lcm);
        const moduli = pairs.map(([, m]) => m);
        if (new Set(moduli).size === moduli.length) {
          const legacyInput = input.map((pair) => pair.join(",")).join(";");
          expect(Sunzi(input).Print).toBe(
            legacyOrigin.Sunzi(legacyInput).Print
          );
        }
      }),
      { numRuns: RUNS }
    );
  });
});

describe("章蔀紀元", () => {
  it("各週期內歲、月（、日、干支）同時復始；與舊實現相同", () => {
    fc.assert(
      fc.property(
        pos(500),
        fc.integer({ min: 2, max: 2000 }),
        pos(1000),
        fc.integer({ min: 2, max: 2000 }),
        (sf, sd, lf, d) => {
          const r = ZhangModulo(sf, sd, lf, d);
          const year = new Fraction(sf, sd).add(365);
          const month = new Fraction(lf, d).add(29);
          const months = new Fraction(r.ZhangRange).mul(year).div(month);
          expect(months.equals(months.floor())).toBe(true);
          const ji = new Fraction(r.JiRange).mul(year).div(60);
          expect(ji.equals(ji.floor())).toBe(true);
          expect(big(r.YuanRange) % 60n).toBe(0n);
        }
      ),
      { numRuns: RUNS }
    );
    for (const args of [
      [9589, 39491, 2090, 3939],
      [1, 4, 499, 940],
      [5461, 22338, 146595, 276284],
      [4108, 16900, 8967, 16900],
      [1801, 7420, 3937, 7420]
    ]) {
      expect(ZhangModulo(...args).Print).toBe(
        legacyOrigin.ZhangModulo(...args).Print
      );
    }
  });
});

describe("演紀上元", () => {
  it("開禧曆積年 7848180（原代碼字符串拼接得 7672680，suspected-bugs #71）且滿足三個同餘式", () => {
    const r = origin.OriginModulo(
      16900,
      4108,
      "12+7540/16900",
      "10+11671/16900"
    );
    expect(r.Origin).toBe("7848180");
    const N = 7848180n;
    const S = 365n * 16900n + 4108n;
    const L = 29n * 16900n + 8967n;
    expect(N % 60n).toBe(0n);
    expect((N * S) % (60n * 16900n)).toBe(11n * 16900n + 7540n);
    expect((N * S) % L).toBe(9n * 16900n + 11671n);
  });

  it("OriginModulo 的解滿足同餘式且最小", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 200, max: 3000 }),
        fc.integer({ min: 0, max: 10 ** 6 }),
        (D, k) => {
          const Dn = big(D);
          const SF = BigInt(Math.floor(D * 0.2425));
          let L;
          try {
            L = big(indeterm.IndetermEqua(49, 17, D).LunarFrac1) + 29n * Dn;
          } catch {
            return;
          }
          const S = 365n * Dn + SF;
          const N0 = 60n * big(k);
          const O = (N0 * S) % (60n * Dn);
          const F = (N0 * S) % L;
          const text = (x) => `${x / Dn + 1n}+${x % Dn}/${D}`;
          const r = origin.OriginModulo(D, String(SF), text(O), text(F));
          const N = big(r.Origin);
          expect(N > 0n && N % 60n === 0n).toBe(true);
          expect((N * S) % (60n * Dn)).toBe(O);
          expect((N * S) % L).toBe(F);
          if (N0 > 0n) expect(N <= N0).toBe(true);
        }
      ),
      { numRuns: Math.ceil(RUNS / 4) }
    );
  });

  it("OriginModulo2：四分曆入元 1115 年；所得年數使冬至、經朔都相合", () => {
    expect(origin.OriginModulo2(1, 4, 499, 940, "34+3/4", "11+410/940")).toBe(
      legacyOrigin.OriginModulo2(1, 4, 499, 940, "34+3/4", "11+410/940")
    );
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 ** 5 }), (N0) => {
        const year = new Fraction(1, 4).add(365);
        const month = new Fraction(499, 940).add(29);
        const X = year.mul(N0);
        const sols = X.mod(60);
        const first = X.sub(X.mod(month)).mod(60);
        const text = (x) => {
          const day = x.floor();
          const rest = x.sub(day).mul(3760);
          return `${day.add(1).toFraction()}+${rest.toFraction()}/3760`;
        };
        const N = Number(
          origin
            .OriginModulo2(1, 4, 499, 940, text(sols), text(first))
            .match(/入元 (\d+)/)[1]
        );
        expect(N <= N0).toBe(true);
        const Y = year.mul(N);
        expect(Y.mod(60).equals(sols)).toBe(true);
        expect(Y.sub(Y.mod(month)).mod(60).equals(first)).toBe(true);
      }),
      { numRuns: Math.ceil(RUNS / 4) }
    );
  });
});

describe("暴力搜索", () => {
  it.each([
    ["ExhauDenom", [0.5305949, 0.53059491, 10]],
    ["ExhauDenom", [0.5305, 0.5306, 1]],
    [
      "ExhauConst",
      [1714, 7060, 73147137, 27.21222, 0.01, 23.578, 23.581, 0.0001]
    ],
    ["ExhauConst", [2364, 9740, 75638987, 27.21222, 0.00005, 24.798, 24.8, 1]]
  ])("%s 與舊實現相同 %#", (name, args) => {
    expect(exhau[name](...args)).toBe(legacyExhau[name](...args));
  });

  it("ExhauOrigin 與舊實現相同；條件寬時只列出前若干個", () => {
    const args = [2427762, 3746, 7060, 49.248, 49.252, 24.291, 24.299];
    expect(exhau.ExhauOrigin(...args)).toBe(legacyExhau.ExhauOrigin(...args));
    const wide = exhau.ExhauOrigin(2427762, 3746, 7060, 0, 60, 0, 60);
    expect(wide.split(", ").length).toBe(exhau.MAX_YEARS_LISTED + 1);
    expect(wide).toContain("只列出前 1000 個");
  }, 60000);
});

describe("複核意見的回歸（2026-12-16）", () => {
  it("窮舉上元：朔策大於 60 日時不漏年份（與舊實現相同）", () => {
    const args = [0, 101, 1, 19, 21, 0, 60];
    const years = exhau
      .ExhauOrigin(...args)
      .split(", ")
      .slice(0, 50);
    expect(years.slice(0, 3)).toEqual(["該年積年 100000", "100012", "100036"]);
    expect(
      legacyExhau
        .ExhauOrigin(...args)
        .split(", ")
        .slice(0, 50)
    ).toEqual(years);
  }, 60000);
  it("孫子定理的解寫不盡 20 位小數時顯示精確分數", () => {
    expect(Sunzi([["0.000000000000000000001", "3"]]).Print).toBe(
      "x = 1/1000000000000000000000 + 3n (n = 0, 1, 2 ...)"
    );
  });
  it("窮舉上元：朔策大到超出安全整數時報錯，不靜默給出「沒有符合條件」", () => {
    expect(() =>
      exhau.ExhauOrigin(
        "0000000000001",
        "1" + "0".repeat(30),
        "1" + "0".repeat(13),
        -1,
        60,
        -1e-14,
        1e-14
      )
    ).toThrow(expect.objectContaining({ code: "tooManyDigits" }));
  });
});

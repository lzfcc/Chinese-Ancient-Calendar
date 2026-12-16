// 連分數 ContinuedFrac1 改用 fraction.js 精確計算（原代碼用普通浮點數表示分數，suspected-bugs #70），
// 結果有意與舊實現不同，所以檢查必須成立的性質：由各項還原的值精確等於輸入、各漸進分數是同一遞推的結果、
// 非負且位數少（舊實現不溢出）時各項與舊實現相同。
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { ContinuedFrac1 as legacyContinuedFrac1 } from "../../src/Cal/congruence/continued-frac1.mjs";
import { ContinuedFrac1 } from "../../src/calc/core/congruence/continued-fraction.js";
import { Fraction, fromDecimal } from "../../src/calc/core/shared/fraction.js";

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

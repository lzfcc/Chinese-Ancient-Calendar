// congruence 领域：src/Cal/congruence 与 src/calc/core/congruence 的差分测试。
// 旧实现在大数或不合理输入下会长时间循环（调日法、不定方程逐一试值），随机输入限制在小范围内。
import fc from "fast-check";
import { describe } from "vitest";
import * as legacyGcd from "../../src/Cal/congruence/gcdlcm.mjs";
import * as legacyQiuyi from "../../src/Cal/congruence/qiuyi.mjs";
import * as legacyContFrac from "../../src/Cal/congruence/continued-frac.mjs";
import * as legacyDenom from "../../src/Cal/congruence/denom.mjs";
import * as legacyOrigin from "../../src/Cal/congruence/origin.mjs";
import * as legacyExhau from "../../src/Cal/congruence/exhaustion.mjs";
import * as gcd from "../../src/calc/core/congruence/gcd.js";
import * as qiuyi from "../../src/calc/core/congruence/qiuyi.js";
import * as contFrac from "../../src/calc/core/congruence/continued-fraction.js";
import * as tiaorifa from "../../src/calc/core/congruence/tiaorifa.js";
import * as indeterm from "../../src/calc/core/congruence/indeterminate.js";
import * as sunzi from "../../src/calc/core/congruence/sunzi.js";
import * as zhang from "../../src/calc/core/congruence/zhang.js";
import * as origin from "../../src/calc/core/congruence/origin.js";
import * as exhau from "../../src/calc/core/congruence/exhaustion.js";
import { diffTest } from "./run.js";

const RUNS = Number(process.env.DIFF_RUNS) || 2000;
const SLOW = Math.max(50, Math.ceil(RUNS / 10));

/** 正整数为主，少量 0、负数与数字字符串 */
const int = (max) =>
  fc.oneof(
    { weight: 6, arbitrary: fc.integer({ min: 1, max }) },
    { weight: 2, arbitrary: fc.integer({ min: 1, max }).map(String) },
    { weight: 1, arbitrary: fc.integer({ min: -max, max: 0 }) }
  );

const intList = (max, maxLength) =>
  fc.array(fc.integer({ min: 1, max }).map(String), {
    minLength: 1,
    maxLength
  });

/** 孫子定理的輸入：「餘數,模數;…」 */
const sunziText = fc
  .array(
    fc
      .tuple(fc.integer({ min: 0, max: 60 }), fc.integer({ min: 1, max: 60 }))
      .map(([r, m]) => `${r},${m}`),
    { minLength: 1, maxLength: 5 }
  )
  .map((pairs) => pairs.join(";"));

describe("congruence.gcd", () => {
  diffTest(
    "GcdLcmGroup",
    legacyGcd.GcdLcmGroup,
    gcd.GcdLcmGroup,
    fc.tuple(intList(10000, 6))
  );
  diffTest(
    "FracLcm1",
    legacyGcd.FracLcm1,
    gcd.FracLcm1,
    fc
      .array(fc.integer({ min: 1, max: 200 }).map(String), {
        minLength: 1,
        maxLength: 5
      })
      .chain((a) =>
        fc
          .array(fc.integer({ min: 1, max: 200 }).map(String), {
            minLength: a.length,
            maxLength: a.length
          })
          .map((b) => [a.flatMap((x, i) => [x, b[i]])])
      )
  );
});

describe("congruence.qiuyi", () => {
  diffTest(
    "CongruenceModulo",
    legacyQiuyi.CongruenceModulo,
    qiuyi.CongruenceModulo,
    fc.tuple(int(100000), int(100000))
  );
});

describe("congruence.contfrac", () => {
  diffTest(
    "ContinuedFrac",
    legacyContFrac.ContinuedFrac,
    contFrac.ContinuedFrac,
    fc.tuple(int(100000), int(100000))
  );
  // ContinuedFrac1 改用精確分數，結果有意不同，由 tests/core/congruence-exact.test.js 檢查
});

describe("congruence.tiaorifa", () => {
  diffTest(
    "DecomposePrimeFactor",
    legacyDenom.DecomposePrimeFactor,
    tiaorifa.DecomposePrimeFactor,
    fc.tuple(int(2000), int(2000), int(100), int(100)),
    { numRuns: SLOW }
  );
});

describe("congruence.indeterm", () => {
  diffTest(
    "IndetermEqua",
    legacyOrigin.IndetermEqua,
    indeterm.IndetermEqua,
    fc.tuple(int(200), int(200), int(5000)),
    { numRuns: SLOW }
  );
  diffTest(
    "IndetermEqua1",
    legacyOrigin.IndetermEqua1,
    indeterm.IndetermEqua1,
    fc.tuple(int(200), int(200), int(5000)),
    { numRuns: SLOW }
  );
  diffTest("Sunzi", legacyOrigin.Sunzi, sunzi.Sunzi, fc.tuple(sunziText));
});

describe("congruence.origin", () => {
  diffTest(
    "ZhangModulo",
    legacyOrigin.ZhangModulo,
    zhang.ZhangModulo,
    fc.tuple(int(50), int(200), int(1000), int(3000)),
    { numRuns: SLOW }
  );
  // 上元積年要解多組同餘式，隨機輸入多半無意義，只比較金標準與歷代曆法的樣例
  const originExamples = [
    [16900, 4108, "12+7540/16900", "10+11671/16900"],
    [940, 235, "0", "0"],
    [1340, 328, "5+10/1340", "3+100/1340"]
  ];
  diffTest(
    "OriginModulo",
    legacyOrigin.OriginModulo,
    origin.OriginModulo,
    fc.constantFrom(...originExamples),
    { numRuns: 10 }
  );
  diffTest(
    "OriginModulo2",
    legacyOrigin.OriginModulo2,
    origin.OriginModulo2,
    fc.constantFrom(
      [1, 4, 499, 940, "34+3/4", "11+410/940"],
      [1, 4, 499, 940, "0", "0"],
      [385, 1539, 20, 81, "10+20/81", "5+60/81"]
    ),
    { numRuns: 10 }
  );
});

describe("congruence.exhaustion", () => {
  // 每次調用要試數萬到一億個值，只比較金標準與個別固定樣例
  diffTest(
    "ExhauDenom",
    legacyExhau.ExhauDenom,
    exhau.ExhauDenom,
    fc.constantFrom([0.5305, 0.5306, 1], [0.53, 0.531, 100], [0.6, 0.5, 1]),
    { numRuns: 3 }
  );
  diffTest(
    "ExhauConst",
    legacyExhau.ExhauConst,
    exhau.ExhauConst,
    fc.constantFrom(
      [2364, 9740, 75638987, 27.21222, 0.00005, 24.798, 24.8, 1],
      [1714, 7060, 73147137, 27.21222, 0.01, 0, 1, 0.5]
    ),
    { numRuns: 2 }
  );
  diffTest(
    "ExhauOrigin",
    legacyExhau.ExhauOrigin,
    exhau.ExhauOrigin,
    fc.constant([2427762, 3746, 7060, 49.248, 49.252, 24.291, 24.299]),
    { numRuns: 1 }
  );
});

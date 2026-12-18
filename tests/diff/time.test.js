// time 领域：src/Cal/time 与 src/calc/core/time 的差分测试。
import fc from "fast-check";
import { describe, vi } from "vitest";
import * as legacyClock from "../../src/Cal/time/decimal2clock.mjs";
import * as legacyJd from "../../src/Cal/time/jd2date.mjs";
import * as legacyEra from "../../src/Cal/time/era.mjs";
import * as legacyEot from "../../src/Cal/time/sidereal_time.mjs";
import * as coreClock from "../../src/calc/core/time/clock.js";
import * as coreJd from "../../src/calc/core/time/jd2date.js";
import * as coreEra from "../../src/calc/core/time/era.js";
import * as coreEot from "../../src/calc/core/time/eot.js";
import {
  BranchList,
  HalfList,
  QuarList,
  ScList
} from "../../src/Cal/parameter/constants.mjs";
import { diffTest } from "./run.js";

// 时差经 VSOP87A 求太阳位置，见 core-velocity.js。
vi.mock("../../src/Cal/modern/vsop.mjs", async (importOriginal) =>
  (await import("./core-velocity.js")).withCoreVelocity(await importOriginal())
);

const chars = (text) => [...new Set(text)];
/** 任意浮点数（含 NaN、±Infinity、-0、极大极小值） */
const anyDouble = fc.double();
/** 界面输入框可能给出的各种值 */
const loose = fc.oneof(
  fc.integer().map(String),
  fc.constant(""),
  fc.string({ maxLength: 6 }),
  anyDouble.map(String)
);

/** 儒略日，偏重半日边界与格里曆起点附近 */
const jd = fc.oneof(
  fc.double({ min: -1e7, max: 1e7, noNaN: true }),
  fc.integer({ min: -2e7, max: 2e7 }).map((n) => n / 2),
  fc.integer({ min: 2299150, max: 2299170 }).map((n) => n + 0.5),
  fc.integer({ min: -1e6, max: 1e6 }).map((n) => n / 8),
  anyDouble
);

describe("time.clock", () => {
  // BindClock1、BindNightClock、Deci2Stage 改爲精確運算後，結果在分段邊界上有意與舊實現不同，
  // 改由 tests/core/time-exact.test.js 檢查（邊界以外與舊實現相同、邊界上爲精確值）。
  const clockChars = chars(BranchList + HalfList + QuarList + "九刻時甲 ");
  diffTest(
    "Clock2Deci",
    legacyClock.Clock2Deci,
    coreClock.Clock2Deci,
    fc.tuple(
      fc.oneof(
        fc
          .tuple(
            fc.constantFrom(...chars(BranchList)),
            fc.constantFrom(...chars(HalfList)),
            fc.constantFrom(...chars(QuarList + "九")),
            fc.constantFrom("刻", "分")
          )
          .map((parts) => parts.join("")),
        fc
          .tuple(
            fc.constantFrom(...chars(BranchList)),
            fc.constantFrom(...chars(HalfList))
          )
          .map((parts) => parts.join("")),
        fc.string({ unit: fc.constantFrom(...clockChars), maxLength: 5 }),
        fc.string({ maxLength: 5 })
      )
    )
  );
});

describe("time.jd", () => {
  // 非有限的儒略日：新實現的時分秒得 00:00:00.00（舊實現「NaN:00」），見 tests/core/time-exact.test.js
  diffTest(
    "jd2Date",
    legacyJd.jd2Date,
    coreJd.jd2Date,
    fc.tuple(jd.filter(Number.isFinite))
  );

  diffTest(
    "Jd2DatePrint",
    legacyJd.Jd2DatePrint,
    coreJd.Jd2DatePrint,
    fc.tuple(
      fc.oneof(jd, jd.map(String)),
      fc.oneof(
        fc.double({ min: -180, max: 180, noNaN: true }),
        fc.integer({ min: -180, max: 180 }),
        anyDouble
      )
    )
  );

  const field = (min, max) =>
    fc.oneof(fc.integer({ min, max }).map(String), loose);
  diffTest(
    "date2Jd",
    legacyJd.date2Jd,
    coreJd.date2Jd,
    fc.oneof(
      // 合法日期为主（日取 1–31，少数不存在的日期会被拒绝），空的月日时分秒取默认值
      fc.tuple(
        fc.oneof(
          fc.integer({ min: -20000, max: 20000 }).map(String),
          fc.integer({ min: 1570, max: 1590 })
        ),
        fc.oneof(fc.integer({ min: 1, max: 12 }).map(String), fc.constant("")),
        fc.oneof(fc.integer({ min: 1, max: 31 }).map(String), fc.constant("")),
        fc.oneof(fc.integer({ min: 0, max: 23 }).map(String), fc.constant("")),
        fc.oneof(fc.integer({ min: 0, max: 59 }).map(String), fc.constant("")),
        fc.oneof(fc.integer({ min: 0, max: 59 }).map(String), fc.constant("")),
        fc.oneof(fc.integer({ min: 0, max: 999 }).map(String), fc.constant(""))
      ),
      fc.tuple(
        fc.oneof(field(-20000, 20000), fc.integer({ min: 1570, max: 1590 })),
        field(-2, 15),
        field(-2, 33),
        field(-2, 25),
        field(-2, 61),
        field(-2, 61),
        field(-2, 1001)
      )
    ),
    {
      examples: [
        ["1582", "10", "4", "", "", "", ""],
        ["1582", "10", "5", "", "", "", ""],
        ["1582", "10", "14", "", "", "", ""],
        ["1582", "10", "15", "", "", "", ""],
        ["0", "2", "29", "12", "0", "0", "0"]
      ]
    }
  );
});

describe("time.era", () => {
  diffTest(
    "EraConvert",
    legacyEra.EraConvert,
    coreEra.EraConvert,
    fc.tuple(
      fc.oneof(
        fc.integer({ min: -5000, max: 5000 }),
        fc.integer({ min: -5000, max: 5000 }).map(String),
        anyDouble,
        loose
      )
    )
  );

  diffTest(
    "YearScConvert",
    legacyEra.YearScConvert,
    coreEra.YearScConvert,
    fc.tuple(fc.oneof(fc.constantFrom(...ScList), fc.string({ maxLength: 3 })))
  );
});

describe("time.eot", () => {
  diffTest(
    "eotPrint",
    legacyEot.eotPrint,
    coreEot.eotPrint,
    fc.tuple(
      fc.oneof(jd, fc.double({ min: 0, max: 4e6, noNaN: true }), loose),
      fc.oneof(fc.double({ min: -180, max: 180, noNaN: true }), loose)
    ),
    {
      numRuns: 300,
      examples: [
        [2451545, undefined],
        [2451545, "abc"],
        ["2451545.25", "-0"],
        [NaN, 0]
      ]
    }
  );
});

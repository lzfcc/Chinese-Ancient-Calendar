// time 领域：src/Cal/time 与 src/calc/core/time 的差分测试。
import fc from "fast-check";
import { describe } from "vitest";
import * as legacyClock from "../../src/Cal/time/decimal2clock.mjs";
import * as legacyJd from "../../src/Cal/time/jd2date.mjs";
import * as legacyEra from "../../src/Cal/time/era.mjs";
import * as coreClock from "../../src/calc/core/time/clock.js";
import { deci2hms } from "../../src/calc/core/time/hms.js";
import { BindNightClock } from "../../src/calc/core/time/night-clock.js";
import { Deci2Stage } from "../../src/calc/core/time/stage.js";
import * as coreJd from "../../src/calc/core/time/jd2date.js";
import * as coreEra from "../../src/calc/core/time/era.js";
import Para from "../../src/Cal/parameter/calendars.mjs";
import {
  BranchList,
  HalfList,
  QuarList,
  ScList
} from "../../src/Cal/parameter/constants.mjs";
import { diffTest } from "./run.js";
import { dayBoundary, fractionDigits, nearby, nudge } from "./arbitraries.js";

const chars = (text) => [...new Set(text)];
const digits = (max) => fc.stringMatching(new RegExp(`^\\d{0,${max}}$`));
/** 任意浮点数（含 NaN、±Infinity、-0、极大极小值） */
const anyDouble = fc.double();
/** 界面输入框可能给出的各种值 */
const loose = fc.oneof(
  fc.integer().map(String),
  fc.constant(""),
  fc.string({ maxLength: 6 }),
  anyDouble.map(String)
);

/** 日内的刻（0–100），偏重整刻、整辰等边界 */
const ke = fc.oneof(
  dayBoundary.map((x) => x * 100),
  nearby(dayBoundary.map((x) => x * (100 + 1e-12))),
  fc.double({ min: 0, max: 100, noNaN: true }),
  fc.integer({ min: 0, max: 1200 }).map((n) => n / 12),
  fc.integer({ min: 0, max: 2400 }).map((n) => n / 24),
  fc.integer({ min: 0, max: 9600 }).map((n) => n / 96),
  fc.integer({ min: 0, max: 10000 }).map((n) => n / 100),
  anyDouble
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
  diffTest(
    "deci2hms",
    legacyClock.deci2hms,
    deci2hms,
    fc.tuple(
      fc.oneof(
        fc.double({ min: -2, max: 2, noNaN: true }),
        fc.integer({ min: 0, max: 86400 }).map((n) => n / 86400),
        anyDouble
      )
    )
  );

  diffTest(
    "AutoClock",
    legacyClock.AutoClock,
    coreClock.AutoClock,
    fc.tuple(ke, fc.constantFrom(...Object.keys(Para)))
  );

  diffTest(
    "clockQingB",
    legacyClock.clockQingB,
    coreClock.clockQingB,
    fc.tuple(ke)
  );

  diffTest(
    "BindClock1",
    legacyClock.BindClock1,
    coreClock.BindClock1,
    fc.tuple(
      fc.oneof(
        fractionDigits(dayBoundary),
        digits(12),
        fc.nat().map(String),
        fc.nat(),
        loose
      )
    )
  );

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

  diffTest(
    "Deci2Stage",
    legacyClock.Deci2Stage,
    Deci2Stage,
    fc.tuple(
      fc.oneof(
        fc.double({ min: -400, max: 400, noNaN: true }),
        fc.integer({ min: -4800, max: 4800 }).map((n) => n / 12),
        fc.integer({ min: -3200, max: 3200 }).map((n) => n / 8),
        anyDouble
      )
    )
  );

  // 更、籌的边界：自昏起 g 更 c 籌处（内中每更减二刻），以及攢點（日出前十刻）、昏、明
  const nightBoundary = fc
    .tuple(
      fc.integer({ min: 150, max: 350 }).map(String),
      fc.integer({ min: 0, max: 50 }).map((n) => n / 10),
      fc.integer({ min: 0, max: 5 }),
      fc.integer({ min: 0, max: 5 }),
      fc.boolean(),
      fc.integer({ min: 1, max: 17 }),
      fc.integer({ min: -3, max: 3 })
    )
    .map(([riseDigits, light, g, c, inner, decimals, steps]) => {
      const rise = +("." + riseDigits);
      const night = 2 * (rise - light / 100);
      const dusk = 1 - rise + light / 100;
      const geng = inner ? night / 5 - 0.02 : night / 5;
      const t = dusk + g * geng + (c * night) / 25;
      const time = nudge(t - Math.floor(t), steps);
      return [time.toFixed(decimals).split(".")[1] ?? "0", riseDigits, light];
    });

  diffTest(
    "BindNightClock",
    legacyClock.BindNightClock,
    BindNightClock,
    fc.oneof(
      nightBoundary,
      fc.tuple(
        fc.oneof(digits(6), fc.nat(9999), loose),
        fc.oneof(
          fc.integer({ min: 15, max: 35 }),
          fc.integer({ min: 150, max: 350 }).map(String),
          digits(4),
          loose
        ),
        fc.oneof(
          fc.double({ min: 0, max: 5, noNaN: true }),
          fc.integer({ min: 0, max: 50 }).map((n) => n / 10),
          loose
        )
      )
    )
  );
});

describe("time.jd", () => {
  diffTest("jd2Date", legacyJd.jd2Date, coreJd.jd2Date, fc.tuple(jd));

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

import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { PlanetList } from "../../src/Cal/parameter/constants.mjs";
import { mansModernList as legacyMans } from "../../src/Cal/modern/mans.mjs";
import { mansModernList } from "../../src/calc/core/modern/mans.js";
import * as legacyPrint from "../../src/calc/format/modern.mjs";
import {
  bindPos_vsop_Print,
  bindTopo_vsop as legacyTopo
} from "../../src/Cal/modern/vsop_elp_bind.mjs";
import * as core from "../../src/calc/core/modern/index.js";
import { bindTopo_vsop } from "../../src/calc/core/modern/positions.js";
import { assertSame, diffTest, goldenArgs } from "./run.js";
import { elp2000 as legacyMoon } from "../../src/Cal/modern/elp2000.mjs";
import { elp2000 } from "../../src/calc/core/modern/elp2000.js";
import { nutation } from "../../src/calc/core/modern/nutation.js";
import { precessionMx } from "../../src/calc/core/modern/precession.js";
import { vsop87XV } from "../../src/calc/core/modern/vsop.js";
import { AU } from "../../src/Cal/parameter/functions.mjs";

const legacy = { ...legacyPrint, bindPos_vsop_Print };

// 見 core-velocity.js：差分時給舊版同一速度，速度本身用下方外部檢驗表驗證。
vi.mock("../../src/Cal/modern/vsop.mjs", async (importOriginal) =>
  (await import("./core-velocity.js")).withCoreVelocity(await importOriginal())
);

// VSOP87A 原版檢驗表（AU/日，保留十位小數）：
// https://github.com/ctdk/vsop87/blob/faa1189/vsop87.chk
it.each([
  ["Earth", 2451545, [-0.017207624, -0.0031587881, 0.0000001069]],
  ["Mercury", 2415020, [0.0043015312, -0.025016237, -0.0024362082]],
  ["Saturn", 2232395, [0.0052042624, 0.0006915354, -0.0002162713]]
])("VSOP87A %s JD%s 速度與檢驗表一致", (planet, jd, expected) => {
  const { V } = vsop87XV(planet, jd);
  expected.forEach((value, axis) => {
    expect(Math.abs(V[axis] / AU - value)).toBeLessThanOrEqual(5e-11);
  });
});

it("ELP 黃道直角座標在站心改正前逐位相同", () => {
  for (const jd of [
    0,
    808000.25,
    2451545,
    2634166.5,
    5000000,
    2451545 - 0.000001157407407
  ]) {
    expect(elp2000(jd)).toStrictEqual(legacyMoon(jd));
  }
  for (let year = -2500; year <= 2500; year += 25) {
    const jd = 2451545 + (year - 2000) * 365.25;
    expect(elp2000(jd)).toStrictEqual(legacyMoon(jd));
  }
});

// 獨立參照：vondrak e093de4 的 ltp_pmat(0)，NOVAS ccce001 的 iau2000a。
// 章動基本輻角與原版略異；容差 8e-13 rad（約 0.165 微角秒）。
it("歲差與章動對照 Python、C 原版（儒略紀元 0）", () => {
  const expected = [
    [0.8844488166285543, 0.42726142010230245, 0.18761121943133768],
    [-0.42728931868349523, 0.9031206046422122, -0.04239117372377459],
    [-0.18754767101551584, -0.04267144669270812, 0.9813281911439247]
  ];
  const actual = precessionMx(-20).toArray();
  expected.forEach((row, i) =>
    row.forEach((value, j) => {
      expect(Math.abs(actual[i][j] - value)).toBeLessThan(1e-15);
    })
  );
  const { NutaEclp, NutaObliq } = nutation(-20);
  expect(Math.abs(NutaEclp - 7.611534693657357e-5)).toBeLessThan(8e-13);
  expect(Math.abs(NutaObliq - 1.219430570732847e-5)).toBeLessThan(8e-13);
});

const examples = {
  outputNewmWeb_DE: [
    [1599, 1601, 0],
    [-2498, -2498, 0],
    [2499, 2499, 0],
    ["1999.9", "2000.9", -180],
    [2001, 2000, 0],
    [2497, 2497, 180],
    [2500, 2500, 0],
    [2000, undefined, 0],
    [NaN, 2000, 0],
    [2000, 2000, undefined],
    [2000, 2000, "abc"],
    // 上年有閏、正月與上年十二月重疊（alignYear 的 overlap 分支）
    [1643, 1643, 116.428],
    [1662, 1662, 0],
    // 下限：前一年 −2500 已超出 DE 範圍，必須拋錯
    [-2499, -2499, 0]
  ],
  outputEphModernWeb: [
    [2000, "abc", 0, 0, "Shi"],
    ["1900", "-73.9857", "40.7484", "0.381", "Xinfa"],
    [2000, 0, -45, 0, "Lingtai"],
    [2023, 116.428, 39.906, 0.06, "Shi"],
    [2000, 0, 0, 0, "unknown"]
  ],
  bindPos_vsop_Print: [
    ["2451545.5", "-73.9857", "40.7484", "0.381"],
    [2299160.5, 180, -66.5, 0],
    [2451545, 0, 0, 8.01],
    [2451545, 0, 0, -0.5],
    [NaN, 0, 0, 0],
    [Infinity, 0, 0, 0]
  ]
};

it("閏年及次年的朔望表與逐年獨立計算一致", () => {
  const actual = core.outputNewmWeb_DE(2023, 2024, 116.428);
  const expected = [2023, 2024].map(
    (year) => legacy.outputNewmWeb_DE(year, year, 116.428)[0]
  );
  expect(actual).toStrictEqual(expected);
  expect(actual.map(([year]) => year.MonthPrint.length)).toEqual([13, 12]);
});

it("outputEphModernWeb：使用相同行星速度時輸出逐位相同", () => {
  // 每年約需數秒，只比較固定樣例。
  for (const args of [
    ...goldenArgs("outputEphModernWeb"),
    ...examples.outputEphModernWeb
  ]) {
    assertSame(legacy.outputEphModernWeb, core.outputEphModernWeb, args);
  }
});

it("outputEphModernWeb：年份不是數字時回報 notNumber", () => {
  expect(() => core.outputEphModernWeb("invalid", 0, 0, 0)).toThrow(
    expect.objectContaining({ code: "notNumber" })
  );
});

/** 界面輸入框可能給出的各種值 */
const loose = fc.oneof(
  fc.constantFrom("", "abc", " 1 ", "1e3", "-0"),
  fc.double().map(String)
);

describe("modern 隨機輸入", () => {
  diffTest(
    "bindPos_vsop_Print",
    legacy.bindPos_vsop_Print,
    core.bindPos_vsop_Print,
    fc.tuple(
      fc.oneof(
        fc.double({ min: 0, max: 4e6, noNaN: true }),
        fc.double(),
        loose
      ),
      fc.oneof(fc.double({ min: -180, max: 180, noNaN: true }), loose),
      fc.oneof(fc.double({ min: -90, max: 90, noNaN: true }), loose),
      // 8 km 以上拋錯，0 按 0.1 km 計（R55）
      fc.oneof(
        fc.double({ min: -1, max: 9, noNaN: true }),
        fc.constantFrom(0, 8, 0.1),
        loose
      )
    ),
    { numRuns: 300, examples: examples.bindPos_vsop_Print }
  );

  // 每年約 0.2 秒，多取立即返回或拋錯的輸入，正常年份只取少量。
  const year = fc.oneof(
    fc.integer({ min: -2499, max: 2499 }),
    fc.constantFrom(-2500, 2500, 1599, 1600, -2498, 2498),
    fc.double({ min: -3000, max: 3000, noNaN: true }),
    fc.double(),
    loose
  );
  diffTest(
    "outputNewmWeb_DE",
    legacy.outputNewmWeb_DE,
    core.outputNewmWeb_DE,
    fc
      .tuple(
        year,
        fc.option(year, { nil: undefined }),
        fc.oneof(
          fc.double({ min: -180, max: 180, noNaN: true }),
          fc.constant(undefined),
          loose
        )
      )
      .map(([start, end, longitude]) => [
        start,
        // 起止年相距不超過 1 年，控制耗時（字串按數值比較）
        Number(end) > Number(start) + 1 ? Number(start) + 1 : end,
        longitude
      ]),
    { numRuns: 40, examples: examples.outputNewmWeb_DE }
  );
});

it("逐星記錄保留七政次序、角度單位和未舍入的站心座標", () => {
  for (const jd of [2086302.5, 2299160.5, 2451545, 2634166.5]) {
    const args = [jd, -73.9857, 40.7484, jd === 2451545 ? 0 : 0.381];
    const { Obliq, ...columns } = legacyTopo(...args);
    const expected = PlanetList.map((planet, i) => ({
      planet,
      ...Object.fromEntries(
        Object.entries(columns).map(([key, values]) => [key, values[i]])
      )
    }));
    expect(bindTopo_vsop(...args)).toStrictEqual({
      Obliq,
      positions: expected
    });
  }
});

it.each(["Shanggu", "Shi", "Chongzhen", "Xinfa", "Lingtai", "Yixiang"])(
  "%s：宿距星位置和速度配對後四種宿積度逐位相同",
  (system) => {
    const expected = legacyMans(2188944, system);
    const actual = mansModernList(2188944, system);
    for (const key of [
      "EquaAccumList",
      "EclpAccumList",
      "CecAccumList",
      "CwhAccumList"
    ]) {
      expect(actual[key]).toStrictEqual(expected[key]);
    }
  }
);

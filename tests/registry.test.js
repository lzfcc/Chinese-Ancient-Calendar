// 门面的开关接线：registry.js 中标为新实现的单元，门面导出的必须是 src/calc/core 中的函数，反之亦然。
// VITE_ENGINE=legacy 时全部应为旧实现。
import { describe, expect, it } from "vitest";
import { CORE } from "../src/calc/engine/registry.js";
import * as time from "../src/calc/engine/time.js";
import * as legacyClock from "../src/Cal/time/decimal2clock.mjs";
import * as legacyJd from "../src/Cal/time/jd2date.mjs";
import * as legacyEra from "../src/Cal/time/era.mjs";
import * as coreClock from "../src/calc/core/time/clock.js";
import * as coreNight from "../src/calc/core/time/night-clock.js";
import * as coreStage from "../src/calc/core/time/stage.js";
import * as coreJd from "../src/calc/core/time/jd2date.js";
import * as coreEra from "../src/calc/core/time/era.js";
import * as equation from "../src/calc/engine/equation.js";
import * as legacySn from "../src/Cal/equation/sn.mjs";
import * as legacyHigh from "../src/Cal/equation/high.mjs";
import * as coreSeries from "../src/calc/core/equation/series.js";
import * as coreInterpolate from "../src/calc/core/equation/interpolate.js";
import * as coreRoot from "../src/calc/core/equation/root.js";
import * as congruence from "../src/calc/engine/congruence.js";
import * as legacyGcd from "../src/Cal/congruence/gcdlcm.mjs";
import * as legacyQiuyi from "../src/Cal/congruence/qiuyi.mjs";
import * as legacyContFrac from "../src/Cal/congruence/continued-frac.mjs";
import * as legacyContFrac1 from "../src/Cal/congruence/continued-frac1.mjs";
import * as legacyDenom from "../src/Cal/congruence/denom.mjs";
import * as legacyOrigin from "../src/Cal/congruence/origin.mjs";
import * as legacyExhau from "../src/Cal/congruence/exhaustion.mjs";
import * as coreGcd from "../src/calc/core/congruence/gcd.js";
import * as coreQiuyi from "../src/calc/core/congruence/qiuyi.js";
import * as coreContFrac from "../src/calc/core/congruence/continued-fraction.js";
import * as coreTiaorifa from "../src/calc/core/congruence/tiaorifa.js";
import * as coreIndeterm from "../src/calc/core/congruence/indeterminate.js";
import * as coreSunzi from "../src/calc/core/congruence/sunzi.js";
// 参数格式不同的函数，旧引擎下门面导出的是这里的适配函数
import * as legacyAdapters from "../src/calc/engine/legacy-adapters.js";
import * as coreZhang from "../src/calc/core/congruence/zhang.js";
import * as coreOrigin from "../src/calc/core/congruence/origin.js";
import * as coreExhau from "../src/calc/core/congruence/exhaustion.js";
import * as hexagram from "../src/calc/engine/hexagram.js";
import * as legacyHexagram from "../src/Cal/hexagram/print.mjs";
import * as coreHexagram from "../src/calc/core/hexagram/print.js";
import * as modern from "../src/calc/engine/modern.js";
import * as legacyModern from "../src/calc/format/modern.mjs";
import * as legacyPositions from "../src/Cal/modern/vsop_elp_bind.mjs";
import * as coreModern from "../src/calc/core/modern/index.js";
import * as astronomy from "../src/calc/engine/astronomy.js";
import * as legacyBind from "../src/Cal/astronomy/bind.mjs";
import * as coreMansModern from "../src/calc/core/astronomy/mans-modern.js";
import * as legacySidereal from "../src/Cal/time/sidereal_time.mjs";
import * as coreEot from "../src/calc/core/time/eot.js";

// 单元 ⇒ [门面, 函数名, 新实现模块, 旧实现模块]
const WIRING = {
  "time.clock": [
    [time, "Clock2Deci", coreClock, legacyClock],
    [time, "BindClock1", coreClock, legacyClock],
    [time, "Deci2Stage", coreStage, legacyClock],
    [time, "BindNightClock", coreNight, legacyClock]
  ],
  "time.jd": [
    [time, "date2Jd", coreJd, legacyJd],
    [time, "Jd2DatePrint", coreJd, legacyJd]
  ],
  "time.era": [
    [time, "YearScConvert", coreEra, legacyEra],
    [time, "EraConvert", coreEra, legacyEra]
  ],
  "equation.series": ["Sn1", "Sn3", "Sn4"].map((name) => [
    equation,
    name,
    coreSeries,
    legacySn
  ]),
  "equation.interpolate": [
    ...["Interpolate1", "Interpolate2", "Interpolate3"].map((name) => [
      equation,
      name,
      coreInterpolate,
      legacySn
    ]),
    [equation, "MeasureSols", coreInterpolate, legacyAdapters]
  ],
  "equation.root": [[equation, "HighEqua1", coreRoot, legacyHigh]],
  "congruence.gcd": [
    [congruence, "GcdLcmGroup", coreGcd, legacyGcd],
    [congruence, "FracLcm1", coreGcd, legacyAdapters]
  ],
  "congruence.qiuyi": [
    [congruence, "CongruenceModulo", coreQiuyi, legacyQiuyi]
  ],
  "congruence.contfrac": [
    [congruence, "ContinuedFrac", coreContFrac, legacyContFrac],
    [congruence, "ContinuedFrac1", coreContFrac, legacyContFrac1]
  ],
  "congruence.tiaorifa": [
    [congruence, "DecomposePrimeFactor", coreTiaorifa, legacyDenom]
  ],
  "congruence.indeterm": [
    [congruence, "IndetermEqua", coreIndeterm, legacyOrigin],
    [congruence, "IndetermEqua1", coreIndeterm, legacyOrigin],
    [congruence, "Sunzi", coreSunzi, legacyAdapters]
  ],
  "congruence.origin": [
    [congruence, "ZhangModulo", coreZhang, legacyOrigin],
    [congruence, "OriginModulo", coreOrigin, legacyOrigin],
    [congruence, "OriginModulo2", coreOrigin, legacyOrigin]
  ],
  "congruence.exhaustion": ["ExhauDenom", "ExhauOrigin", "ExhauConst"].map(
    (name) => [congruence, name, coreExhau, legacyExhau]
  ),
  hexagram: ["HexoQinghuaPrint", "HexoZhuxiPrint", "HexoZhuxiBPrint"].map(
    (name) => [hexagram, name, coreHexagram, legacyHexagram]
  ),
  modern: [
    [modern, "outputNewmWeb_DE", coreModern, legacyModern],
    [modern, "outputEphModernWeb", coreModern, legacyModern],
    [modern, "bindPos_vsop_Print", coreModern, legacyPositions]
  ],
  "astronomy.mansModern": [
    [astronomy, "bindMansAccumModernList", coreMansModern, legacyBind]
  ],
  "time.eot": [[time, "eotPrint", coreEot, legacySidereal]]
};

const forcedLegacy = process.env.VITE_ENGINE === "legacy";

describe("engine registry", () => {
  // 接线检查只保证门面与开关一致；这里另外保证迁移完成的单元默认启用新实现。
  it("所有迁移单元默认使用新实现，可强制回退", () => {
    for (const [unit, enabled] of Object.entries(CORE)) {
      expect(enabled, unit).toBe(!forcedLegacy);
    }
  });

  it("R56：现代宿积度门面按引擎使用对应的行星速度", () => {
    const result = astronomy.bindMansAccumModernList("Shi", 2451627);
    expect(result.SolsCwhPrint).toBe(
      forcedLegacy ? "尾14.313640" : "尾14.313639"
    );
  });

  it("每个迁移单元都有接线检查", () => {
    expect(Object.keys(WIRING).sort()).toEqual(Object.keys(CORE).sort());
  });

  for (const [unit, entries] of Object.entries(WIRING)) {
    it(`${unit} 按开关选择实现`, () => {
      if (forcedLegacy) expect(CORE[unit]).toBe(false);
      for (const [facade, name, core, legacy] of entries) {
        const expected = CORE[unit] ? core[name] : legacy[name];
        expect(typeof expected, name).toBe("function");
        expect(facade[name] === expected, name).toBe(true);
      }
    });
  }
});

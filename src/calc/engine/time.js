// 時間工具。每组函数按 registry.js 的开关选新实现（src/calc/core）或旧实现（src/Cal）；
// 逐个函数选择（而不是整体换模块对象），正式构建才能把未选中的一边摇树去掉。
import { CORE } from "./registry.js";
import * as legacyClock from "../../Cal/time/decimal2clock.mjs";
import * as legacyJd from "../../Cal/time/jd2date.mjs";
import * as legacyEra from "../../Cal/time/era.mjs";
import * as legacyEot from "../../Cal/time/sidereal_time.mjs";
import * as coreClock from "../core/time/clock.js";
import * as coreNight from "../core/time/night-clock.js";
import * as coreStage from "../core/time/stage.js";
import * as coreJd from "../core/time/jd2date.js";
import * as coreEra from "../core/time/era.js";
import * as coreEot from "../core/time/eot.js";

const clock = CORE["time.clock"];
export const Clock2Deci = clock ? coreClock.Clock2Deci : legacyClock.Clock2Deci;
export const BindClock1 = clock ? coreClock.BindClock1 : legacyClock.BindClock1;
export const Deci2Stage = clock ? coreStage.Deci2Stage : legacyClock.Deci2Stage;
export const BindNightClock = clock
  ? coreNight.BindNightClock
  : legacyClock.BindNightClock;

const jd = CORE["time.jd"];
export const date2Jd = jd ? coreJd.date2Jd : legacyJd.date2Jd;
export const Jd2DatePrint = jd ? coreJd.Jd2DatePrint : legacyJd.Jd2DatePrint;
/** 某月的日數（1582 年及以前按儒略曆），界面的日下拉選項用 */
export { daysInMonth } from "../core/time/jd2date.js";

const era = CORE["time.era"];
export const YearScConvert = era
  ? coreEra.YearScConvert
  : legacyEra.YearScConvert;
export const EraConvert = era ? coreEra.EraConvert : legacyEra.EraConvert;

export const eotPrint = CORE["time.eot"]
  ? coreEot.eotPrint
  : legacyEot.eotPrint;

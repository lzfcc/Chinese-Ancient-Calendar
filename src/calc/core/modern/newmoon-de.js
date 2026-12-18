// @ts-check
// 本倉庫 src/Cal/newmoon/newm_de.mjs（MPL-2.0，見 LICENSE）。
import { ScList } from "../../../Cal/parameter/constants.mjs";
import { deltaT } from "../../../Cal/time/delta-t.mjs";
import { jd2Date } from "../../../Cal/time/jd2date.mjs";
import NewmList from "../../../Cal/modern/newm_de44_list.mjs";
import SyzygyList from "../../../Cal/modern/syzygy_de44_list.mjs";
import TermList from "../../../Cal/modern/term_de44_list.mjs";
import Term1List from "../../../Cal/modern/term1_de44_list.mjs";
import { mansModern } from "./mans.js";

export const DE_EPOCH_YEAR = 2000;
export const DE440_START_YEAR = 1600;
const DE_YEAR_LIMIT = 2499;
const DEFAULT_LONGITUDE = 116.428;
const SOLSTICE_EPOCH = 2451534.749; // 癸卯曆 1999 年 12 月 22 日平冬至
const FIRST_MOON_OFFSET = 15.68; // 癸卯曆首朔應：十二月平朔距冬至的日數
const SOLAR_YEAR = 365.2422;
const LUNAR_MONTH = 29.530588853;
const TERM_INTERVAL = SOLAR_YEAR / 12;

/**
 * 距離相同取較早的一項。
 * @param {number[]} list
 * @param {number} estimate
 */
function nearestIndex(list, estimate) {
  let index = 0;
  let distance = Math.abs(estimate - list[0]);
  for (let i = 1; i < list.length; i++) {
    const difference = Math.abs(estimate - list[i]);
    if (difference < distance) {
      index = i;
      distance = difference;
    }
  }
  return index;
}

/** @param {number} year */
function decemberIndices(year) {
  const elapsed = (year - DE_EPOCH_YEAR) * SOLAR_YEAR;
  const solstice = SOLSTICE_EPOCH + elapsed;
  const offset =
    (LUNAR_MONTH - (elapsed % LUNAR_MONTH) + FIRST_MOON_OFFSET) % LUNAR_MONTH;
  return {
    newMoon: nearestIndex(NewmList, offset + solstice),
    fullMoon: nearestIndex(SyzygyList, offset + LUNAR_MONTH / 2 + solstice),
    major: nearestIndex(TermList, solstice + TERM_INTERVAL * 2),
    minor: nearestIndex(Term1List, solstice + TERM_INTERVAL)
  };
}

/** @param {number} tt @param {number} year @param {number} longitude */
function localEvent(tt, year, longitude) {
  const jd = tt - deltaT(tt) + longitude / 360;
  const date = jd2Date(jd);
  return {
    jd,
    cycle: ScList[date.ScOrder],
    date: `${date.mm}-${date.dd}`,
    time: year < DE440_START_YEAR ? date.hms : date.hmsms
  };
}

/** @param {number} tt @param {number} year @param {number} longitude */
function solarEvent(tt, year, longitude) {
  const event = localEvent(tt, year, longitude);
  const { Equa, Eclp } = mansModern(tt);
  return { ...event, Equa, Eclp };
}

/**
 * 無中氣者爲閏月，返回所閏之月的月序。
 * @param {{newMoon: {jd: number}, major: {jd: number}}[]} events
 */
function leapMonth(events) {
  for (let i = 1; i <= 12; i++) {
    if (
      Math.trunc(events[i].major.jd) < Math.trunc(events[i + 1].newMoon.jd) &&
      Math.trunc(events[i + 1].major.jd) >= Math.trunc(events[i + 2].newMoon.jd)
    )
      return i;
  }
  return 0;
}

/**
 * 從上年十二月起，保留置閏和跨年銜接所需的 15 組朔望、節氣。原 newm_de.mjs 的 N6。
 * @param {number} year
 * @param {number|string|null} [longitude]
 */
export function yearEvents(year, longitude) {
  if (year > DE_YEAR_LIMIT || year < -DE_YEAR_LIMIT)
    throw new Error(
      `Year range of DE440/1: -${DE_YEAR_LIMIT} to ${DE_YEAR_LIMIT}`
    );
  const lon = +(longitude ?? DEFAULT_LONGITUDE); // 經度 0 合法（#42）
  const start = decemberIndices(year);
  const events = Array.from({ length: 15 }, (_, i) => ({
    newMoon: solarEvent(NewmList[start.newMoon + i], year, lon),
    major: solarEvent(TermList[start.major + i - 1], year, lon),
    minor: solarEvent(Term1List[start.minor + i - 1], year, lon)
  }));
  const leap = leapMonth(events);
  const months = events.map((event, i) => ({
    ...event,
    fullMoon: localEvent(SyzygyList[start.fullMoon + i], year, lon)
  }));
  return { year, leap, months };
}

// @ts-check
// 本倉庫 src/Cal/newmoon/index_de.mjs（MPL-2.0，見 LICENSE）。
import { yearEvents, DE_EPOCH_YEAR, DE440_START_YEAR } from "./newmoon-de.js";
import { SECONDS_PER_DAY } from "./epoch.js";
import { ScList, MonNumList1 } from "../../../Cal/parameter/constants.mjs";
import { deltaT, deltaTError } from "../../../Cal/time/delta-t.mjs";
import terms from "../../../Cal/newmoon/terms.mjs";

/** @typedef {ReturnType<typeof yearEvents>} EventYear */
const SEXAGENARY_YEARS = 60;
const GUIHAI_YEAR = 3; // 公元 3 年爲癸亥，在 ScList 中的序號爲 0

/**
 * 上年置閏時，正月可能與上年十二月重疊。朔和節氣的截取範圍分別調整。
 * @param {EventYear} previous
 * @param {EventYear} current
 */
function alignYear(previous, current) {
  const overlap =
    previous.leap &&
    previous.months[13].newMoon.cycle === current.months[1].newMoon.cycle;
  const leap = previous.leap ? 0 : current.leap;
  const first = overlap ? 2 : 1;
  const end = overlap || current.leap ? 14 : 13;
  const termCount = !overlap && current.leap ? 13 : 12;
  const names = MonNumList1.slice(1, 13);
  if (leap) names.splice(leap, 0, `閏${MonNumList1[leap]}`);
  const order =
    (((current.year - GUIHAI_YEAR) % SEXAGENARY_YEARS) + SEXAGENARY_YEARS) %
    SEXAGENARY_YEARS;
  return {
    current,
    order,
    cycle: ScList[order],
    previousLeap: previous.leap,
    leap,
    termCount,
    names,
    months: current.months.slice(first, end),
    boundaries: current.months.slice(first, end + 1).map((m) => m.newMoon.jd)
  };
}

/**
 * 滾動計算相鄰三年。末年也須計算下一年，保留原有的 DE 範圍檢查。
 * 原 index_de.mjs 的默認導出（逐年調用 N6 的部分）。
 * @param {number} start
 * @param {number} end
 * @param {number|string|null} [longitude]
 */
export function* calendarYears(start, end, longitude) {
  if (!(start <= end)) return;
  let previous = yearEvents(start - 1, longitude);
  let current = yearEvents(start, longitude);
  for (let year = start; year <= end; year++) {
    const next = yearEvents(year + 1, longitude);
    yield alignYear(previous, current);
    previous = current;
    current = next;
  }
}

/** @typedef {ReturnType<typeof alignYear>} CalendarYear */
/** @typedef {`Term${"Up"|"Down"}${"Name"|"AcrSc"|"AcrDeci"|"Equa"|"Eclp"|"AcrMmdd"}`} TermKey */

/**
 * 只在調用古今曆共用的節氣排列算法時轉成列。
 * @param {CalendarYear} calendar
 */
function arrangeTerms({ current, previousLeap, leap }) {
  const { months } = current;
  const columns = {
    NewmUT1Jd: months.map((m) => m.newMoon.jd),
    Term1UT1Jd: months.map((m) => m.minor.jd),
    TermAcrSc: months.map((m) => m.major.cycle),
    Term1AcrSc: months.map((m) => m.minor.cycle),
    TermAcrMmdd: months.map((m) => m.major.date),
    Term1AcrMmdd: months.map((m) => m.minor.date),
    TermAcrDeci: months.map((m) => m.major.time),
    Term1AcrDeci: months.map((m) => m.minor.time),
    TermEqua: months.map((m) => m.major.Equa),
    Term1Equa: months.map((m) => m.minor.Equa),
    TermEclp: months.map((m) => m.major.Eclp),
    Term1Eclp: months.map((m) => m.minor.Eclp)
  };
  return /** @type {Record<TermKey,string[]>} */ (
    terms(columns, { LeapNumTerm: previousLeap }, leap, "DE441")
  );
}

/**
 * 一年的朔望表輸出。原 index_de.mjs 的 calculate。
 * @param {CalendarYear} calendar
 */
export function formatMoonYear(calendar) {
  const { current, months, termCount, cycle } = calendar;
  const { year } = current;
  const term = arrangeTerms(calendar);
  const seconds = Math.trunc(
    deltaT(current.months[5].newMoon.jd) * SECONDS_PER_DAY
  );
  return {
    Era:
      year > 0 ? `公元 ${year} 年 ${cycle}` : `公元前 ${1 - year} 年 ${cycle}`,
    YearInfo: [
      {
        CalName: year >= DE440_START_YEAR ? "DE440" : "DE441",
        OriginYear: `距曆元${year - DE_EPOCH_YEAR}年`,
        DeltaT: `ΔT = ${seconds} ± ${deltaTError(year)[0]} 秒`
      }
    ],
    MonthPrint: calendar.names,
    LeapNumTerm: calendar.leap,
    NewmScPrint: months.map((m) => m.newMoon.cycle),
    NewmMmddPrint: months.map((m) => m.newMoon.date),
    NewmUT1DeciPrint: months.map((m) => m.newMoon.time),
    NewmEclpPrint: months.map((m) => m.newMoon.Eclp),
    NewmEquaPrint: months.map((m) => m.newMoon.Equa),
    NewmUT1JdPrint: calendar.boundaries,
    SyzygyScPrint: months.map((m) => m.fullMoon.cycle),
    SyzygyMmddPrint: months.map((m) => m.fullMoon.date),
    SyzygyUT1DeciPrint: months.map((m) => m.fullMoon.time),
    TermUpNamePrint: term.TermUpName[2]
      ? term.TermUpName.slice(0, termCount)
      : [],
    TermUpAcrScPrint: term.TermUpAcrSc.slice(0, termCount),
    TermUpAcrMmddPrint: term.TermUpAcrMmdd.slice(0, termCount),
    TermUpAcrDeciPrint: term.TermUpAcrDeci.slice(0, termCount),
    TermUpNowDeciPrint: [],
    TermUpEclpPrint: term.TermUpEclp.slice(0, termCount),
    TermUpEquaPrint: term.TermUpEqua.slice(0, termCount),
    TermDownNamePrint: term.TermDownName.slice(0, termCount),
    TermDownAcrScPrint: term.TermDownAcrSc.slice(0, termCount),
    TermDownAcrMmddPrint: term.TermDownAcrMmdd.slice(0, termCount),
    TermDownAcrDeciPrint: term.TermDownAcrDeci.slice(0, termCount),
    TermNowDeciPrint: [],
    TermDownEclpPrint: term.TermDownEclp.slice(0, termCount),
    TermDownEquaPrint: term.TermDownEqua.slice(0, termCount),
    id: year,
    Count: 1
  };
}

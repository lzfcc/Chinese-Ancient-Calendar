// @ts-check
// 儒略日 ⇄ 公曆日期。原 src/Cal/time/jd2date.mjs。
// 許可：jd2Date、date2Jd 移植自廖育棟 Julian.js（ytliu0/ChineseCalendar，GPL-3.0）；本倉庫爲 MPL-2.0，是否兼容待作者決定（docs/author-review.md R47）
// 原始代碼：https://ytliu0.github.io/ChineseCalendar/Julian.js；算法見 Meeus《Astronomical Algorithms》第 7 章，
// date2Jd 的寫法同 Montenbruck & Gill《Satellite Orbits》的 Mjday（先求簡化儒略日 MJD 再加 2400000.5）。
import { ScList, WeekList1 } from "../../../Cal/parameter/constants.mjs";
import { cycle } from "../shared/math.js";
import { deci2hms } from "./hms.js";
import { CalcInputError } from "../shared/errors.js";
import { checkRange, toFiniteNumber, toInteger } from "../shared/input.js";

/** 格里曆第一天 1582-10-15 正午的儒略日；此前按儒略曆 */
const GREGORIAN_START_JD = 2299161;
/** 儒略曆最後一天 1582-10-04，寫成 yyyymmdd（月份已按 3 月起算調整） */
const JULIAN_LAST_DATE = 15821004;
/** 儒略年、格里曆世紀（日） */
const JULIAN_YEAR = 365.25;
const GREGORIAN_CENTURY = 36524.25;
/** Meeus 求 α（格里曆比儒略曆累計少閏的世紀數）所用的零點 */
const GREGORIAN_EPOCH_JD = 1867216.25;
/** 以 3 月爲首的一年中，3 月至次年 1 月各月平均 30.6 日（Meeus 的月份公式） */
const MONTH_DAYS = 30.6;
/** 把儒略日移到公元前 4716 年 3 月 1 日起算（Meeus 式中的 B = A + 1524） */
const MARCH_4716_BC = 1524;
/** date2Jd 接受的年份範圍（儒略日約 ±36.5 億，小數部分仍可精確到約 0.04 秒） */
const MAX_YEAR = 10000000;
const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/**
 * 某月的日數：1582 年及以前按儒略曆（四年一閏），以後按格里曆。
 * @param {number} year 天文紀年
 * @param {number} month 1–12
 */
export const daysInMonth = (year, month) => {
  if (month !== 2) return MONTH_LENGTHS[month - 1];
  const leap =
    year <= 1582
      ? year % 4 === 0
      : (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return leap ? 29 : 28;
};

/** 一日的時、分、秒、毫秒數 */
const HOURS = 24;
const MINUTES = 1440;
const SECONDS = 86400;
const MILLISECONDS = 86400000;
/** Mjday 公式的常數：使公元 1858-11-17 的 MJD 爲 0 */
const MJD_DAY0 = 679004;
/** Mjday 的月份係數（30.6001 之類略大於 30.6 的數，避免整月處取整誤差；原作用 30.600001） */
const MONTH_DAYS_MJD = 30.600001;
/** JD = MJD + 2400000.5，寫成 + 2400001 − 0.5 */
const JD_MINUS_MJD_INT = 2400001;
/** 一甲子 60 日；儒略日 0 爲癸丑日（序號 50），即 JD ≡ 序號 − 50 (mod 60) */
const SEXAGENARY = 60;
const JD0_SC_OFFSET = 110;

/**
 * 儒略日 ⇒ 儒略曆或格里曆日期（1582-10-15 起用格里曆）。算法：Meeus 第 7 章「由儒略日求日期」。
 * @param {number} Jd 儒略日（可帶小數）
 * @returns {{ year: number, mm: number, dd: number, hm: string, hms: string, hmsms: string, ScOrder: number }}
 *   year 爲天文紀年（0 = 公元前 1 年），ScOrder 爲日干支序號（1 = 甲子 … 60 = 癸亥）
 */
export const jd2Date = (Jd) => {
  // 年月日由當日正午的整數儒略日 Z = floor(Jd + 0.5) 推出（Meeus）。直接用帶小數的 Jd，
  // 每年有幾天會得到 6 月 31 日之類不存在的日期；Z 同時決定儒略曆／格里曆（suspected-bugs #29、#39）
  const Z = Math.floor(Jd + 0.5);
  // B：自公元前 4716 年 3 月 1 日起的日數（格里曆加上累計少閏的日數 α − floor(α/4)）
  let B = 0;
  if (Z < GREGORIAN_START_JD) {
    B = Z + MARCH_4716_BC;
  } else {
    const alpha = Math.floor((Z - GREGORIAN_EPOCH_JD) / GREGORIAN_CENTURY);
    B = Z + alpha - Math.floor(alpha / 4) + (MARCH_4716_BC + 1); // 合成一次相加：極大的儒略日下分兩次加會多一次捨入
  }
  // C：年序；D：該年 3 月 1 日前的日數；E：月序（4 = 3 月 … 15 = 次年 2 月）
  const C = Math.floor((B - 122.1) / JULIAN_YEAR);
  const D = C * 365 + Math.floor(C / 4);
  const E = Math.floor((B - D) / MONTH_DAYS);
  let mm = E - 1 - Math.floor(E / 14) * 12;
  const year = C - 4715 - Math.floor((mm + 7) / 10);
  let dd = B - D - Math.floor(E * MONTH_DAYS);
  if (dd === 0) {
    mm--;
    dd = 31;
  }
  const DayFrac = Jd - Math.round(Jd) + 0.5;
  const { hm, hms, hmsms } = deci2hms(DayFrac);
  // 先取 % 60 使數值保持很小，再循環到 1–60。
  // ±Infinity、NaN 須單獨處理：V8 優化後的代碼會把 cycle() 中的 NaN 當作 0，得到 1 而不是 NaN（見 docs/refactor-progress.md「time 試點」）
  const ScOrder = Number.isFinite(Jd)
    ? cycle((Math.round(Jd) % SEXAGENARY) + JD0_SC_OFFSET, SEXAGENARY)
    : NaN;
  return { year, mm, dd, hm, hms, hmsms, ScOrder };
};

/**
 * 儒略日 ⇒ 當地的日期、星期、日干支，如「公元 1921 年 1 月 1 日  星期六 甲子(1)」。
 * @param {number | string} Jd 儒略日（世界時，0 時區）
 * @param {number} Longitude 地理經度（東經爲正），用來換算當地日期
 */
export const Jd2DatePrint = (Jd, Longitude) => {
  // 日期、星期都按當地時間（author-review R12）
  const LocalJd =
    toFiniteNumber(Jd) + checkRange(toFiniteNumber(Longitude), -180, 180) / 360;
  const { year, mm, dd, ScOrder } = jd2Date(LocalJd);
  const yy = year <= 0 ? "前 " + (Math.abs(year) + 1) : year;
  // 负儒略日取余为负数，须转为 0–6，否则星期为 undefined
  const Week = ((Math.round(LocalJd) % 7) + 7) % 7;
  const Sc = ScList[ScOrder] + "(" + ScOrder + ")";
  return `公元 ${yy} 年 ${mm} 月 ${dd} 日  星期${WeekList1[Week]} ${Sc}`;
};

/**
 * 儒略曆或格里曆日期 ⇒ 儒略日（1582-10-04 及以前按儒略曆）。各參數可爲整數或整數字符串，空的月日默認 1，空的時分秒默認 0。
 * 不合法（非整數、超出範圍、該月沒有這一日）時拋出 CalcInputError。
 * @param {string | number} yy 年（天文紀年，0 = 公元前 1 年）
 * @param {string | number} mm 月
 * @param {string | number} dd 日
 * @param {string | number} h 時
 * @param {string | number} m 分
 * @param {string | number} s 秒
 * @param {string | number} ms 毫秒
 * @returns {number}
 */
export const date2Jd = (yy, mm, dd, h, m, s, ms) => {
  // 空的月日默認 1、時分秒默認 0；其餘須爲範圍內的整數
  const field = (
    /** @type {unknown} */ x,
    /** @type {number} */ fallback,
    /** @type {number} */ min,
    /** @type {number} */ max
  ) =>
    x === undefined || x === null || String(x).trim() === ""
      ? fallback
      : toInteger(x, min, max);
  let year = toInteger(yy, -MAX_YEAR, MAX_YEAR);
  let month = field(mm, 1, 1, 12);
  let day = field(dd, 1, 1, 31);
  const hour = field(h, 0, 0, 23);
  const minute = field(m, 0, 0, 59);
  const second = field(s, 0, 0, 59);
  const milli = field(ms, 0, 0, 999);
  if (day > daysInMonth(year, month)) {
    throw new CalcInputError("noSuchDate", { year, month, day });
  }
  // 一、二月當作上一年的十三、十四月
  if (month <= 2) {
    month += 12;
    year--;
  }
  // 1582-10-05 至 10-14 不存在，同廖育棟原作，加 10 天按格里曆 10-15 至 10-24 計（2026-12 作者審閱 R50-3）
  if (year === 1582 && month === 10 && day >= 5 && day <= 14) day += 10;
  const b =
    10000 * year + 100 * month + day <= JULIAN_LAST_DATE
      ? -2 + Math.floor((year + 4716) / 4) - 1179
      : Math.floor(year / 400) - Math.floor(year / 100) + Math.floor(year / 4);
  const Frac =
    hour / HOURS + minute / MINUTES + second / SECONDS + milli / MILLISECONDS;
  // MJD = 365·年 − 679004 + b + floor(30.6001·(月 + 1)) + 日；JD = MJD + 2400000.5。
  // 運算順序照原作，不要合併常數（浮點結果會變）
  return (
    365 * year -
    MJD_DAY0 +
    b +
    Math.floor(MONTH_DAYS_MJD * (month + 1)) +
    day +
    JD_MINUS_MJD_INT +
    -0.5 +
    Frac
  );
};

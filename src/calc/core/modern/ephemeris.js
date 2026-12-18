// @ts-check
// 本倉庫 src/Cal/ephemeris/eph_modern.mjs（MPL-2.0，見 LICENSE）。
import {
  ScList,
  StemList,
  BranchList,
  WeekList,
  MansNameList,
  YuanList,
  NumList
} from "../../../Cal/parameter/constants.mjs";
import {
  YearGodConvert,
  YearColorConvert,
  MonColorConvert
} from "../../../Cal/ephemeris/luck.mjs";
import { sunRise, twilight } from "../../../Cal/astronomy/pos_convert.mjs";
import { jd2Date } from "../../../Cal/time/jd2date.mjs";
import { deci2hms } from "../../../Cal/time/decimal2clock.mjs";
import { R2D, lat2NS, nzh } from "../../../Cal/parameter/functions.mjs";
import { deg2MansModern, mansModernList, midstarModern } from "./mans.js";
import { calPos_vsop } from "./vsop-elp.js";
import { deltaT } from "../../../Cal/time/delta-t.mjs";
import { bindTopo_vsop } from "./positions.js";

/** @typedef {{longitude: number, latitude: number, height: number, system?: import("./mans.js").MansSystem}} Site */
/** @typedef {ReturnType<typeof mansModernList>} Mansions */
/** @typedef {import("./calendar-de.js").CalendarYear} CalendarYear */

/**
 * @param {import("./positions.js").Position} p
 * @param {Mansions} mansions
 */
function formatPlanet(p, mansions) {
  const { planet } = p;
  const equa = p.EquaLon * R2D;
  const eclp = p.EclpLon * R2D;
  return [
    {
      [planet + "HoriLon"]: (p.HoriLon * R2D).toFixed(4),
      [planet + "HoriLat"]: lat2NS(p.HoriLat * R2D)
    },
    {
      [planet + "EquaLon"]: equa.toFixed(4),
      [planet + "EquaLat"]: lat2NS(p.EquaLat * R2D)
    },
    {
      [planet + "CecLon"]: p.CecLon.toFixed(4),
      [planet + "CecLat"]: lat2NS(p.CecLat)
    },
    {
      [planet + "EclpLon"]: eclp.toFixed(4),
      [planet + "EclpLat"]: lat2NS(p.EclpLat * R2D)
    },
    {
      [planet + "Equa"]: deg2MansModern(equa, mansions.EquaAccumList).Mans,
      [planet + "Cec"]: deg2MansModern(p.CecLon, mansions.CecAccumList).Mans,
      [planet + "Eclp"]: deg2MansModern(eclp, mansions.EclpAccumList).Mans
    }
  ];
}

/**
 * @param {number} midnight TT
 * @param {number} declination 午時太陽赤緯（度）
 * @param {Site} site
 * @param {Mansions} mansions
 */
function morningAndDusk(
  midnight,
  declination,
  { latitude, longitude },
  { EquaAccumList }
) {
  const duration = twilight(latitude, declination);
  const { t: rise, tSet: set } = sunRise(latitude, declination);
  const morning = rise - duration;
  const dusk = set + duration;
  return [
    {
      Morningstar: midstarModern(midnight + morning, longitude, EquaAccumList),
      Morning: deci2hms(morning).hm,
      SunRise: deci2hms(rise).hm
    },
    {
      SunSet: deci2hms(set).hm,
      Dusk: deci2hms(dusk).hm,
      Duskstar: midstarModern(midnight + dusk, longitude, EquaAccumList)
    }
  ];
}

/**
 * @param {number} start
 * @param {number} day
 * @param {number} monthDeltaT
 * @param {Site} site
 */
function dailySky(start, day, monthDeltaT, { longitude, latitude, height }) {
  const localMidnight = Math.round(start + day - 1) - 0.5;
  const midnight = localMidnight + monthDeltaT - longitude / 360;
  const { positions } = bindTopo_vsop(midnight, longitude, latitude, height);
  const declination = calPos_vsop("Sun", midnight + 0.5).EquaLat * R2D;
  return { jd: localMidnight + 0.5, midnight, positions, declination };
}

/**
 * @param {ReturnType<typeof dailySky>} sky
 * @param {number} day
 * @param {Site} site
 * @param {Mansions} mansions
 */
function formatDay(
  { jd, midnight, positions, declination },
  day,
  site,
  mansions
) {
  const Pos = positions.flatMap((p) => formatPlanet(p, mansions));
  const Morningstar = morningAndDusk(midnight, declination, site, mansions);
  const date = jd2Date(jd);
  return {
    Sc: `${NumList[day]}日${ScList[date.ScOrder]}`,
    Jd: `${jd} ${date.mm}.${date.dd} ${WeekList[jd % 7]}${MansNameList[(jd + 11) % 28]}`,
    Pos,
    Morningstar
  };
}

/** @param {CalendarYear} calendar */
function yearInfo({ current: { year }, order, cycle }) {
  const stem = StemList.indexOf(cycle[0]);
  const branch = BranchList.indexOf(cycle[1]);
  const yuanYear = (((year - 604) % 180) + 180) % 180; // 604 甲子爲上元
  const yuanOrder = Math.trunc(yuanYear / 60);
  return {
    title: `${year > 0 ? year : `前${1 - year}`}年歲次${cycle}七政經緯宿度`,
    yuan: `${YuanList[yuanOrder]}元${nzh.encodeS(yuanYear - yuanOrder * 60 + 1)}年`,
    god: YearGodConvert(stem, branch, order, yuanYear),
    color: YearColorConvert(yuanYear),
    yuanYear,
    firstMonthOrder: (stem * 12 - 9) % 60
  };
}

/**
 * @param {CalendarYear} calendar
 * @param {number} index 從一開始的月序，含閏月
 * @param {ReturnType<typeof yearInfo>} info
 * @param {Site} site
 */
function monthRecord({ boundaries, names, leap }, index, info, site) {
  const start = boundaries[index - 1];
  const end = boundaries[index];
  // R54 待核：大小月按正午換日，日表按午夜換日，兩者不可合併。
  const size = Math.trunc(end) - Math.trunc(start) === 29 ? "小" : "大";
  const count = Math.trunc(end - 0.5) - Math.trunc(start - 0.5);
  const month = leap && index > leap ? index - 1 : index;
  const { MonInfo, MonColor } = MonColorConvert(
    info.yuanYear,
    month,
    info.firstMonthOrder
  );
  const mansions = mansModernList(start + 15, site.system);
  const monthDeltaT = deltaT(start + 15);
  const days = [];
  for (let day = 1; day <= count; day++) {
    const sky = dailySky(start, day, monthDeltaT, site);
    days[day] = formatDay(sky, day, site, mansions);
  }
  return {
    name: `${names[index - 1]}月${size}`,
    MonInfo,
    MonColor,
    days,
    // 按實際生成的日記錄數（索引從 1 起）；經度非數字時月界爲 NaN、不生成日記錄，須得 0
    dayCount: Math.max(0, days.length - 1)
  };
}

/**
 * 月、日從一開始，保留索引零的空位。原 eph_modern.mjs 的 Main。
 * @param {CalendarYear} calendar
 * @param {Site} site
 */
export function ephemeris(calendar, site) {
  const info = yearInfo(calendar);
  const months = [];
  let count = 0;
  for (let i = 1; i <= calendar.names.length; i++) {
    months[i] = monthRecord(calendar, i, info, site);
    count += months[i].dayCount;
  }
  return {
    Era: "VSOP87 ELP2000 曆表",
    Title: info.title,
    YearColor: info.color,
    DayAccum: `\n凡${nzh.encodeS(count)}日\u3000${info.yuan}`,
    YearGod: info.god,
    MonName: months.map((m) => m.name),
    MonInfo: months.map((m) => m.MonInfo),
    MonColor: months.map((m) => m.MonColor),
    DayData: months.map((m) => m.days)
  };
}

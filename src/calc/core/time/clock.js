// @ts-check
// 日內小數 ⇄ 古代辰刻。原 src/Cal/time/decimal2clock.mjs 的辰刻部分。
// 各制度：魏晉南北朝十二辰（彊弱）、唐宋前期一辰八刻又三分刻之一、宋皇祐後一辰分初正各四刻又六分刻之一、
// 清代 96 刻、南北朝二十四方位、假想的 96／108／120 刻制。
// 全部用精確的分數運算（fraction.js，見 shared/fraction.js）：輸入的小數點後數字直接化爲分數，分段邊界上的值落在後一段，
// 不再需要舊代碼中 +1e-10、×(100 + 1e-12) 一類補償浮點誤差的偏移（docs/suspected-bugs.md 第 66 條）。
import { CalendarType } from "../calendar-type.js";
import Para from "../../../Cal/parameter/calendars.mjs";
import {
  BranchList,
  HalfList,
  QuarList,
  TwelveList,
  TwelveListHuangji,
  TwelveListWuyin,
  TwentyfourList
} from "../../../Cal/parameter/constants.mjs";
import { nzh } from "../../../Cal/parameter/functions.mjs";
import { hmsOf } from "./hms.js";
import { CalcInputError } from "../shared/errors.js";
import { toFractionDigits } from "../shared/input.js";
import {
  Fraction,
  floorInt,
  frac,
  fromFractionDigits,
  toFixed
} from "../shared/fraction.js";

/** 曆法參數表，按曆名取值 */
const Params = /** @type {Record<string, { Type: number }>} */ (Para);

const r = (/** @type {number} */ n, /** @type {number} */ d) =>
  new Fraction(n, d);

// 本文件中的時刻都以「日 = 100 刻」表示（Fraction），夜半爲 0。
/** 一日的刻數（百刻制） */
const DAY_KE = 100;
/** 一辰（十二分之一日）的刻數 */
const CLOCK_KE = r(100, 12);
/** 子正在夜半，子初在夜半前半辰：加上半辰換成從子初起算 */
const HALF_CLOCK_KE = r(100, 24);
/** 宋制每半辰（初、正）四刻又六分刻之一 */
const HALF_KE_SONG = r(25, 6);
/** 每辰分段數（彊弱制十二段） */
const SEGMENTS = 12;
/** 宋制一刻 60 分 */
const SONG_MIN_PER_KE = 60;
/** 清制：一日 96 刻（百刻制一刻 = 0.96 清刻），一辰 8 刻，半辰 4 刻，一刻 15 分，一刻 900 秒 */
const QING_KE_PER_KE100 = r(96, 100);
const QING_KE_PER_CLOCK = 8;
const QING_KE_PER_HALF = 4;
const QING_MIN_PER_KE = 15;
const QING_SEC_PER_MIN = 60;
/** 南北朝方位制：一日 24 個方位時 */
const POSITIONS = 24;
/** 假想的刻制：每日 96、108、120 刻，子初在夜半，每辰 8、9、10 刻 */
const KE_SYSTEMS = {
  96: { perKe100: r(96, 100), perClock: 8 },
  108: { perKe100: r(108, 100), perClock: 9 },
  120: { perKe100: r(120, 100), perClock: 10 }
};

/**
 * 魏晉南北朝、隋：十二辰各分十二段（彊、少弱、少……），皇極曆、戊寅曆另有名稱。
 * 後漢四分曆與九執曆以後的曆，辰從子初起算（加半辰）；其餘從夜半起算。
 * @param {Fraction} ke 刻（0–100）
 * @param {string} Name 曆名
 */
const ClockWeijin = (ke, Name) => {
  const { Type } = Params[Name];
  const start =
    Name === "Easthan" || Type >= CalendarType.Jiuzhi
      ? ke.add(HALF_CLOCK_KE).mod(DAY_KE)
      : ke;
  let ClockOrder = floorInt(start.div(CLOCK_KE));
  const inClock = start.sub(CLOCK_KE.mul(ClockOrder));
  const Twelve = floorInt(inClock.div(CLOCK_KE).mul(SEGMENTS));
  // 最後一段屬下一辰（戊寅曆的「末」除外）；亥時之後的「子」在 BranchList 第 13 位
  if (Twelve === SEGMENTS - 1 && Name !== "Wuyin") {
    ClockOrder++;
  }
  let TwelveName = "";
  if (Name === "Wuyin") {
    // 戊寅交食加時。滕艳辉等:《戊寅元历》的日月食推算方法
    // 戊寅曆屬 Type 4，須先於 Type 判斷，否則用不到此表（R49-9）
    TwelveName = TwelveListWuyin[Twelve];
  } else if (Type <= CalendarType.Yuanjia) {
    TwelveName = TwelveList[Twelve];
  } else if (Name === "Huangji") {
    TwelveName = TwelveListHuangji[Twelve];
  }
  return BranchList[ClockOrder + 1] + "時" + TwelveName;
};

/**
 * 假想的刻制。
 * @param {Fraction} ke 刻（0–100）
 * @param {96 | 108 | 120} Mode 每日刻數
 */
const ClockKe = (ke, Mode) => {
  const { perKe100, perClock } = KE_SYSTEMS[Mode];
  const keInMode = ke.mul(perKe100);
  const ClockOrder = floorInt(keInMode.div(perClock));
  const QuarOrder = floorInt(keInMode.sub(ClockOrder * perClock));
  return (
    BranchList[ClockOrder + 1] + "時" + "初一二三四五六七八九"[QuarOrder] + "刻"
  );
};

/**
 * 南北朝二十四方位制：每方位分十二段。
 * @param {Fraction} ke 刻（0–100）
 */
const Clock24 = (ke) => {
  const Pos = ke.mul(POSITIONS).div(DAY_KE);
  let ClockOrder = floorInt(Pos);
  const Twelve = floorInt(frac(Pos).mul(SEGMENTS));
  if (Twelve === SEGMENTS - 1) {
    // 最後一段屬下一時，過了第 24 時回到第 1 時（suspected-bugs #44）
    ClockOrder = (ClockOrder + 1) % POSITIONS;
  }
  return TwentyfourList[ClockOrder] + "時" + TwelveList[Twelve];
};

/**
 * 從子初起算的刻、辰序與辰內的刻。
 * @param {Fraction} ke 刻（0–100）
 */
const fromZichu = (ke) => {
  const fromStart = ke.add(HALF_CLOCK_KE).mod(DAY_KE);
  const ClockOrder = floorInt(fromStart.div(CLOCK_KE));
  return {
    fromStart,
    ClockOrder,
    inClock: fromStart.sub(CLOCK_KE.mul(ClockOrder))
  };
};

/**
 * 唐、宋皇祐之前：一辰八刻又三分刻之一，1/3 刻放在辰末，可能在初或正。
 * @param {Fraction} ke 刻（0–100）
 */
const ClockTang = (ke) => {
  const { ClockOrder, inClock } = fromZichu(ke);
  const QuarOrder = floorInt(inClock); // 0–8
  return BranchList[ClockOrder + 1] + "時" + QuarList[QuarOrder] + "刻";
};

/**
 * 宋皇祐之後、元、明：一辰分初、正，各四刻又六分刻之一；1 刻 60 分，1 分 = 14.4 秒。
 * @param {Fraction} ke 刻（0–100）
 */
const ClockSong = (ke) => {
  const { ClockOrder, inClock } = fromZichu(ke);
  const HalfOrder = floorInt(inClock.div(HALF_KE_SONG));
  const inHalf = inClock.sub(HALF_KE_SONG.mul(HalfOrder));
  // 刻序 0–4：第五「刻」是那六分之一刻
  const QuarOrder = Math.min(floorInt(inHalf), 4);
  const MinOrder = floorInt(inHalf.sub(QuarOrder).mul(SONG_MIN_PER_KE));
  return (
    BranchList[ClockOrder + 1] +
    HalfList[HalfOrder] +
    QuarList[QuarOrder] +
    "刻" +
    nzh.encodeS(MinOrder) +
    "分"
  );
};

/**
 * 清代 96 刻：一辰八刻，初、正各四刻；一刻 15 分，一分 60 秒。
 * @param {Fraction} ke 刻（0–100）
 */
const clockQingParts = (ke) => {
  const qingKe = ke.add(HALF_CLOCK_KE).mul(QING_KE_PER_KE100); // 從子初起算的清刻
  const KeOrder = floorInt(qingKe);
  const ClockOrder = Math.trunc(KeOrder / QING_KE_PER_CLOCK);
  const HalfOrder = Math.trunc(
    (KeOrder - ClockOrder * QING_KE_PER_CLOCK) / QING_KE_PER_HALF
  );
  const QuarOrder =
    KeOrder - (ClockOrder * QING_KE_PER_CLOCK + HalfOrder * QING_KE_PER_HALF);
  const minutes = frac(qingKe).mul(QING_MIN_PER_KE);
  const MinOrder = floorInt(minutes);
  const SecOrder = floorInt(frac(minutes).mul(QING_SEC_PER_MIN));
  return { ClockOrder, HalfOrder, QuarOrder, MinOrder, SecOrder };
};

/**
 * 清代 96 刻，如「午初三刻七分」。
 * @param {Fraction} ke 刻（0–100）
 */
const ClockQing = (ke) => {
  const { ClockOrder, HalfOrder, QuarOrder, MinOrder, SecOrder } =
    clockQingParts(ke);
  return (
    BranchList[ClockOrder + 1] +
    HalfList[HalfOrder % 2] +
    QuarList[QuarOrder] +
    "刻" +
    (MinOrder === 0 ? "" : nzh.encodeS(MinOrder) + "分") +
    (SecOrder === 0 ? "" : nzh.encodeS(SecOrder) + "秒")
  );
};

/** 用唐制辰刻的宋代曆（宋志皇祐渾儀排在明天之後、觀天之前） */
const TANG_CLOCK_SONG = [
  "Futian",
  "Chongxuan",
  "Yingtian",
  "Qianyuan",
  "Yitian",
  "Chongtian"
];

/**
 * 按曆法選辰刻制度。麟德曆及以後的唐宋曆用唐制或宋制，之前用魏晉制；不在這些範圍時爲空字符串。
 * @param {Fraction} ke 刻（0–100）
 * @param {string} Name 曆名
 */
const autoClock = (ke, Name) => {
  const { Type } = Params[Name];
  if (Type <= CalendarType.Huangji && !["Linde", "LindeB"].includes(Name)) {
    return ClockWeijin(ke, Name);
  }
  if (Type === CalendarType.Dayan || TANG_CLOCK_SONG.includes(Name)) {
    return ClockTang(ke);
  }
  if (Type >= CalendarType.Chongxuan) {
    return ClockSong(ke);
  }
  return "";
};

/** 辰刻工具中各歷史制度的代表曆與標題 */
const CLOCK_EXAMPLES = [
  ["Yuanjia", "魏晉南北"],
  ["Wuyin", "戊寅曆"],
  ["Easthan", "後漢四分曆"],
  ["Huangji", "皇極曆"],
  ["Dayan", "唐北宋前期"],
  ["Mingtian", "南宋元明"]
];

/**
 * 日內小數 ⇒ 各代辰刻（辰刻工具）。
 * @param {string | number} DeciRaw 小數點後的數字，如 "2345" 表示 0.2345 日
 * @returns {{ title: string, data: string }[]}
 */
export const BindClock1 = (DeciRaw) => {
  const day = fromFractionDigits(toFractionDigits(DeciRaw));
  const ke = day.mul(DAY_KE);
  return [
    { title: "現代", data: hmsOf(day).hmsms },
    ...CLOCK_EXAMPLES.map(([Name, title]) => ({
      title,
      data: autoClock(ke, Name)
    })),
    { title: "清", data: ClockQing(ke) },
    { title: "南北朝方位制", data: Clock24(ke) },
    { title: "96刻", data: ClockKe(ke, 96) },
    { title: "108刻", data: ClockKe(ke, 108) },
    { title: "120刻", data: ClockKe(ke, 120) }
  ];
};

/** 以日爲單位：一辰 1/12、半辰 1/24、百刻制一刻 1/100 */
const CLOCK_DAY = r(1, 12);
const HALF_DAY = r(1, 24);
const KE_DAY = r(1, 100);

/**
 * 辰刻 ⇒ 日內小數範圍，如「子正初刻」⇒ 0.000000 — 0.010000。
 * 兩字（「辰初」「巳時」）或四字（「未初四刻」「申時八刻」）；初、正之後最多四刻，「時」之後最多八刻。
 * @param {string} Clock
 * @returns {{ title: string, data: string }[]}
 */
export const Clock2Deci = (Clock) => {
  if (typeof Clock !== "string") throw new CalcInputError("clockFormat");
  // BranchList 第 0 位是空格佔位，地支序號須 ≥ 1（suspected-bugs #68）
  const A = BranchList.indexOf(Clock[0]);
  const B = HalfList.indexOf(Clock[1]);
  const C = QuarList.indexOf(Clock[2]);
  if (A < 1 || B < 0) throw new CalcInputError("clockFormat");
  // B：0 初、1 正、3 或 4「時」（整辰）
  const isHalf = B <= 2;
  // 本辰（或半辰）的起點，從夜半起算；子初在夜半前，取 mod 1 後在前一日
  const clockStart = CLOCK_DAY.mul(A - 1)
    .sub(HALF_DAY)
    .add(isHalf ? HALF_DAY.mul(B) : 0);
  let Start = clockStart;
  let End = clockStart.add(isHalf ? HALF_DAY : CLOCK_DAY);
  if (Clock.length === 4) {
    if (C < 0 || (isHalf && C > 4) || Clock[3] !== "刻") {
      throw new CalcInputError("clockFormat");
    }
    Start = clockStart.add(KE_DAY.mul(C));
    // 末一刻只有六分之一刻（初、正）或三分之一刻（整辰）
    const last = isHalf ? C === 4 : C === 8;
    End = Start.add(last ? KE_DAY.div(isHalf ? 6 : 3) : KE_DAY);
  } else if (Clock.length !== 2) {
    throw new CalcInputError("clockFormat");
  }
  const text = (/** @type {Fraction} */ x) => toFixed(frac(x), 6);
  return [{ title: "約餘", data: `${text(Start)} — ${text(End)}` }];
};

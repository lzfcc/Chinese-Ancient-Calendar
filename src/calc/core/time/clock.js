// @ts-check
// 日內小數 ⇄ 古代辰刻。原 src/Cal/time/decimal2clock.mjs 的辰刻部分。
// 各制度：魏晉南北朝十二辰（彊弱）、唐宋前期一辰八刻又三分刻之一、宋皇祐後一辰分初正各四刻又六分刻之一、
// 清代 96 刻、南北朝二十四方位、假想的 96／108／120 刻制。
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
import { big, nzh, deci } from "../../../Cal/parameter/functions.mjs";
import { deci2hms } from "./hms.js";
import { CalcInputError, toFractionDigits } from "../shared/errors.js";

/** 曆法參數表，按曆名取值 */
const Params = /** @type {Record<string, { Type: number }>} */ (Para);

// 本文件中的時刻都以「日 = 100 刻」表示，夜半爲 0。
/** 一辰（十二分之一日）的刻數 */
const CLOCK_KE = 100 / 12;
/** 半辰（初、正各半）的刻數，宋制每半辰四刻又六分刻之一 */
const HALF_KE_SONG = 4 + 1 / 6;
/** 子正在夜半，子初在夜半前半辰：加上半辰換成從子初起算 */
const HALF_CLOCK_KE = 100 / 24;
/** 一日的刻數（百刻制） */
const DAY_KE = 100;
/** 每辰分段數（彊弱制十二段） */
const SEGMENTS = 12;
/**
 * 補償浮點誤差的微小偏移：如 0.29 日 × 100 = 28.999999999999996，不加偏移會取整爲 28 刻。
 * 各制度原作用的量不同，照舊保留；改用精確運算後應刪除（docs/suspected-bugs.md 第 66 條）。
 */
const NUDGE_TANG_SONG = 1e-10;
const NUDGE_QING = 1e-10;
const NUDGE_24 = 1e-9;
/** 宋制一刻 60 分 */
const SONG_MIN_PER_KE = 60;
/** 清制：一日 96 刻，一辰 8 刻，半辰 4 刻，一刻 15 分 */
const QING_KE_PER_KE100 = 0.96;
const QING_KE_PER_CLOCK = 8;
const QING_KE_PER_HALF = 4;
const QING_MIN_PER_KE = 15;
/** 一日的秒數，及百刻制一刻的秒數 */
const DAY_SECONDS = 86400;
const SECONDS_PER_KE100 = 864;
/** 以日爲單位時：一日 12 辰、24 個半辰、96 清刻、1440 分；百刻制一刻 = 0.01 日 */
const CLOCKS = 12;
const HALVES = 24;
const QING_KE = 96;
const DAY_MINUTES = 1440;
const ONE_KE = 0.01;
/** 南北朝方位制：一日 24 個方位時 */
const POSITIONS = 24;

/**
 * 魏晉南北朝、隋：十二辰各分十二段（彊、少弱、少……），皇極曆、戊寅曆另有名稱。
 * @param {number} Deci 刻（0–100）
 * @param {string} Name 曆名
 */
const ClockWeijin = (Deci, Name) => {
  const { Type } = Params[Name];
  let DeciBig = big(Deci);
  const Portion = big.div(DAY_KE, SEGMENTS);
  if (Name === "Easthan" || Type >= CalendarType.Jiuzhi) {
    DeciBig = DeciBig.add(HALF_CLOCK_KE).mod(DAY_KE);
  }
  let ClockOrder = DeciBig.div(Portion).floor().toNumber();
  const ClockFrac = DeciBig.sub(big(ClockOrder).mul(Portion));
  const Twelve = big.div(ClockFrac, Portion).mul(SEGMENTS).floor().toNumber();
  // 最後一段屬下一辰（戊寅曆的「末」除外）；亥時之後的「子」在 BranchList 第 13 位
  if (Twelve === 11 && Name !== "Wuyin") {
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

/** 假想的刻制：每日 96、108、120 刻，子初在夜半，每辰 8、9、10 刻 */
const KE_SYSTEMS = {
  96: { perDeci: 0.96, perClock: 8 },
  108: { perDeci: 1.08, perClock: 9 },
  120: { perDeci: 1.2, perClock: 10 }
};

/**
 * @param {number} Deci 刻（0–100）
 * @param {96 | 108 | 120} Mode 每日刻數
 */
const ClockKe = (Deci, Mode) => {
  const { perDeci, perClock } = KE_SYSTEMS[Mode];
  const KeRaw = Deci * perDeci;
  const ClockOrder = Math.trunc(KeRaw / perClock);
  const QuarOrder = Math.trunc(KeRaw - ClockOrder * perClock);
  // 108 刻制每辰 9 刻、120 刻制每辰 10 刻，刻序可到 8、9；原先取 % 8 會回繞到「初」（suspected-bugs #44）
  return (
    BranchList[ClockOrder + 1] + "時" + "初一二三四五六七八九"[QuarOrder] + "刻"
  );
};

/**
 * 南北朝二十四方位制：每方位分十二段。
 * @param {number} Deci 刻（0–100）
 */
const Clock24 = (Deci) => {
  // 偏移原先加在每段長度上，整點會落入上一段末尾而顯示「弱」；改加在位置上（R49-9）
  const Pos = (Deci * POSITIONS) / DAY_KE + NUDGE_24;
  let ClockOrder = Math.trunc(Pos);
  const Twelve = Math.trunc((Pos - ClockOrder) * SEGMENTS);
  if (Twelve === 11) {
    // 最後一段屬下一時，過了第 24 時回到第 1 時；原先會得到 undefined（suspected-bugs #44）
    ClockOrder = (ClockOrder + 1) % POSITIONS;
  }
  return TwentyfourList[ClockOrder] + "時" + TwelveList[Twelve];
};

/**
 * 唐、宋皇祐之前：一辰八刻又三分刻之一，1/3 刻放在辰末，可能在初或正。
 * @param {number} Deci 刻（0–100）
 */
const ClockTang = (Deci) => {
  const KeRaw = (Deci + HALF_CLOCK_KE + NUDGE_TANG_SONG) % DAY_KE; // 夜半子半
  const ClockOrder = Math.trunc(KeRaw / CLOCK_KE);
  const HalfRaw = KeRaw - ClockOrder * CLOCK_KE;
  // 原爲逐刻比較的循環；刻序 0–8，不在此範圍（含 NaN）時爲 0
  const QuarOrder = HalfRaw >= 0 && HalfRaw < 9 ? Math.trunc(HalfRaw) : 0;
  return BranchList[ClockOrder + 1] + "時" + QuarList[QuarOrder] + "刻";
};

/**
 * 宋皇祐之後、元、明：一辰分初、正，各四刻又六分刻之一；1 刻 60 分，1 分 = 14.4 秒。
 * @param {number} Deci 刻（0–100）
 */
const ClockSong = (Deci) => {
  const KeRaw = (Deci + HALF_CLOCK_KE + NUDGE_TANG_SONG) % DAY_KE; // 夜半子半
  const ClockOrder = Math.trunc(KeRaw / CLOCK_KE);
  const HalfOrder = Math.trunc((KeRaw - ClockOrder * CLOCK_KE) / HALF_KE_SONG);
  const HalfRaw = KeRaw - (ClockOrder * CLOCK_KE + HalfOrder * HALF_KE_SONG);
  // 刻序 0–4：第五「刻」是那六分之一刻（原 if-else 鏈；NaN 時同原代碼得 4）
  const QuarOrder = HalfRaw < 1 ? 0 : HalfRaw < 4 ? Math.trunc(HalfRaw) : 4;
  const MinOrder = Math.trunc(
    (KeRaw - (ClockOrder * CLOCK_KE + HalfOrder * HALF_KE_SONG + QuarOrder)) *
      SONG_MIN_PER_KE
  );
  return (
    BranchList[ClockOrder + 1] +
    HalfList[HalfOrder] +
    "" +
    QuarList[QuarOrder] +
    "刻" +
    nzh.encodeS(MinOrder) +
    "分"
  );
};

/**
 * 清代 96 刻：一辰八刻，初、正各四刻；一刻 15 分。
 * @param {number} DeciRaw 刻（0–100）
 */
const clockQingParts = (DeciRaw) => {
  const Deci = DeciRaw + HALF_CLOCK_KE; // 夜半子半
  const KeRaw = Deci * QING_KE_PER_KE100 + NUDGE_QING;
  const KeOrder = Math.trunc(KeRaw);
  const ClockOrder = Math.trunc(KeRaw / QING_KE_PER_CLOCK);
  const HalfOrder = Math.trunc(
    (KeOrder - ClockOrder * QING_KE_PER_CLOCK) / QING_KE_PER_HALF
  );
  const QuarOrder =
    KeOrder - (ClockOrder * QING_KE_PER_CLOCK + HalfOrder * QING_KE_PER_HALF);
  const MinOrder = Math.trunc(deci(KeRaw) * QING_MIN_PER_KE) % QING_MIN_PER_KE;
  const sum =
    (ClockOrder / CLOCKS +
      (HalfOrder - 1) / HALVES +
      QuarOrder / QING_KE +
      MinOrder / DAY_MINUTES) *
    DAY_SECONDS;
  // 清制以子初爲辰首，比夜半早半辰（HalfOrder − 1）
  const SecOrder = Math.trunc(DeciRaw * SECONDS_PER_KE100 - sum);
  return { ClockOrder, HalfOrder, QuarOrder, MinOrder, SecOrder };
};

/**
 * 清代 96 刻，如「午初三刻七分」。
 * @param {number} DeciRaw 刻（0–100）
 */
const ClockQing = (DeciRaw) => {
  const { ClockOrder, HalfOrder, QuarOrder, MinOrder, SecOrder } =
    clockQingParts(DeciRaw);
  return (
    BranchList[ClockOrder + 1] +
    HalfList[HalfOrder % 2] +
    "" +
    QuarList[QuarOrder] +
    "刻" +
    (MinOrder === 0 ? "" : nzh.encodeS(MinOrder) + "分") +
    (SecOrder === 0 ? "" : nzh.encodeS(SecOrder) + "秒")
  );
};

/**
 * 清代 96 刻的簡寫，如「午初三7」（時憲曆交食表用）。
 * @param {number} DeciRaw 刻（0–100）
 */
export const clockQingB = (DeciRaw) => {
  const { ClockOrder, HalfOrder, QuarOrder, MinOrder } =
    clockQingParts(DeciRaw);
  return (
    BranchList[ClockOrder + 1] +
    HalfList[HalfOrder % 2] +
    "" +
    QuarList[QuarOrder] +
    (MinOrder === 0 ? "" : MinOrder)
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
 * @param {number} Deci 刻（0–100）
 * @param {string} Name 曆名
 */
export const AutoClock = (Deci, Name) => {
  const { Type } = Params[Name];
  if (Type <= CalendarType.Huangji && !["Linde", "LindeB"].includes(Name)) {
    return ClockWeijin(Deci, Name);
  }
  if (Type === CalendarType.Dayan || TANG_CLOCK_SONG.includes(Name)) {
    return ClockTang(Deci);
  }
  if (Type >= CalendarType.Chongxuan) {
    return ClockSong(Deci);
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
  const Deci = +("." + toFractionDigits(DeciRaw));
  // 乘數是 100 + 1e-12 而不是「乘 100 再加 1e-12」，見 docs/suspected-bugs.md 第 66 條
  const Ke = Deci * (DAY_KE + 1e-12);
  return [
    { title: "現代", data: deci2hms(Deci).hmsms },
    ...CLOCK_EXAMPLES.map(([Name, title]) => ({
      title,
      data: AutoClock(Ke, Name)
    })),
    { title: "清", data: ClockQing(Ke) },
    { title: "南北朝方位制", data: Clock24(Ke) },
    { title: "96刻", data: ClockKe(Ke, 96) },
    { title: "108刻", data: ClockKe(Ke, 108) },
    { title: "120刻", data: ClockKe(Ke, 120) }
  ];
};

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
  let Start = 0;
  let End = "";
  if (Clock.length === 2) {
    if (isHalf) {
      Start = (A - 1) / CLOCKS + B / HALVES - 1 / HALVES;
      End = (Start + 1 / HALVES).toFixed(6);
    } else {
      Start = (A - 1) / CLOCKS - 1 / HALVES;
      End = (Start + 1 / CLOCKS).toFixed(6);
    }
  } else if (Clock.length === 4) {
    if (C < 0 || (isHalf && C > 4) || Clock[3] !== "刻") {
      throw new CalcInputError("clockFormat");
    }
    // 末一刻只有六分之一刻（初、正）或三分之一刻（整辰）
    if (isHalf) {
      Start = (A - 1) / CLOCKS + B / HALVES + C / DAY_KE - 1 / HALVES;
      End = ((Start + (C === 4 ? ONE_KE / 6 : ONE_KE) + 1) % 1).toFixed(6);
    } else {
      Start = (A - 1) / CLOCKS + C / DAY_KE - 1 / HALVES;
      End = ((Start + (C === 8 ? ONE_KE / 3 : ONE_KE) + 1) % 1).toFixed(6);
    }
  } else {
    throw new CalcInputError("clockFormat");
  }
  return [{ title: "約餘", data: `${((Start + 1) % 1).toFixed(6)} — ${End}` }];
};

// 金标准用例矩阵：每个用例 = 引擎函数名 + 参数。用例 ID 由二者自动生成，修改参数即视为新用例。
// 新增用例后运行 `npm run golden:update -- <group>` 生成快照，并在提交说明中写明原因。
import Para from "../../src/Cal/parameter/calendars.mjs";
import {
  NameList,
  NameDayList,
  NameJiudaoList,
  MansSystemList,
  TuningOptions
} from "../../src/Cal/parameter/constants.mjs";

/**
 * @typedef {object} GoldenCase
 * @property {string} fn 引擎导出的函数名
 * @property {unknown[]} args
 * @property {number} [seed] 设定后，运行期间用该种子的确定性随机数替换 Math.random
 */

const call = (fn, ...args) => ({ fn, args });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** 依次兩兩成組：pairs(a, b, c, d) ⇒ [[a, b], [c, d]]（成對輸入的參數格式，見 AGENTS.md） */
const pairs = (...values) =>
  Array.from({ length: values.length / 2 }, (_, i) =>
    values.slice(2 * i, 2 * i + 2)
  );

// 各曆适用年代的首、次、中、末年；无适用年代的取三个代表年份
const sampleYears = (name) => {
  const ranges = Para[name]?.ApplyYear ?? [];
  if (!ranges.length) return [-104, 500, 1100];
  const start = ranges[0][0];
  const end = ranges[ranges.length - 1][1];
  return [...new Set([start, start + 1, Math.trunc((start + end) / 2), end])];
};

// 置閏、進朔等边界问题集中出现在连续年份中，挑各系代表曆法连续扫 10 年
const SWEEP = {
  EastHan: 100,
  Jingchu: 300,
  Yuanjia: 450,
  Daming: 520,
  Huangji: 600,
  Linde: 670,
  Dayan: 730,
  Xuanming: 830,
  Yingtian: 965,
  Jiyuan: 1110,
  Tongtian: 1200,
  Shoushi: 1281,
  Datong: 1500
};

const AUTO_YEARS = [
  -721, -500, -104, 85, 237, 445, 559, 665, 729, 893, 1065, 1106, 1281, 1368,
  1645, 1913
];

/** @type {Record<string, GoldenCase[]>} */
export const groups = {
  newm: [
    ...Object.keys(NameList).flatMap((name) =>
      sampleYears(name).map((y) => call("outputNewmWeb", y, y, false, [name]))
    ),
    ...Object.entries(SWEEP)
      .filter(([name]) => name in NameList)
      .flatMap(([name, y]) =>
        range(y, y + 9).map((yy) =>
          call("outputNewmWeb", yy, yy, false, [name])
        )
      ),
    ...AUTO_YEARS.map((y) => call("outputNewmWeb", y, y, true, [])),
    call("outputNewmWeb", 1281, 1283, false, ["Shoushi", "Datong", "Jiyuan"]),
    // 定朔改正恰爲 0 時定朔干支曾留空（suspected-bugs #41）
    call("outputNewmWeb", 242, 242, false, ["Jingchu"]),
    call("outputFile", 1, 1281, 1282, false, ["Shoushi", "Dayan"]),
    call("outputFile", 1, -104, -104, true, []),
    // 保存的 .md 全文（二维数组直接转成字符串会在各份之间多出逗号）
    call("outputFileText", 1, 1281, 1282, false, ["Shoushi", "Dayan"])
  ],

  eph: [
    ...Object.keys(NameDayList).map((name) =>
      call("outputEphWeb", sampleYears(name)[0], name)
    ),
    call("outputEphWeb", 1282, "Shoushi"),
    // 曾因計算代碼中的 alert 在 worker 中報錯（suspected-bugs #40）
    call("outputEphWeb", 564, "Daming")
  ],

  modern: [
    ...[-1000, 0, 1000, 2000].map((y) =>
      call("outputNewmWeb_DE", y, y, 116.428)
    ),
    call("outputNewmWeb_DE", 1500, 1501, 0),
    call("outputEphModernWeb", 2000, 116.428, 39.906, 0.06, "Shi"),
    call("outputEphModernWeb", 1600, 116.428, 39.906, 0.06, "Chongzhen"),
    call("bindPos_vsop_Print", 2421333, 116.428, 39.906, 0.06),
    call("bindPos_vsop_Print", 2451545, 0, 0, 0)
  ],

  // 以下为各工具页的默认输入，以及默认值缺失时补充的典型输入
  astronomy: [
    call("bindTcorr", 1, 1),
    call("bindTcorr", 12.5, 3.2),
    call("modernConsts", 2176525),
    call("Cycle2Node", "404/465", "659/1242"),
    call("bindCorrEllipse", 30, 0),
    call("bindEquaEclp", 50),
    // 超過 MaxX「依平」；皇極二次係數 c = −1（author-review R41）
    call("bindEquaEclp", 44),
    call("bindEquaEclp", 45.6),
    call("Hushigeyuan_Ex_Print", 30, 24),
    call("bindLon2Lat", 10, 5),
    ...["Shoushi", "Dayan", "Jiyuan"].map((n) =>
      call("bindMansAccumList", n, 1281)
    ),
    ...Object.keys(MansSystemList).map((n) =>
      call("bindMansAccumModernList", n, 2188944)
    ),
    call("bindMoonEclipse", 0.1, 5, 3, 14, 5),
    call("bindSunEclipse", 14, 5, 3, 14, 5),
    // 經朔距冬至日數決定月份，曾只檢查第一箇月（author-review R02）
    call("bindMoonEclipse", 0.1, 5, 3, 200, 5),
    call("bindSunEclipse", 14, 5, 3, 200, 5),
    call("bindMoonLonLat", 4, 4, 54, 2),
    call("Node2Cycle", 212222176, 5305958132),
    // fraction.js v5 不再溢出（R17、suspected-bugs #14）；v4 得 4 355948153316459/380702493841255
    call("Node2Cycle", "1234567/9876543", "7654321/8765431"),
    call("Regression", "1875.2125/7290", "1547.0880/7290", "3868/7290"),
    call("RoundH2LCPrint", 10),
    call("RoundL2HPrint", 68.500769),
    call("RoundC2LHPrint", 66.858059),
    call("BindSolarChange", 1281),
    call("bindStarEclp2Equa", 23.5, 10, 9),
    ...Object.keys(NameJiudaoList).map((n) =>
      call("bindWhiteAccumList", n, 1281, 3, 19, 60)
    )
  ],

  congruence: [
    call("ContinuedFrac", 399, 752),
    call("ContinuedFrac1", 3.14159265358979),
    call("DecomposePrimeFactor", 399, 752, 26, 49),
    call(
      "ExhauConst",
      1714,
      7060,
      73147137,
      27.21222,
      0.01,
      23.578,
      23.581,
      0.0001
    ),
    call("ExhauDenom", 0.5305949, 0.53059491, 10),
    call("ExhauOrigin", 2427762, 3746, 7060, 49.248, 49.252, 24.291, 24.299),
    // 結果小於 1：不寫「0 + 」
    call("FracLcm1", pairs("1", "2", "1", "4")),
    call(
      "FracLcm1",
      pairs("13", "145", "114", "7", "14", "57", "9", "13", "8", "10")
    ),
    call("GcdLcmGroup", ["4", "6", "8", "18"]),
    call("IndetermEqua", 49, 17, 752),
    call("IndetermEqua1", 3, 4, 5),
    call("OriginModulo", 16900, 4108, "12+7540/16900", "10+11671/16900"),
    call("OriginModulo2", 1, 4, 499, 940, "34+3/4", "11+410/940"),
    call("CongruenceModulo", 49, 26),
    call(
      "Sunzi",
      pairs(60, 130, 30, 120, 20, 110, 30, 100, 30, 60, 30, 50, 5, 25, 10, 20)
    ),
    // 同餘式組無解：曾不報錯，仍給出解（suspected-bugs #28）
    call("Sunzi", pairs(1, 2, 0, 4)),
    call("ZhangModulo", 9589, 39491, 2090, 3939),
    // 四分曆：蔀 76、紀 1520、元 4560；曾把紀法稱爲元法（author-review R49-6）
    call("ZhangModulo", 1, 4, 499, 940)
  ],

  equation: [
    call("HighEqua1", 2, [-2, 0, 3, 1]),
    call("HighEqua1InRange", "1", "2", ["1", "0", "-2"]),
    call("HighEqua1InRange", "-2", "2", ["1", "3", "0", "-2"]),
    call("HighEqua1InRange", "0", "2", ["1", "-2", "1"]),
    call("HighEqua1InRange", "0", "1", ["9", "-6", "1"]),
    call("EvaluatePolynomial", "2", ["1", "0", "-2"]),
    // 根恰在估根處：曾得到另一個根（suspected-bugs #33）
    call("HighEqua1", -1, [-2, 0, 3, 1]),
    // 常數項爲 0：曾報「無解」，作者定爲直接給出 0（author-review R49-16）
    call("HighEqua1", 2, [1, -3, 0]),
    call("SqrtA", 27, 3),
    call("SqrtC", 2.357947691, 9),
    call("Sn1", 1, 2, 10),
    call("Sn3", 4, 2),
    call("Sn3", 8, 2),
    call("Sn3", "3.5", 2),
    call("Sn3", "3", "2"), // 曾输出 9.999…（suspected-bugs #13）
    call("Interpolate2", "2.3", 289943, [18588, 4458, 2840, 1160, 180], true), // 曾出现浮点误差
    call("Sn4", 4, 2),
    ...[1, 2, 3, 8].map((n) => call("Sn4", n, 3)),
    call("MeasureSols", pairs(14.5, 7.94855, 21.5, 7.9541, 22.5, 7.9455)),
    call("MeasureSols", pairs(0, 1, 1, 0, 2, 1)),
    // 两端晷长相等、日数与晷长数值相同：曾因按数值查位置而报错或取错区间
    call("MeasureSols", pairs(14.5, 7.95, 21.5, 7.96, 22.5, 7.95)),
    call("MeasureSols", pairs(8, 8, 15, 9, 22, 7)),
    // 中間晷長最短：求最小值（夏至）（author-review R23）
    call("MeasureSols", pairs(-1, 5, 2, 1, 4, 2)),
    // 2026-12-15 equation 修正：首末日數相同（曾拋 TypeError，suspected-bugs #69）。
    // 日數爲無窮大的情形不放在這裏：VITE_ENGINE=legacy 時舊實現會死循環，見 tests/core/equation-validation.test.js
    call("MeasureSols", pairs(5, 7.9, 10, 8, 5, 7.95)),
    call(
      "Interpolate3",
      2,
      [
        [1, 2],
        [1, 3]
      ],
      true
    ),
    call(
      "Interpolate1",
      2.12345678,
      [289943, 308531, 331577, 361921, 403563, 461843],
      true
    ),
    call(
      "Interpolate2",
      1.12345678,
      289943,
      [18588, 4458, 2840, 1160, 180],
      true
    ),
    call(
      "Interpolate3",
      11.36116,
      [
        [1.124, 1.27],
        [2.5873, 4.38882],
        [3.93, 9.63882],
        [7.98, 64.899],
        [12.68, 565]
      ],
      true
    )
  ],

  time: [
    call("Clock2Deci", "子正四刻"),
    call("date2Jd", "1281", "1", "1", "0", "0", "0", "000"),
    call("date2Jd", "-104", "12", "25", "12", "30", "0", "000"),
    // 不存在的 1582-10-05 加 10 天，與 10-15 相同（author-review R50-3）
    call("date2Jd", "1582", "10", "5", "12", "0", "0", "000"),
    call("BindClock1", 2345),
    // 方位制最後一段曾顯示「undefined時弱」（suspected-bugs #44）
    call("BindClock1", "9966"),
    // 整點：方位制曾因偏移顯示上一時「弱」；戊寅曆未用自己的刻名（R49-9）
    call("BindClock1", "2500"),
    call("Deci2Stage", 2.88),
    call("Jd2DatePrint", 2421321.8, 116.428),
    // 世界時與當地時間跨日：星期曾按世界時計算，與日期不一致（author-review R12）
    call("Jd2DatePrint", 2421321.4, 116.428),
    // 负儒略日：星期曾为 undefined
    call("Jd2DatePrint", -1000.3, 0),
    // 1582-10-15 夜半至正午：曾顯示爲不存在的 10 月 5 日（suspected-bugs #29）
    call("Jd2DatePrint", 2299160.6, 0),
    // 帶小數的儒略日曾得到 2 月 31 日之類不存在的日期（suspected-bugs #39）
    call("Jd2DatePrint", 2451604.2, 0),
    call("Jd2DatePrint", -100000, 0),
    call("eotPrint", 2421321.8, 116.428),
    call("BindNightClock", 8, 25, 2.5),
    // 恰在「明」時唐、宋兩行不顯示；內中在日出前 10 刻以前不顯示（R49-8）
    call("BindNightClock", "225", 25, 2.5),
    call("BindNightClock", 14, 25, 2.5),
    call("YearScConvert", "辛丑"),
    call("EraConvert", 1281),
    call("EraConvert", -104),
    // 2026-12-15 time 修正：不合法的輸入拋 CalcInputError（帶錯誤碼），不再算出無意義的結果
    call("Clock2Deci", " 初"), // suspected-bugs #68
    call("date2Jd", "2000", "1", "1", "0", "60", "0", "0"),
    call("date2Jd", "2001", "2", "29", "", "", "", ""),
    call("Jd2DatePrint", 2451545, 200),
    call("BindNightClock", "8", "2", 30),
    call("BindClock1", "12a"),
    call("Deci2Stage", "abc"),
    call("EraConvert", 1.5),
    call("YearScConvert", "甲丑"),
    // 2026-12-15 time 改用精確分數運算：分段邊界上的值落在後一段
    call("BindClock1", "3"), // 現代 07:12:00.00（舊實現 07:11:59.99）
    call("BindNightClock", "18", "2", 2), // 恰在「明」（R49-8）
    call("BindNightClock", "82", "2", 2), // 恰在「昏」，屬夜中
    call("Deci2Stage", 0.08333333333333333), // 略小於 1/12，屬第 0 段
    call("Deci2Stage", -1)
  ],

  hexagram: [
    { ...call("HexoQinghuaPrint"), seed: 1 },
    { ...call("HexoZhuxiPrint"), seed: 2 },
    { ...call("HexoZhuxiBPrint"), seed: 3 }
  ],

  guqin: [
    call("OctaveCent", "3/2", "4/3"),
    call("EqualTemp", 1),
    call("EqualTemp", 1, 19),
    call("Frequency", 702),
    call("Fret2LengPrint", "13 1/9"),
    // 13.5 按十三徽與散音之間插值；13.111 按 13 1/9 計算（author-review R05）
    call("Fret2LengPrint", "13.5"),
    call("Fret2LengPrint", "13.111"),
    call("Leng2Fret", "8/9"),
    call("Hechengtian", 177147),
    call("Justoni", 1),
    call("Meantone", "1", 3),
    call("Meantone", "1"),
    call("Pythagorean", 81),
    call("Pythagorean60", 81),
    ...Object.keys(TuningOptions).map((mode) => call("Tuning", mode, "432", 7)),
    ...Object.keys(TuningOptions).map((mode) =>
      call("FretPitch", mode, "5", 7)
    ),
    ...Object.keys(TuningOptions).map((mode) =>
      call("BetweenFret", mode, "5", 7, "0")
    ),
    call(
      "Position2Pitch",
      "9.46,3;9,4;s,2;9.46,3;l,10.8;zh;s,4;14,1;s,2;10.8,3;l,9;l,10.8;l,9;l,7.9;s,7;10,2",
      "1",
      "5",
      "1",
      "0",
      "2",
      "0"
    ),
    // 徵弦 1 與宮弦 3 結果相同（曾因減浮點音分而八度點不同，suspected-bugs #32）；13.5 徽（R05）
    call(
      "Position2Pitch",
      "s,1;s,2;s,3;s,4;s,5;9,3;13.5,1",
      "1",
      "5",
      "0",
      "1",
      "2",
      "0"
    ),
    call(
      "Position2Pitch",
      "s,1;s,2;s,3;s,4;s,5;9,3;13.5,1",
      "1",
      "5",
      "3",
      "0",
      "2",
      "0"
    )
  ]
};

/** 用例 ID：函数名 + 参数，作为快照文件中的键 */
export const caseId = (c) => `${c.fn}(${JSON.stringify(c.args).slice(1, -1)})`;

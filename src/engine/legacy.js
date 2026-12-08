// 旧实现（src/Cal、src/workers/main.mjs）中被界面和 worker 使用的全部入口。
// 这是引擎的"legacy"一侧；新实现迁移到 src/core 后在 index.js 中按模块切换。
// 只做转发，不加任何逻辑。

// 朔閏表、曆書、現代曆表（worker 输出层）
export {
  outputNewmWeb,
  outputNewmWeb_DE,
  outputEphWeb,
  outputEphModernWeb,
  outputFile
} from "../workers/main.mjs";

// 参数与名称表
export { default as Para } from "../Cal/parameter/calendars.mjs";
export {
  NameList,
  NameDayList,
  NameJiudaoList,
  MansSystemList,
  TuningOptions,
  GenList,
  OutList
} from "../Cal/parameter/constants.mjs";

// 天文
export {
  bindTcorr,
  bindCorrEllipse,
  bindEquaEclp,
  bindLon2Lat,
  bindMansAccumList,
  bindMansAccumModernList,
  bindMoonEclipse,
  bindSunEclipse,
  bindMoonLonLat,
  bindStarEclp2Equa,
  bindWhiteAccumList
} from "../Cal/astronomy/bind.mjs";
export {
  modernConsts,
  Cycle2Node,
  Node2Cycle,
  Regression,
  BindSolarChange
} from "../Cal/astronomy/astr_const.mjs";
export { bindPos_vsop_Print } from "../Cal/modern/vsop_elp_bind.mjs";

// 同餘
export { ContinuedFrac } from "../Cal/congruence/continued-frac.mjs";
export { ContinuedFrac1 } from "../Cal/congruence/continued-frac1.mjs";
export { DecomposePrimeFactor } from "../Cal/congruence/denom.mjs";
export {
  ExhauConst,
  ExhauDenom,
  ExhauOrigin
} from "../Cal/congruence/exhaustion.mjs";
export { FracLcm1, GcdLcmGroup } from "../Cal/congruence/gcdlcm.mjs";
export {
  IndetermEqua,
  IndetermEqua1,
  OriginModulo,
  OriginModulo2,
  Sunzi,
  ZhangModulo
} from "../Cal/congruence/origin.mjs";
export { CongruenceModulo } from "../Cal/congruence/qiuyi.mjs";

// 招差、方程、幾何
export { HighEqua1 } from "../Cal/equation/high.mjs";
export { SqrtA, SqrtC } from "../Cal/equation/sqrt.mjs";
export {
  Sn1,
  Sn3,
  Sn4,
  MeasureSols,
  Interpolate1,
  Interpolate2,
  Interpolate3
} from "../Cal/equation/sn.mjs";
export {
  Hushigeyuan_Ex_Print,
  RoundH2LCPrint,
  RoundL2HPrint,
  RoundC2LHPrint
} from "../Cal/equation/geometry.mjs";

// 時間
export {
  Clock2Deci,
  BindClock1,
  Deci2Stage,
  BindNightClock
} from "../Cal/time/decimal2clock.mjs";
export { date2Jd, Jd2DatePrint } from "../Cal/time/jd2date.mjs";
export { eotPrint } from "../Cal/time/sidereal_time.mjs";
export { YearScConvert, EraConvert } from "../Cal/time/era.mjs";

// 筮法
export {
  HexoQinghuaPrint,
  HexoZhuxiPrint,
  HexoZhuxiBPrint
} from "../Cal/hexagram/print.mjs";

// 琴律
export {
  OctaveCent,
  EqualTemp,
  Frequency,
  Fret2LengPrint,
  Leng2Fret,
  Hechengtian,
  Justoni,
  Meantone,
  Pythagorean,
  Pythagorean60,
  Tuning,
  FretPitch,
  BetweenFret,
  Position2Pitch
} from "../Cal/guqin/guqin.mjs";

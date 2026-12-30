// 迁移单元的开关表：每个单元用新实现（src/calc/core）还是旧实现（src/Cal）。
// 一个单元对应门面（src/calc/engine/<领域>.js）中的一组函数；新实现与差分测试（tests/diff）全绿后才改为 true。
// 构建或测试时设环境变量 VITE_ENGINE=legacy 可整体退回旧实现（vite.config.js 把它定义为常量 __ENGINE__，
// 未选中的一边在正式构建中被摇树去掉）。差分测试直接引入两边，不经此表。

/* global __ENGINE__ */
const FORCE_LEGACY = typeof __ENGINE__ === "string" && __ENGINE__ === "legacy";

/** 各迁移单元是否使用新实现 */
export const CORE = {
  /** 儒略日：date2Jd、Jd2DatePrint */
  "time.jd": !FORCE_LEGACY && true,
  /** 纪年：EraConvert、YearScConvert */
  "time.era": !FORCE_LEGACY && true,
  /** 辰刻、夜籌、分段：Clock2Deci、BindClock1、BindNightClock、Deci2Stage */
  "time.clock": !FORCE_LEGACY && true,
  /** 垛積：Sn1、Sn3、Sn4 */
  "equation.series": !FORCE_LEGACY && true,
  /** 招差與內插：Interpolate1、Interpolate2、Interpolate3、MeasureSols */
  "equation.interpolate": !FORCE_LEGACY && true,
  /** 高次方程：HighEqua1 */
  "equation.root": !FORCE_LEGACY && true,
  /** 最大公約數、最小公倍數：GcdLcmGroup、FracLcm1 */
  "congruence.gcd": !FORCE_LEGACY && true,
  /** 大衍求一術：CongruenceModulo */
  "congruence.qiuyi": !FORCE_LEGACY && true,
  /** 連分數：ContinuedFrac、ContinuedFrac1 */
  "congruence.contfrac": !FORCE_LEGACY && true,
  /** 調日法：DecomposePrimeFactor */
  "congruence.tiaorifa": !FORCE_LEGACY && true,
  /** 不定方程與孫子定理：IndetermEqua、IndetermEqua1、Sunzi */
  "congruence.indeterm": !FORCE_LEGACY && true,
  /** 章法與上元積年：ZhangModulo、OriginModulo、OriginModulo2 */
  "congruence.origin": !FORCE_LEGACY && true,
  /** 暴力搜索：ExhauDenom、ExhauOrigin、ExhauConst */
  "congruence.exhaustion": !FORCE_LEGACY && true,
  /** 筮法：清華簡與朱子單卦、雙卦 */
  hexagram: !FORCE_LEGACY && true,
  /** 現代曆表：DE 朔望、七政位置及現代曆書 */
  modern: !FORCE_LEGACY && true,
  /** 現代宿積度表：bindMansAccumModernList */
  "astronomy.mansModern": !FORCE_LEGACY && true,
  /** 時差：eotPrint */
  "time.eot": !FORCE_LEGACY && true
};

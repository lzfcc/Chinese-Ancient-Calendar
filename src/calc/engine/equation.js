// 招差、方程、幾何工具。每组函数按 registry.js 的开关选新实现（src/calc/core）或旧实现（src/Cal）；
// 逐个函数选择，正式构建才能把未选中的一边摇树去掉。
// Interpolate1/2/3 的最后一个参数（是否高精度）新实现忽略，恒用高精度（界面只用高精度版本）。
import { CORE } from "./registry.js";
import * as legacySn from "../../Cal/equation/sn.mjs";
import * as legacyHigh from "../../Cal/equation/high.mjs";
import * as coreSeries from "../core/equation/series.js";
import * as coreInterpolate from "../core/equation/interpolate.js";
import * as coreRoot from "../core/equation/root.js";

/** 列表项数上限，界面校验用同样的值（位数上限见 limits.js） */
export { MAX_ITEMS } from "../core/equation/interpolate.js";
export { checkRootInterval, MAX_COEFFICIENTS } from "../core/equation/root.js";
export { isPositiveDecimalInteger } from "../core/shared/fraction.js";

const series = CORE["equation.series"];
export const Sn1 = series ? coreSeries.Sn1 : legacySn.Sn1;
export const Sn3 = series ? coreSeries.Sn3 : legacySn.Sn3;
export const Sn4 = series ? coreSeries.Sn4 : legacySn.Sn4;

const interpolate = CORE["equation.interpolate"];
export const Interpolate1 = interpolate
  ? coreInterpolate.Interpolate1
  : legacySn.Interpolate1;
export const Interpolate2 = interpolate
  ? coreInterpolate.Interpolate2
  : legacySn.Interpolate2;
export const Interpolate3 = interpolate
  ? coreInterpolate.Interpolate3
  : legacySn.Interpolate3;
export const MeasureSols = interpolate
  ? coreInterpolate.MeasureSols
  : (List) => {
      const plotInput = [...List];
      const result = legacySn.MeasureSols(List);
      return {
        ...result,
        plot: coreInterpolate.MeasureSols(plotInput).plot
      };
    };

export const HighEqua1 = CORE["equation.root"]
  ? coreRoot.HighEqua1
  : legacyHigh.HighEqua1;
export const HighEqua1InRange = coreRoot.HighEqua1InRange;
export const EvaluatePolynomial = coreRoot.EvaluatePolynomial;

// 尚未迁移：開方（作者注明不重要，界面未用）；會圓術、弧矢割圓依赖天文模块，与 astronomy 一起迁
export { SqrtA, SqrtC } from "../../Cal/equation/sqrt.mjs";
export {
  Hushigeyuan_Ex_Print,
  RoundH2LCPrint,
  RoundL2HPrint,
  RoundC2LHPrint
} from "../../Cal/equation/geometry.mjs";

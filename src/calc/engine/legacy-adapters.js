// 新旧实现参数格式不同时，旧实现一侧的适配。界面按统一格式传参（原始字符串、成对的输入用 [[a, b], …]），
// 回退旧引擎（VITE_ENGINE=legacy）时，在这里把参数换成旧函数要求的格式；旧函数本身不改。
// 门面在旧引擎下导出这里的函数，tests/registry.test.js 按此核对接线。
import * as legacySn from "../../Cal/equation/sn.mjs";
import * as legacyGcd from "../../Cal/congruence/gcdlcm.mjs";
import * as legacyOrigin from "../../Cal/congruence/origin.mjs";
import { MeasureSols as coreMeasureSols } from "../core/equation/interpolate.js";

/**
 * 孫子定理：[[餘數, 元數], …] ⇒ 舊格式「餘數,元數;餘數,元數」。
 * @param {(number | string)[][]} pairs
 */
export const Sunzi = (pairs) =>
  legacyOrigin.Sunzi(pairs.map((pair) => pair.join(",")).join(";"));

/**
 * 分數最小公倍數：[[分子, 分母], …] ⇒ 舊格式 [n₁, d₁, n₂, d₂, …]。
 * @param {(number | string)[][]} pairs
 */
export const FracLcm1 = (pairs) => legacyGcd.FracLcm1(pairs.flat());

/**
 * 測晷定冬至：[[日數, 影長] × 3] ⇒ 舊格式 [d₁, l₁, d₂, l₂, d₃, l₃]。
 * 舊實現沒有作圖數據，曲線仍由新實現給出。
 * @param {(number | string)[][]} observations
 */
export const MeasureSols = (observations) => ({
  ...legacySn.MeasureSols(observations.flat()),
  plot: coreMeasureSols(observations).plot
});

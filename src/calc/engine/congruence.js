// 同餘工具。每组函数按 registry.js 的开关选新实现（src/calc/core）或旧实现（src/Cal）；
// 逐个函数选择，正式构建才能把未选中的一边摇树去掉。
import { CORE } from "./registry.js";
import * as legacyGcd from "../../Cal/congruence/gcdlcm.mjs";
import * as legacyQiuyi from "../../Cal/congruence/qiuyi.mjs";
import * as legacyContFrac from "../../Cal/congruence/continued-frac.mjs";
import * as legacyContFrac1 from "../../Cal/congruence/continued-frac1.mjs";
import * as legacyDenom from "../../Cal/congruence/denom.mjs";
import * as legacyOrigin from "../../Cal/congruence/origin.mjs";
import * as legacyExhau from "../../Cal/congruence/exhaustion.mjs";
import * as coreGcd from "../core/congruence/gcd.js";
import * as coreQiuyi from "../core/congruence/qiuyi.js";
import * as coreContFrac from "../core/congruence/continued-fraction.js";
import * as coreTiaorifa from "../core/congruence/tiaorifa.js";
import * as coreIndeterm from "../core/congruence/indeterminate.js";
import * as coreSunzi from "../core/congruence/sunzi.js";
import * as coreZhang from "../core/congruence/zhang.js";
import * as coreOrigin from "../core/congruence/origin.js";
import * as coreExhau from "../core/congruence/exhaustion.js";
import * as legacyAdapters from "./legacy-adapters.js";

/** 列表项数上限，界面校验用同样的值（位数上限见 limits.js） */
export { MAX_LIST_ITEMS } from "../core/congruence/gcd.js";

const gcd = CORE["congruence.gcd"];
export const GcdLcmGroup = gcd ? coreGcd.GcdLcmGroup : legacyGcd.GcdLcmGroup;
export const FracLcm1 = gcd ? coreGcd.FracLcm1 : legacyAdapters.FracLcm1;

export const CongruenceModulo = CORE["congruence.qiuyi"]
  ? coreQiuyi.CongruenceModulo
  : legacyQiuyi.CongruenceModulo;

const contFrac = CORE["congruence.contfrac"];
export const ContinuedFrac = contFrac
  ? coreContFrac.ContinuedFrac
  : legacyContFrac.ContinuedFrac;
export const ContinuedFrac1 = contFrac
  ? coreContFrac.ContinuedFrac1
  : legacyContFrac1.ContinuedFrac1;

export const DecomposePrimeFactor = CORE["congruence.tiaorifa"]
  ? coreTiaorifa.DecomposePrimeFactor
  : legacyDenom.DecomposePrimeFactor;

const indeterm = CORE["congruence.indeterm"];
export const IndetermEqua = indeterm
  ? coreIndeterm.IndetermEqua
  : legacyOrigin.IndetermEqua;
export const IndetermEqua1 = indeterm
  ? coreIndeterm.IndetermEqua1
  : legacyOrigin.IndetermEqua1;
export const Sunzi = indeterm ? coreSunzi.Sunzi : legacyAdapters.Sunzi;

const origin = CORE["congruence.origin"];
export const ZhangModulo = origin
  ? coreZhang.ZhangModulo
  : legacyOrigin.ZhangModulo;
export const OriginModulo = origin
  ? coreOrigin.OriginModulo
  : legacyOrigin.OriginModulo;
export const OriginModulo2 = origin
  ? coreOrigin.OriginModulo2
  : legacyOrigin.OriginModulo2;

const exhau = CORE["congruence.exhaustion"];
export const ExhauDenom = exhau ? coreExhau.ExhauDenom : legacyExhau.ExhauDenom;
export const ExhauOrigin = exhau
  ? coreExhau.ExhauOrigin
  : legacyExhau.ExhauOrigin;
export const ExhauConst = exhau ? coreExhau.ExhauConst : legacyExhau.ExhauConst;

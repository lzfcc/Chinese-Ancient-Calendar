// 天文工具。
import { CORE } from "./registry.js";
import { bindMansAccumModernList as legacyMansModern } from "../../Cal/astronomy/bind.mjs";
import * as coreMansModern from "../core/astronomy/mans-modern.js";

export {
  bindTcorr,
  bindCorrEllipse,
  bindEquaEclp,
  bindLon2Lat,
  bindMansAccumList,
  bindMoonEclipse,
  bindSunEclipse,
  bindMoonLonLat,
  bindStarEclp2Equa,
  bindWhiteAccumList
} from "../../Cal/astronomy/bind.mjs";
export {
  modernConsts,
  Cycle2Node,
  Node2Cycle,
  Regression,
  BindSolarChange
} from "../../Cal/astronomy/astr_const.mjs";

export const bindMansAccumModernList = CORE["astronomy.mansModern"]
  ? coreMansModern.bindMansAccumModernList
  : legacyMansModern;

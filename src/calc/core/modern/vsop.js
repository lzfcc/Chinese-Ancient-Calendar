// @ts-check
// 本倉庫 src/Cal/modern/vsop.mjs（MPL-2.0，見 LICENSE）。
/**
 * 來源：orbits.js（vsr83），https://github.com/vsr83/orbits.js ；VSOP87A 曆表（Bretagnon & Francou 1988）。
 * 許可：orbits.js 爲 MIT 許可。
 * 改動：R56 按 VSOP87 原版補全速度的乘積求導。
 * https://github.com/ctdk/vsop87/blob/faa1189/vsop87.f#L194
 */
import { J2000, DAYS_PER_CENTURY } from "./epoch.js";
import { AU as AU_KM } from "../../../Cal/parameter/functions.mjs";
import { multiply } from "./vector.js";
import VsopList from "../../../Cal/modern/vsop87a_list.mjs";

const DAYS_PER_MILLENNIUM = 10 * DAYS_PER_CENTURY;
const AU_PER_MILLENNIUM_TO_KM_PER_DAY = AU_KM / DAYS_PER_MILLENNIUM;
/** @typedef {keyof typeof VsopList} VsopPlanet */

/**
 * @param {VsopPlanet} target
 * @param {number} Jd
 */
export const vsop87XV = (target, Jd) => {
  const pos = [0, 0, 0];
  const vel = [0, 0, 0];
  const t = (Jd - J2000) / DAYS_PER_MILLENNIUM;
  for (const [axis, series] of VsopList[target].entries()) {
    for (const [k, terms] of series.entries()) {
      const power = t ** k;
      // 不用 k * power / t：J2000 時 t = 0，從一次項起仍須計入導數。
      const derivative = k === 0 ? 0 : k * t ** (k - 1);
      for (const [amplitude, phase, frequency] of terms) {
        const angle = phase + frequency * t;
        const cosine = Math.cos(angle);
        const weight = power * amplitude;
        pos[axis] += weight * cosine;
        vel[axis] += derivative * amplitude * cosine;
        vel[axis] -= weight * frequency * Math.sin(angle);
      }
    }
  }
  return {
    X: multiply(pos, AU_KM),
    V: multiply(vel, AU_PER_MILLENNIUM_TO_KM_PER_DAY)
  };
};
